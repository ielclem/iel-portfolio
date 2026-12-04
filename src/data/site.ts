// Site content for the store prototype. Edit names, links and placeholders here.

export const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');

export const STORE_NAME = "iel's market"; // placeholder until the real name is picked

export const LINKS = {
  linkedin: 'https://www.linkedin.com/in/iel-seth-clemente-ba0793295/',
  email: 'ielsethclemente@gmail.com',
  resume: `${base}IelSethClemente_Resume.pdf` as string | null, // opens in a new tab
};

export type Figure = { src: string; alt: string; caption: string };

export type Project = {
  aisle: number;
  slug?: string;          // page lives at /store/<slug>/
  title: string;
  section: string;        // the department name on the back wall
  tagline: string;
  headline?: string;      // the short line in the aisle's dialogue bubble; *word* is highlighted in the project colour (falls back to the tagline)
  tags?: string[];        // little chips under the headline on the aisle card
  type?: string;          // what it is, shown first on the facts label
  role: string;
  timeline?: string;
  team?: string;
  tools?: string;
  problem: string;        // one line, used in the express lane
  outcome: string;        // one line, used on the facts label and express lane
  cover?: string;
  coverSmall?: string;
  titleArt?: string;      // drawn title shown instead of the text title on the case study
  figures?: { background?: Figure[]; problem?: Figure[]; process?: Figure[]; solution?: Figure[] };
  video?: { href: string; label: string };
  restocking?: boolean;
  story?: Story;          // the brief case study page
};

// The case study page, kept short on purpose: recruiters skim. Anything in [brackets] is a
// writing prompt with a word limit; replace it with your own words.
export type Story = {
  year: string;
  pitch: string;                                   // one sentence under the title
  tags: string[];
  tldr: { problem: string; did: string; result: string };
  problem: { headline: string; body: string | string[]; quote?: string; figures?: Figure[] };
  process: { headline: string; decisions: { title: string; body: string }[]; figures?: Figure[] };
  solution: { headline: string; body: string | string[]; features?: { title: string; body: string }[]; figures?: Figure[] };
  outcome: { headline: string; body: string | string[]; stats?: { value: string; label: string }[] };
};

// Placeholder copy until the real writing exists.
export const LOREM = {
  short: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
  para: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
  para2: 'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
};

const img = (slug: string, page: number) => `${base}projects/${slug}/p${page}.webp`;

const prompts = {
  pitch: '[one sentence, ≤ 25 words: what it is, who it’s for, and what it changes]',
  tldr: { problem: '[≤ 20 words]', did: '[≤ 20 words]', result: '[≤ 20 words, a number if you have one]' },
  headline: '[short, punchy headline]',
  decision: { title: '[one-line decision]', body: '[one sentence on why]' },
  stats: [
    { value: '[#]', label: '[what it measures]' },
    { value: '[#]', label: '[what it measures]' },
    { value: '[#]', label: '[or a short quote from testing]' },
  ],
};

