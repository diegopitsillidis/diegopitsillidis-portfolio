export const CONTACT_EMAIL = 'diego.pitsillides@gmail.com';
export const CV_PATH = '/Diego_Pitsillidis_-_Software_Developer.pdf';
export const LINKEDIN_URL = 'https://www.linkedin.com/in/diegopitsillidis';

export interface ClientProject {
  id: string;
  name: string;
  domain: string;
  url: string;
  kind: string;
  summary: string;
  points: string[];
  stack: string[];
}

export const clientProjects: ClientProject[] = [
  {
    id: 'limassolian-leathers',
    name: 'Limassolian Leathers',
    domain: 'limassolianleathers.com',
    url: 'https://www.limassolianleathers.com',
    kind: 'Shopify store · B2B trade site',
    summary:
      'The only leather tannery in the Republic of Cyprus, family-run in Limassol since 1967. One site serves two very different buyers.',
    points: [
      'Retail store for handmade leather goods and interiors, alongside contract-tanning and trade-enquiry pages for B2B buyers.',
      'Multilingual in English, Greek and Spanish.',
      'Klaviyo email capture and Judge.me reviews on a customised Dawn theme.',
    ],
    stack: ['Shopify', 'Liquid', 'Klaviyo', 'Judge.me', 'GA4'],
  },
  {
    id: 'chipmunk-growth-engine',
    name: 'Chipmunk Growth Engine',
    domain: 'chipmunkgrowthengine.com',
    url: 'https://chipmunkgrowthengine.com',
    kind: 'AI marketing agency site',
    summary:
      'An AI marketing agency for small businesses, run open-book: AI drafts the SEO articles, videos and ads, engineers check every piece, and results are measured on the client’s own numbers.',
    points: [
      'A scroll-driven demo turns a 30-second AI site into one that brings clients, scene by scene: SEO, content, video, tested ads and an approval step.',
      'Hand-built HTML, CSS and JavaScript on Cloudflare, with a strict Content-Security-Policy, structured data and about 20 keyword-targeted landing pages.',
      'Newsreel and reel videos lazy-load behind posters so the page stays fast, and the quote form routes each visitor by business type.',
    ],
    stack: ['HTML', 'CSS', 'JavaScript', 'Schema.org', 'Cloudflare', 'Clarity'],
  },
  {
    id: 'chipmunk-deals',
    name: 'Chipmunk Deals',
    domain: 'chipmunkdeals.com',
    url: 'https://chipmunkdeals.com',
    kind: 'Shopify e-commerce',
    summary:
      'Anti-snoring and sleep products, organised around both sides of the bed: the person who snores and the partner lying awake.',
    points: [
      'Catalogue split into "I snore" and "They snore", with bundle kits and sleep guides that bring in search traffic.',
      'Subscribe-and-save refills through Recharge, plus Judge.me reviews.',
      'Customised Dawn theme, with Microsoft Clarity for behaviour analytics.',
    ],
    stack: ['Shopify', 'Liquid', 'Recharge', 'Judge.me', 'Clarity'],
  },
];

export interface LabProject {
  id: string;
  title: string;
  summary: string;
  facts: string[];
  stack: string[];
}

export const labProjects: LabProject[] = [
  {
    id: 'sorting',
    title: 'Sorting, measured',
    summary:
      '29 sorting algorithms on an instrumented array. Every comparison, read and write is counted, and each animation frame gets a fixed operation budget, so an O(n²) sort visibly takes longer than an O(n\u00a0log\u00a0n) one.',
    facts: ['Race mode on identical input', 'Web Worker benchmarks', '372 unit tests'],
    stack: ['React', 'TypeScript', 'Web Workers', 'Jest'],
  },
  {
    id: 'pathfinding',
    title: 'Pathfinding, compared',
    summary:
      'An Angular app embedded in this React site. Draw walls and weights, generate mazes, then race 12 algorithms (A*, Dijkstra, Jump Point Search, Theta* and more) on the same grid.',
    facts: ['Binary-heap priority queue', 'Optimality checked against Dijkstra', '269 unit tests'],
    stack: ['Angular 18', 'Signals', 'Canvas', 'Jasmine'],
  },
  {
    id: 'chatgpt',
    title: 'Ask the CV',
    summary:
      'Retrieval-augmented chat over the CV and project documents. Keyword retrieval picks the relevant passages, and the OpenAI key never leaves an AWS Lambda proxy.',
    facts: ['Keyword retrieval', 'Lambda proxy', 'Amplify hosting'],
    stack: ['OpenAI API', 'AWS Lambda', 'Amplify'],
  },
  {
    id: 'minesweeper',
    title: 'Minesweeper, test-first',
    summary:
      'Built test-first behind a CI pipeline that blocks deploys on failing tests, coverage thresholds or lint errors. Mutation testing checks the tests themselves.',
    facts: ['TDD + Stryker mutation tests', 'Storybook + Chromatic', 'Coverage-gated CI'],
    stack: ['React', 'Jest', 'Storybook', 'Stryker'],
  },
];

export const skills: { group: string; items: string[] }[] = [
  { group: 'Back end', items: ['.NET / C#', 'Node.js', 'SQL', 'REST APIs'] },
  { group: 'Front end', items: ['Angular', 'React', 'TypeScript', 'Shopify / Liquid'] },
  { group: 'Cloud & delivery', items: ['AWS Lambda, SES, Amplify', 'CI/CD', 'Cloudflare'] },
  { group: 'Quality', items: ['TDD', 'Jest / Jasmine', 'Mutation testing', 'Storybook'] },
  { group: 'Growth', items: ['Technical SEO', 'Structured data', 'Meta & Google Ads', 'Analytics'] },
];
