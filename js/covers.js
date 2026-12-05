// Project covers drawn in one fixed WebGL layer.
// - Scroll "curl": x is pulled towards the screen centre along a circular profile
//   (none at mid-height, strongest at the top/bottom edges), so cover edges bow while scrolling.
//   strength = 0.06 × smoothed(scroll speed / 800 px·s⁻¹), fast attack (25 ms), slow release (175 ms).
// - Reveal: each cover starts as a negative and eases to positive over 0.8 s once on screen
//   (instantly positive when scrolling fast).
const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const FRAG = `
#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform sampler2D map;
uniform vec2 uRes;
uniform vec4 uRect;
uniform vec2 uCover;
uniform float uCurl;
uniform float uPolarity;
vec2 applyCurl(vec2 s){
  float c=2.0*s.y-1.0;
  float profile=1.0-sqrt(max(0.0,1.0-c*c));
  float k=1.0-profile*uCurl;
  return vec2((s.x-0.5)*k+0.5,s.y);
}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes;
  vec2 d=applyCurl(uv);
  vec2 lu=(d-uRect.xy)/uRect.zw;
  vec2 aa=max(fwidth(lu),vec2(1e-5));
  vec2 e=min(lu,1.0-lu);
  float m=smoothstep(0.0,aa.x,e.x)*smoothstep(0.0,aa.y,e.y);
  if(m<=0.0) discard;
  vec2 t=clamp(lu,0.0,1.0)*uCover+(1.0-uCover)*0.5;
  t.y=1.0-t.y;
  vec3 rgb=texture2D(map,t).rgb;
  rgb=mix(1.0-rgb,rgb,clamp(uPolarity,0.0,1.0));
  gl_FragColor=vec4(rgb*m,m);
}`;
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function initCovers(frames, { getVelocity } = {}) {
  if (!frames.length) return null;
  const cv = document.createElement('canvas');
  cv.className = 'cover-layer';
  cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl || !gl.getExtension('OES_standard_derivatives')) { cv.remove(); return null; }
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(pr); gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = Object.fromEntries(['uRes', 'uRect', 'uCover', 'uCurl', 'uPolarity', 'map'].map((n) => [n, gl.getUniformLocation(pr, n)]));
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const layers = frames.map((frame) => {
    const img = frame.querySelector('img');
    const L = { frame, img, tex: null, aspect: 1, rev: 0, ready: false };
    const upload = () => {
      // Rasterise (SVG or bitmap) at a fixed size, then upload.
      const w = 1600, h = Math.round(1600 * (img.naturalHeight / img.naturalWidth || 1));
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      c.getContext('2d').drawImage(img, 0, 0, w, h);
      L.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, L.tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      L.aspect = w / h; L.ready = true;
      frame.dataset.glReady = '';
    };
    img.loading = 'eager';
    if (img.complete && img.naturalWidth) upload(); else img.addEventListener('load', upload, { once: true });
    return L;
  });

  let W = 1, H = 1, dpr = 1;
  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    gl.viewport(0, 0, cv.width, cv.height);
  };
  addEventListener('resize', resize); resize();

  let lastY = null, curl = 0, last = performance.now();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function frame(now) {
    const dt = Math.max(1 / 240, Math.min((now - last) / 1000, 0.1)); last = now;
    const y = scrollY;
    const speed = lastY == null ? 0 : Math.abs(y - lastY) / dt; lastY = y;
    const target = reduced ? 0 : Math.min(1, speed / 800);
    curl += (target - curl) * (1 - Math.exp(-dt / (target > curl ? 0.025 : 0.175)));
    const fast = Math.abs(getVelocity?.() ?? 0) > 45;

    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U.uRes, cv.width, cv.height);
    gl.uniform1f(U.uCurl, 0.06 * curl);
    for (const L of layers) {
      if (!L.ready) continue;
      const r = L.frame.getBoundingClientRect();
      if (L.frame.offsetParent === null || r.width <= 0 || r.height <= 0) continue;
      const margin = 0.25 * H;
      if (r.bottom < -margin || r.top > H + margin) continue;
      const onScreen = r.right > 0 && r.left < W && r.bottom > 0 && r.top < H;
      if (onScreen) L.rev = fast || reduced ? 1 : Math.min(1, L.rev + dt / 0.8);
      const pol = easeInOut(L.rev);
      gl.uniform4f(U.uRect, r.left / W, 1 - (r.top + r.height) / H, r.width / W, r.height / H);
      const e = r.width / r.height, t = L.aspect;
      e > t ? gl.uniform2f(U.uCover, 1, t / e) : gl.uniform2f(U.uCover, e / t, 1);
      gl.uniform1f(U.uPolarity, pol);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, L.tex); gl.uniform1i(U.map, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return { canvas: cv };
}