export const PROJECTS: Project[] = [
  {
    aisle: 1, slug: 'lumify', title: 'Lumify', section: 'health & beauty',
    headline: 'Making *skincare* feel approachable with an app and a smart device.', tags: ['mobile app', 'smart device', 'ux/ui'],
    tagline: 'Lumify explores how an app and a smart skincare device can work together to make understanding your skin and finding the right routine feel more approachable.', type: 'Skincare app + device', role: 'Product Designer · UX Research, UX/UI Design, Prototyping', timeline: 'September – December 2025', team: '5 designers', tools: 'Figma, FigJam, Canva, Illustrator, ChatGPT',
    problem: 'Skincare advice rarely fits your skin, budget, or environment.', outcome: 'Skin tracking, AI insights, and a smart environment companion.',
    cover: img('lumify', 1), coverSmall: `${base}projects/lumify/cover-sm.webp`, titleArt: `${base}projects/lumify/title.webp`,
    story: {
      year: '2025',
      pitch: 'A personalized skincare experience for young adults that brings together skin tracking, product insights, and environmental awareness to make everyday skincare feel a little less overwhelming.',
      tags: ['Mobile app', 'Smart hardware', 'UX research'],
      tldr: {
        problem: 'Skincare advice often overlooks individual skin needs, leaving young adults overwhelmed by conflicting information and unsuitable recommendations.',
        did: 'Researched skincare habits and designed a connected app and smart device for personalized tracking, product insights, and environmental awareness.',
        result: 'Created a high-fidelity prototype exploring a more connected approach to everyday skincare through a mobile app and the Lumi Pod.',
      },
      problem: {
        headline: "Skincare is personal. The advice isn't always.",
        body: 'Skincare is rarely as simple as finding the right product. Your skin, daily habits, and surrounding environment all play a part, yet most skincare resources look at these things separately. For young adults navigating different skin needs, budgets, and climates, putting all the pieces together can feel overwhelming.',
        quote: "Your skin doesn't exist in a bubble. So why should your skincare routine?",
        figures: [{ src: img('lumify', 3), alt: 'User persona with values, goals and frustrations around skincare routines', caption: 'Who we designed for.' }],
      },
      process: {
        headline: 'Getting to know the skin behind the screen.',
        decisions: [
          { title: 'Start with the people, not the products.', body: "Combined research methods to explore young adults' skincare habits, frustrations, and needs, identifying where existing routines and resources were falling short." },
          { title: 'Design around different skincare journeys.', body: 'Developed personas representing different needs, from building consistent routines to finding trustworthy ingredients and managing sensitive skin. This helped shape features around real user motivations rather than a one-size-fits-all routine.' },
          { title: 'Bring the digital and physical together.', body: 'Explored how a companion device could extend the app beyond the screen, using environmental information to make skincare guidance more relevant to everyday life.' },
        ],
        figures: [
          { src: img('lumify', 2), alt: 'Initial ideas, how-might-we questions, concept user flows and product sketches', caption: 'Early ideas and first concepts.' },
          { src: img('lumify', 4), alt: 'Sketches for the routine flow, the device remote and the profile', caption: 'Routine, remote and profile sketches.' },
        ],
      },
      solution: {
        headline: 'Skincare, looked at as a whole.',
        body: 'Lumify brings three parts of the skincare journey into one connected experience: understanding your skin, making informed product choices, and keeping an eye on the environment around you. Through a mobile app and the Lumi Pod companion device, it explores a more personal approach to everyday skincare.',
        features: [
          { title: 'Skin journal', body: 'Track skin changes and routines over time, making it easier to spot patterns and understand what works.' },
          { title: 'Product insights', body: 'Explore ingredients and product information through AI-assisted scanning, with considerations for budget and availability.' },
          { title: 'Lumi Pod', body: 'A smart companion that brings environmental awareness into the skincare routine through temperature, humidity, weather, facial misting, and ambient lighting.' },
        ],
        figures: [
          { src: img('lumify', 5), alt: 'Final Lumify app screens: onboarding, routines, shelf, AI skin analysis and product pages', caption: 'The final concept: app and Lumi Pod.' },
          { src: img('lumify', 6), alt: 'Lumify asset sheet with illustrations, buttons, cards, navigation and icons', caption: 'Lumify assets.' },
        ],
      },
      outcome: {
        headline: 'A little more in tune with your skin.',
        body: [
          'Lumify brought together several parts of the skincare journey that are often scattered across different apps, websites, and devices. Through a high-fidelity prototype, the project explored how thoughtful digital design and a physical companion could work together to make skincare feel more approachable, informed, and personal.',
          'Informal feedback helped us reflect on the experience and refine how its features came together. More than a collection of skincare tools, Lumify became an exploration of how technology can make everyday self-care feel more considered.',
        ],
      },
    },
  },
  {
    aisle: 2, slug: 'keepsake', title: 'Keepsake', section: 'cards & gifts',
    headline: 'Turning *everyday objects* into little AR keepsakes you can share and keep.', tags: ['ar', 'mobile app', 'ux/ui'],
    tagline: 'An AR memory app that lets people attach personal messages and meaningful moments to everyday objects, bringing their stories back to life.', type: 'AR mobile app', role: 'Lead Product Designer · UX Research, UX/UI Design, Experience Design', timeline: 'May 2026', team: '3 designers', tools: 'Figma, Canva, ChatGPT',
    problem: 'Photos keep memories, but lose their tie to places and objects.', outcome: 'AR that pins memories to the objects and places they belong to.',
    cover: img('keepsake', 1), coverSmall: `${base}projects/keepsake/cover-sm.webp`,
    video: { href: 'https://www.youtube.com/watch?v=KI7FPoy9BLs', label: 'Watch the prototype guide' },
    story: {
      year: '2026',
      pitch: 'An AR memory app that lets people attach personal messages and meaningful moments to everyday objects, bringing their stories back to life.',
      tags: ['AR', 'Mobile app', 'UX/UI'],
      tldr: {
        problem: 'Digital memories can get buried in camera rolls, disconnected from the objects and places that made them special.',
        did: 'Designed an AR mobile experience connecting personal messages and memories to meaningful physical objects.',
        result: 'Created a completed AR prototype featuring interactive object postcards, personal 3D messages, and immersive memory displays.',
      },
      problem: {
        headline: 'Some memories deserve more than a camera roll.',
        body: [
          'We take countless photos and videos, but over time, they can get lost among everything else on our devices. The little stories behind them, and the objects or places we associate with them, are often forgotten too.',
          'Keepsake explores a different way to revisit those moments: bringing digital memories back into the physical spaces where they feel most meaningful.',
        ],
        figures: [{ src: img('keepsake', 3), alt: 'Competitive review of similar apps and first concept drafts', caption: 'Competitors and first drafts.' }],
      },
      process: {
        headline: 'Making memories feel a little closer.',
        decisions: [
          { title: 'Look beyond the photo gallery.', body: 'Reviewed existing memory-keeping experiences and explored how people could revisit personal moments in ways that felt more meaningful than scrolling through an album.' },
          { title: 'Give memories a physical connection.', body: 'Explored the idea of using everyday objects as interactive postcards, giving personal messages and memories a place to live outside the phone.' },
          { title: 'Make the experience feel like rediscovery.', body: 'Developed an AR interaction that lets users scan objects and reveal digital keepsakes, making revisiting a memory feel like stumbling upon it all over again.' },
        ],
        figures: [{ src: img('keepsake', 2), alt: 'Brainstorming, inspiration and the initial concept', caption: 'Brainstorming and the initial concept.' }],
      },
      solution: {
        headline: 'A little piece of the past, right where you left it.',
        body: 'Keepsake turns meaningful objects into interactive postcards, using AR to reveal the stories attached to them. Users can revisit captured memories through AR displays or leave personal messages as immersive 3D letters, creating a more tangible way to share and preserve moments.',
        figures: [{ src: img('keepsake', 4), alt: 'Final Keepsake screens: object postcard, AR scanner, AR 3D letter and captures', caption: 'Final app: object postcards, AR scanner and 3D letters.' }],
      },
      outcome: {
        headline: 'Memories worth coming back to.',
        body: 'Keepsake explored how augmented reality could give digital memories a more meaningful place in the physical world. The completed prototype brought together object-based memory displays and personal 3D messages, showing how familiar objects could become little reminders of the people and moments we hold close.',
      },
    },
  },
];

