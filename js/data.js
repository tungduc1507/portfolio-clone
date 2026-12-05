// Sample content — replace with your own.
export const person = {
  first: 'Alex',
  last: 'Tran',
  title: ['Senior', 'Product', 'Designer'],
  city: 'Hanoi',
  tz: 'Asia/Ho_Chi_Minh',
  now: 'Design @ Northwind',
  email: 'hello@alextran.design',
  linkedin: 'https://www.linkedin.com/',
  resume: '#',
  year: 2026,
};

export const projects = [
  {
    slug: 'from-search-to-seat',
    title: 'From Search to Seat',
    lines: ['From search', 'to seat'],
    client: 'Northwind Travel',
    summary:
      'I designed the fare cards inside an AI assistant and the handoff to checkout. Two other teams reused the same cards for their own products.',
    meta: [
      ['Company', 'Northwind Travel'],
      ['Role', 'Senior Product Designer'],
      ['Platform', 'Assistant · web and mobile app'],
      ['Impact', '420 assisted bookings in the first launch week'],
    ],
    mobile: 'I designed how you compare fares in an AI assistant and finish the booking in the app.',
    cover: 'assets/covers/cover-1.svg',
    ctas: [['View case', 'case.html?p=from-search-to-seat']],
  },
  {
    slug: 'one-page-many-cities',
    title: 'One Page, Many Cities',
    lines: ['One page,', 'many cities'],
    client: 'Northwind Travel',
    summary:
      '“Somewhere warm in March” is a fine way to start a trip. I designed and prototyped a page where you can compare fares before you pick a city.',
    meta: [
      ['Company', 'Northwind Travel'],
      ['Role', 'Senior Product Designer'],
      ['Platform', 'Web · mobile · tablet · desktop'],
      ['Impact', 'Search button CTR rose 7.5 percentage points'],
    ],
    mobile: 'What do you search for when you know the region but haven’t picked a city?',
    cover: 'assets/covers/cover-2.svg',
    ctas: [['View case', 'case.html?p=one-page-many-cities'], ['Visit live page', '#', true]],
  },
  {
    slug: 'first-alert-in-ten-minutes',
    title: 'First Alert in Ten Minutes',
    lines: ['First alert in', 'ten minutes'],
    client: 'Lumen Security',
    summary:
      'I worked with IT admins on the whole sequence: connect a tool, decide what counts as sensitive, then figure out what to do when something gets flagged.',
    meta: [
      ['Company', 'Lumen Security'],
      ['Role', 'Founding Product Designer'],
      ['Platform', 'SaaS web app · dashboard'],
      ['Impact', 'Onboarding completion went from 48% to 77%'],
    ],
    mobile: 'I connected the steps from plugging in a tool to resolving the first alert.',
    cover: 'assets/covers/cover-3.svg',
    ctas: [['View case', 'case.html?p=first-alert-in-ten-minutes']],
  },
  {
    slug: 'cadence-design-system',
    title: 'Cadence Design System',
    lines: ['Cadence', 'design system'],
    client: 'Lumen Security',
    summary:
      'As one of the first two designers, I co-created Cadence. We wrote down how each component should behave so the next team could use it without tracking us down.',
    meta: [
      ['Company', 'Lumen Security'],
      ['Role', 'System co-creator'],
      ['Platform', 'Figma'],
      ['Adoption', 'Adopted in three workflows within one quarter'],
    ],
    mobile: 'The components and interaction rules we built into three product workflows.',
    cover: 'assets/covers/cover-4.svg',
    ctas: [['View case', 'case.html?p=cadence-design-system'], ['Open in Figma', '#', true]],
  },
  {
    slug: 'extras-one-flow',
    title: 'Extras, One Flow',
    lines: ['Extras,', 'one flow'],
    client: 'Northwind Travel',
    summary:
      'I’m working on how you add insurance, flexibility, a meal or a lounge to a trip. Picking lunch should take less explaining than changing a ticket.',
    meta: [
      ['Company', 'Northwind Travel'],
      ['Role', 'Senior Product Designer'],
      ['Platform', 'Mobile app · mobile web'],
      ['Status', 'Work in progress', 'highlight'],
    ],
    mobile: 'How much do you need to know before adding a meal, a lounge or a little flexibility?',
    cover: 'assets/covers/cover-5.svg',
    ctas: [['View case', 'case.html?p=extras-one-flow']],
  },
  {
    slug: 'shelf',
    title: 'Shelf',
    lines: ['Shelf'],
    client: 'Solo project',
    summary:
      'I built an iPhone app that gives each bookmark folder a little character, so a saved link is easy to find again.',
    meta: [
      ['Company', 'Solo project'],
      ['Role', 'Designer and developer'],
      ['Platform', 'iPhone · Mac companion'],
      ['Release', '1.0 · December 2026'],
    ],
    mobile: 'An iPhone bookmark app with a familiar face for each folder.',
    cover: 'assets/covers/cover-6.svg',
    ctas: [['View case', 'case.html?p=shelf']],
  },
];

export const about = {
  lead: 'I’ve designed for travellers, IT admins and people who just want to find a link again. Here’s how I got there.',
  body:
    'I’m a senior product designer in Hanoi. At Northwind, I design how people compare fares and finish a booking. I also build working HTML prototypes so engineers can try the awkward states for themselves (there’s always one). Before travel, I designed tools for IT admins at Lumen Security.',
  period: '2017 — now',
  periodSub: 'Five companies, oldest first',
};

// Cartridge colors follow the reference palette.
export const timeline = [
  {
    id: 'a', name: 'Brightside', title: 'Brightside Media', role: 'Social Community Manager',
    when: 'Oct 2017 – Dec 2018', place: 'Hanoi, VN', shell: 'cream', rim: '#e6e8e6',
    screen: ['#ff5a36', '#2f9e44', '#1e6bd6', '#f2b705'],
    did: 'I ran the social communities for a regional media brand. Engagement grew 30% month over month.',
  },
  {
    id: 'b', name: 'Fieldnote', title: 'Fieldnote', role: 'UX Specialist',
    when: 'Jan – Dec 2019', place: 'Singapore, SG', shell: 'gray', rim: '#2a7a9c',
    screen: '#0a4a68', deep: '#010c12',
    did: 'I studied how people used a help page with over a million visits a month, and cleaned up 90% of the off-brand assets in the marketing library.',
  },
  {
    id: 'c', name: 'Routewise', title: 'Routewise', role: 'Lead Product Designer',
    when: 'Oct 2020 – Feb 2022', place: 'Berlin, DE', shell: 'cream', rim: '#8c9094',
    screen: '#55585b', deep: '#060606',
    did: 'I was the only full-time designer for three apps: riders needed a pickup, drivers a route, and dispatchers a view of everyone. We launched in six cities.',
  },
  {
    id: 'd', name: 'Lumen', title: 'Lumen Security', role: 'Founding Product Designer',
    when: 'Mar 2022 – Oct 2025', place: 'San Francisco, US', shell: 'dark', rim: '#5a35a8',
    screen: '#2d0b66', deep: '#06010f',
    did: 'I helped IT admins connect their tools, write a policy and act on the first alert. I also co-created Cadence, the design system behind those screens.',
  },
  {
    id: 'e', name: 'Northwind', title: 'Northwind Travel', role: 'Senior Product Designer',
    when: 'Mar 2026 – now', place: 'Hanoi, VN', shell: 'blue', rim: '#3f7de6',
    screen: '#1560d8', deep: '#041a4a',
    did: 'I design the booking flow and coach eight designers. Some of them now bring an HTML prototype to the first conversation.',
  },
];
