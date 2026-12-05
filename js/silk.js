// Navy satin background: domain-warped folds lit with a soft specular, rendered in raw WebGL.
const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const FRAG = `
precision highp float;
uniform vec2 res; uniform float t; uniform vec2 m;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),u.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n2(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
float height(vec2 p){
  float c=cos(-.62),s=sin(-.62); p=mat2(c,-s,s,c)*p;
  vec2 w=vec2(fbm(p*.9+vec2(0.,t*.035)),fbm(p*.9+vec2(5.2,1.3)-t*.03));
  p+=(w-.5)*1.05+m*.06;
  float folds=sin(p.x*2.6+fbm(p*.9+t*.03)*4.2+t*.14);
  float soft=fbm(p*1.4-t*.02);
  return folds*.62+soft*.38;
}
void main(){
  vec2 uv=gl_FragCoord.xy/res; float asp=res.x/res.y;
  vec2 p=(uv-.5)*vec2(asp,1.)*1.6;
  float e=.006;
  float h=height(p);
  vec3 n=normalize(vec3(height(p-vec2(e,0.))-height(p+vec2(e,0.)),height(p-vec2(0.,e))-height(p+vec2(0.,e)),e*11.));
  vec3 L=normalize(vec3(-.45,.6,.65));
  float dif=clamp(dot(n,L),0.,1.);
  float spec=pow(clamp(dot(reflect(-L,n),vec3(0,0,1)),0.,1.),18.);
  vec3 deep=vec3(.016,.026,.15);
  vec3 mid=vec3(.04,.07,.40);
  vec3 hi=vec3(.09,.17,.70);
  vec3 col=mix(deep,mid,smoothstep(.2,.85,dif));
  col=mix(col,hi,smoothstep(.62,1.,dif)*.6);
  col+=vec3(.12,.22,.80)*spec*.35;
  col*=.82+.18*smoothstep(-.6,.8,h);
  float v=smoothstep(1.25,.2,length((uv-.5)*vec2(1.,1.15)));
  col*=mix(.72,1.,v);
  col+=(h21(gl_FragCoord.xy+t)-.5)*.018;
  gl_FragColor=vec4(col,1.);
}`;

export function initSilk(canvas) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) { canvas.style.background = 'radial-gradient(120% 90% at 30% 20%, #1b33b8, #0a1033 60%, #050941)'; return { setVisible() {} }; }
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(pr); gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uRes = gl.getUniformLocation(pr, 'res'), uT = gl.getUniformLocation(pr, 't'), uM = gl.getUniformLocation(pr, 'm');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = true, raf = 0;
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener('pointermove', (e) => { mouse.tx = e.clientX / innerWidth - 0.5; mouse.ty = e.clientY / innerHeight - 0.5; }, { passive: true });
  const resize = () => {
    // Render at reduced resolution: the satin is soft, and this keeps 4K/5K screens cheap.
    const scale = Math.min(1, 1400 / Math.max(innerWidth, innerHeight)) * Math.min(devicePixelRatio, 1.5) * 0.75;
    canvas.width = Math.max(2, Math.round(innerWidth * scale));
    canvas.height = Math.max(2, Math.round(innerHeight * scale));
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uRes, canvas.width, canvas.height);
    if (reduced) draw(8000);
  };
  const draw = (now) => {
    mouse.x += (mouse.tx - mouse.x) * 0.04; mouse.y += (mouse.ty - mouse.y) * 0.04;
    gl.uniform1f(uT, now / 1000);
    gl.uniform2f(uM, mouse.x, -mouse.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const loop = (now) => { draw(now); raf = visible && !reduced ? requestAnimationFrame(loop) : 0; };
  addEventListener('resize', resize);
  resize();
  raf = requestAnimationFrame(loop);
  return {
    setVisible(v) {
      if (v === visible) return;
      visible = v;
      if (v && !raf && !reduced) raf = requestAnimationFrame(loop);
    },
  };
}