export const projectHref = (p: Project) => (p.slug ? `${base}store/${p.slug}/` : null);

// Receipt line items for the checkout / about section.
export const RECEIPT = [
  { item: 'user research', qty: '1', price: '4.99' },
  { item: 'interaction design', qty: '1', price: '6.50' },
  { item: 'prototyping', qty: '2', price: '3.25' },
  { item: 'design systems', qty: '1', price: '5.75' },
  { item: 'figma', qty: '∞', price: '0.00' },
  { item: 'illustration', qty: 'daily', price: '2.00' },
  { item: 'love', qty: '1', price: 'free' },
];

// Recruiter mode experience, matching the resume.
export const EXPERIENCE = [
  { role: 'Product Design Lead', org: 'mrkt X', dates: 'Sep 2026 – Present' },
  { role: 'Space Design Committee Lead', org: 'George Brown School of Design', dates: 'Sep 2025 – Apr 2026' },
  { role: 'Customer-Facing Roles', org: 'TJX Canada · Sweet Jesus · The Purple Bakeshop', dates: 'Nov 2022 – Present' },
  { role: 'Interaction Design', org: 'Advanced Diploma · George Brown Polytechnic · 3.98 GPA', dates: 'Sep 2024 – Present' },
];

// Recruiter mode skills, matching the resume.
export const SKILLS = [
  { group: 'UX/UI', items: ['Interaction design', 'Prototyping', 'Design systems', 'User research', 'Competitor analysis', 'Accessibility', 'Branding'] },
  { group: 'Toolkit', items: ['Figma', 'Canva', 'Adobe Creative Cloud', 'GitHub', 'Claude', 'Gemini', 'ChatGPT', 'Antigravity', 'Figma Make'] },
];

// About page (/store/about/). Anything in [brackets] is a writing prompt: replace it.
// Photos: put files in /public/about/ and set `src` (e.g. `${base}about/me.webp`);
// with no src, the snapshot shows your logo as a stand-in.
export const ABOUT = {
  headline: "hi, I'm iel",
  intro: [
    "I'm a Product Designer with a sentimental heart and a fondness for the little things. I try to bring that same love into everything I create, because good design can make someone's day a little easier. I'm always drawn to a good story, and even more to the promise of a happy ending.",
    "Right now, I'm a Product Design Lead at mrkt X, a student-powered marketing agency, shaping digital experiences for 25+ clients. I'm also in my final year of Interaction Design at George Brown Polytechnic.",
  ],
  photos: [
    { src: `${base}about/me.webp` as string | null, alt: 'Iel in a corn maze, holding a corn cob up like a phone', caption: 'new phone who dis?' },
    { src: `${base}about/cookies.webp` as string | null, alt: 'A tray of homemade Biscoff cookies with caramel drizzle', caption: 'biscoff cookies!!' },
  ],
  notes: [
    { label: 'currently stocking up on…', text: 'motion design, client relations & a little business know-how' },
    { label: 'off the clock…', text: 'writing poems & perfecting my cookie recipe' },
  ],
  experience: [
    { role: 'Product Design Lead', place: 'mrkt X', dates: '2026 – now' },
    { role: 'Space Design Committee Lead', place: 'George Brown School of Design', dates: '2025 – 2026' },
    { role: 'Interaction Design, Advanced Diploma', place: 'George Brown Polytechnic', dates: '2024 – now' },
    { role: 'Customer-facing roles', place: 'TJX Canada · Sweet Jesus · The Purple Bakeshop', dates: '2022 – now' },
  ],
};
