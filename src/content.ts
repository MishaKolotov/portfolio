import type { Fact, Link, Profile, Project, Role, Skill, SkillGroup, SmallProject } from './content.types';

const out = (label: string, href: string): Link => ({ label, href, newTab: true });
/** A profile of mine: the link says rel="me", and search engines get it as the same person. */
const profile = (label: string, handle: string, href: string): Profile => ({ ...out(label, href), handle });

export const EMAIL = 'mishakolotov1@gmail.com';

/** The day the words on this page last changed. The sitemap and the markup for search engines print it. */
export const UPDATED = '2026-12-24';

export const site = {
  name: 'Mikhail Kolatau',
  /** Other spellings of the name, for search engines: the GitHub one and the plain transliteration. */
  otherNames: ['Misha Kolotov', 'Mikhail Kolotov'],
  role: 'Senior Full-Stack AI Engineer',
  title: 'Mikhail Kolatau · Senior Full-Stack AI Engineer, Warsaw',
  description: `Senior full-stack AI engineer in Warsaw, remote, open to work. Node.js and Postgres backends, LLM evals and guardrails. Worked with OpenAI's AI Lab.`,
  open: ['Open to a new role,', 'can start right away'],
  headline: ['I build AI products', 'from database to UI.', 'And I test the models.'],
  lead: 'Ten years of web development, the last two with AI. I design the database, build the API and the UI, and keep the model in check. My own AI tool has been in production since June 2026.',
  terms: 'Warsaw (CET), remote. Authorised to work in Poland, B2B through my own Polish sole proprietorship (JDG), no sponsorship needed. English: full professional.',
  /** The face cut out of the photo below at its own size: 14 KB for the first screen instead of 104. */
  face: '/mikhail-kolatau-face.webp',
  photo: '/mikhail-kolatau.webp',
  photoAlt: 'Mikhail Kolatau on a balcony at sunset, holding a small black and white dog',
  photoNote: `that's me and my dog`,
  place: 'Mikhail Kolatau, Warsaw',
  sources: 'Numbers since 2025 come from git or my own measurements. Older ones are from my CV or an archived repo.',
};

export const links = {
  call: out('Book a 20-minute call', 'https://calendar.app.google/jp7854e7MJPsHjSCA'),
  cv: out('Download CV', '/Mikhail_Kolatau_CV.pdf'),
  mail: { label: EMAIL, href: `mailto:${EMAIL}` } as Link,
  linkedin: profile('LinkedIn', 'mikhail-kolatau', 'https://linkedin.com/in/mikhail-kolatau'),
  github: profile('GitHub', 'MishaKolotov', 'https://github.com/MishaKolotov'),
  telegram: profile('Telegram', '@gigamike666', 'https://t.me/gigamike666'),
  studio: out('big-s-studio', 'https://gigamike666.com'),
};

export const nav: Link[] = [
  { label: 'Experience', href: '#experience' },
  { label: 'Projects', href: '#projects' },
  { label: 'Stack', href: '#stack' },
  { label: 'Contact', href: '#contact' },
];

/* ---------- in short ---------- */

export const facts: Fact[] = [
  {
    title: 'My own AI product',
    text: 'GigaWork reads job postings for me. I built all of it: 18 sources, the queue in Postgres, the model calls with their checks and the Telegram chat I read it in.',
    href: '#gigawork',
    lights: 'gigawork',
  },
  {
    title: 'Full-stack at work',
    text: 'Spring Boot and Angular at Oreamnos, PHP and Angular at Strateg Group. My own products run on Node.js, Postgres and Python.',
    href: '#oreamnos',
    lights: 'oreamnos',
  },
  {
    title: 'OpenAI AI Lab',
    text: `Aug to Oct 2026, on contract. I wrote hard software-engineering tasks for OpenAI's models and graded the answers. Promoted to reviewer a week in.`,
    href: '#openai',
    lights: 'openai',
  },
  {
    title: '10 years',
    text: 'of web development, 2016 to now. At Kaseya I led a team of five, at Lumigo I was the main author of the LLM monitoring UI.',
    href: '#experience',
  },
];

/* ---------- experience ---------- */

export const experienceIntro = '2016 to now. One turn of the coil is a year, one pane is a month.';

export const experience: Role[] = [
  {
    id: 'openai',
    org: out('OpenAI AI Lab', 'https://openai.com'),
    title: 'AI Evaluation Expert and Domain Reviewer',
    from: '2026-08',
    to: '2026-10',
    note: 'Contract through Digis, a contracting agency.',
    say: 'I wrote hard software-engineering tasks, ran the model on them and graded its answers against a rubric.',
    bullets: [
      'Three tasks delivered. Each came with a scoring rubric of 60 to 97 items, every item backed by a source.',
      `Promoted to reviewer of other experts' tasks a week in. Five submissions reviewed.`,
    ],
    more: [
      'I ran the model on every task to find where it really failed, and wrote up each failure with the source that disproves it.',
      'Built tooling for the work: five Claude Code skills and a rubric checker that runs on every edit.',
    ],
    moreLabel: 'More about the OpenAI AI Lab work',
    tags: ['LLM evals', 'rubric design', 'Claude Code'],
  },
  {
    id: 'oreamnos',
    org: out('Oreamnos', 'https://oreamnos.de'),
    title: 'Senior Full-Stack Engineer',
    from: '2026-02',
    to: '2026-06',
    note: 'Contract through Digis.',
    say: 'Compliance software for German companies. I built part of the backend, led the frontend and ran the calls with the client.',
    bullets: [
      'E-invoice product, the backend in Java 21 and Spring Boot: settings and dashboard endpoints, tenant isolation with Hibernate. All of it merged to staging.',
      'Sign-up with e-mail verification and a limit per IP address. If the same e-mail signs up twice at the same moment, one gets the account and the other a clear conflict error (HTTP 409).',
      'Same product, the frontend: Angular\u00a021 on an Atomic Design system I built from scratch.',
      'Set up AI agents for code review and QA on the project. The reviewers had no tools for editing files.',
    ],
    more: [
      'Main frontend author of two more products, document management and a whistleblowing platform. Mentored two junior developers.',
      'Wrote the Playwright E2E suite, 169 tests in 31 files. Put a Tiptap rich-text editor (React 19) inside the Angular app.',
      'Second-largest contributor to the shared design system of 80 components, used by three product apps. Led its upgrade from Angular 20 to 21 in a day.',
    ],
    moreLabel: 'More about the Oreamnos work',
    tags: ['Java 21', 'Spring Boot', 'Hibernate', 'multi-tenancy', 'Angular 21', 'Nx', 'Playwright', 'Keycloak'],
  },
  {
    id: 'pynea',
    org: out('Pynea', 'https://pynea.com'),
    title: 'Senior Software Engineer',
    from: '2026-02',
    to: '2026-04',
    note: 'Fixed-scope contract, alongside Oreamnos.',
    say: 'Enterprise HR software, London-based. Next.js 15 and TypeScript, a monorepo of 17 packages.',
    bullets: [
      'Built the access-control screens of a multi-tenant product (custom roles, seat types, permissions) and interview scheduling on GraphQL.',
      'Led the redesign of the Settings area, 8+ screens, from Figma to production.',
    ],
    tags: ['Next.js 15', 'React 18', 'GraphQL, Apollo', 'Zod', 'Turborepo'],
  },
  {
    id: 'lumigo',
    org: out('Lumigo', 'https://lumigo.io'),
    title: 'Senior Software Developer',
    from: '2025-02',
    to: '2025-11',
    note: 'Ended when the company was acquired.',
    say: 'Monitoring for cloud and LLM apps. I was the main author of the LLM monitoring UI and led the frontend.',
    bullets: [
      'Built the LLM trace view for five providers, with token cost per call and OpenTelemetry spans.',
      'Shipped the LLM evaluation screens. Sole author of the module that aggregates their scores.',
      'Main author of Logs Live Tail, real-time log streaming over GraphQL subscriptions.',
      'Ran releases every two weeks, gave live customer demos, mentored engineers and led code reviews.',
    ],
    more: [
      'The five providers: OpenAI, Anthropic, Amazon Bedrock, Gemini, Vertex.',
      'Second most active contributor to the frontend over the period, in a monorepo of 100+ packages.',
    ],
    moreLabel: 'More about Lumigo',
    tags: ['LLM observability', 'LLM evals', 'OpenTelemetry', 'GraphQL subscriptions', 'Angular 19', 'RxJS', 'Cypress'],
  },
  {
    id: 'kaseya',
    org: out('Kaseya', 'https://www.kaseya.com'),
    title: 'Software Development Engineer',
    from: '2021-08',
    to: '2025-02',
    product: out('Pulseway', 'https://www.pulseway.com'),
    say: 'Remote monitoring software for IT teams. I led a team of five without the formal title and ran the hiring interviews.',
    bullets: [
      'Moved the app from Angular 12 to 18. Build time went from 272 s to 99 s, known vulnerabilities from 65 to 3.',
      'White-label build on a feature branch: the brand name became a setting across the C# controllers, the Razor views and the frontend. 2,170 unused files removed.',
    ],
    more: [
      'Built the Security page (two-factor enforcement, IP allow-list) and the shared search and filter bar.',
      'Moved 30% of components from legacy LESS to Tailwind and added React modules to the Angular app through Module Federation.',
    ],
    moreLabel: 'More about Kaseya',
    tags: ['Angular 12 to 18', 'some C#', 'React', 'Module Federation', 'NgRx, NGXS'],
  },
  {
    id: 'ice',
    org: out('ICE Mortgage Technology', 'https://www.icemortgagetechnology.com'),
    title: 'Senior Software Development Engineer',
    from: '2020-03',
    to: '2021-08',
    say: 'A large US mortgage platform, part of Intercontinental Exchange. Angular with React modules inside.',
    bullets: [
      'Designed the layer that lets the Angular and React parts of the product talk to each other.',
      'Cut page load time from about 4.5 s to 2.7 s.',
    ],
    tags: ['Angular', 'React', 'Redux', 'micro-frontends', 'Jest', 'GitLab CI'],
  },
  {
    id: 'strateg',
    org: 'Strateg Group',
    title: 'Full-Stack Developer',
    from: '2016-08',
    to: '2020-03',
    dates: '2016 to 2020',
    say: 'A start-up in Minsk, my first job on the web. Backend in PHP on Symfony and Laravel with MySQL, a task tracker with Agile boards among the things I built. I chose Angular 2+ for the frontend and took features from requirements to release.',
    tags: ['PHP', 'Symfony', 'Laravel', 'MySQL', 'Angular 2+'],
  },
];

/* ---------- projects ---------- */

export const projectsIntro =
  'Each one started as my own problem: finding work, mixing a band, picking music, getting through a hard book. I built every project end to end, and the numbers are my own measurements.';

export const gigawork = {
  id: 'gigawork',
  /** First month in production: lights the coil from here to now. */
  from: '2026-06',
  state: 'in production since June 2026',
  name: out('GigaWork', 'https://github.com/MishaKolotov/llm-job-triage'),
  say: 'A Telegram bot that reads job postings and shows me the good ones. I built the whole chain, from the Postgres schema to the card I read in the chat. The live version is private, its scoring core is public.',
  text: 'One thing I caught by measuring. The bot was paying a model to score postings far from my work, nurses and lawyers among them. I added a free check on the job title that runs before any paid call.',
  waste: {
    part: 1365,
    whole: 4845,
    text: '1,365 of 4,845 paid scores in three weeks came out near zero',
    label: '1,365 of 4,845 paid scores were near zero, about 28 percent',
  },
  /** The way of one posting through the system. */
  path: [
    { title: 'Collect', text: 'A Next.js endpoint on Vercel reads 18 sources every four hours and drops the duplicates.' },
    { title: 'Filter', text: 'Plain rules go first, they cost nothing. One posting in five gets as far as a model.' },
    { title: 'Queue', text: 'What is left waits in Postgres. An atomic claim gives each posting to one worker.' },
    { title: 'Score', text: 'A Node.js worker on my Mac calls the model for structured output. If a provider fails, the next one takes over.' },
    { title: 'Send', text: 'I get a card in Telegram. An e-mail goes out only when I press Send, and at most once.' },
  ],
  more: [
    'On 6 of the first 11 cards the model had added technologies the posting never named. Now code looks for each one in the text and drops what is not there.',
    'I let the model reason before it gave the score, and it got worse: 37 to 42 good postings passed instead of 47. So the number comes first.',
    'The Batch API is half the price on paper. For me it cost more than twice as much as cached calls ($0.0047 against $0.0020 per posting), so I dropped it before launch.',
    'Scoring is tested on 80 real postings labelled by outcome. When the model changed, scores dropped about 8 points and the old threshold would have lost about half of the good ones. In November a new prompt passed 37 of 60 good postings and the old one 44 of 59, so the new one never went live.',
    'Background work on Vercel froze once the response was out, so the queue moved into Postgres. A claim is one atomic insert, a stuck one frees itself after 10 minutes. 11 tables, 37 migrations.',
    'Two runs that overlapped could score the same postings and pay for them twice. I found it in an audit, now one lock covers the whole run.',
    'An old card cannot send a new letter. If the letter was written again since, the bot refuses the old Send button.',
    'A model provider that fails is parked until its retry window ends (a circuit breaker).',
    'Posting text reaches the model wrapped as data, as a defence against prompt injection. The browser agent gets 13 allow-listed tools and nothing else.',
    'Over 7,000 tests run without the network, and mutation testing checks the tests themselves.',
    'Until October 2026 it also built CVs from a structured record of my career, with 11 LLM-judge agents checking each one. I never checked those judges against human labels.',
  ],
  moreLabel: 'More about GigaWork: what broke, what I measured',
  tags: ['Node.js', 'TypeScript', 'PostgreSQL (Neon)', 'Drizzle', 'Next.js', 'Claude', 'Gemini', 'Zod', 'Vitest'],
  go: out('Scoring core on GitHub', 'https://github.com/MishaKolotov/llm-job-triage'),
  scorer: {
    total: 60,
    shipped: { label: 'Scorer I shipped', passes: 47 },
    old: { label: 'Old one, re-run', passes: 35 },
    unit: 'of 60 good postings pass',
    text: 'Good postings are the ones I applied to or the bot sent me. The scorer I shipped on 5 October passes 47 of them, the old one 35. Another model does the scoring now and my threshold is 20 points lower. It passes 50 of 60, and more weak ones get through too. I tuned on the same postings, so these numbers are a bit optimistic.',
  },
  plus: { figure: '153,884', text: 'postings collected by December 2026' },
} as const;

export const projects: Project[] = [
  {
    id: 'gigamixer',
    name: out('GigaMixer', 'https://automix-delta.vercel.app'),
    state: 'live',
    width: 7,
    text: 'A mixing assistant for band recordings. You type what is wrong ("the vocal is buried") and a model turns it into a checked list of changes.',
    bullets: [
      'A Next.js API, a job queue in Postgres (FOR UPDATE SKIP LOCKED) and a Python worker that goes through 12 stages and reports progress.',
      'Guardrails live in code, not in the prompt. The server clamps every number to an allowed range and rejects a plan that quotes words the user never wrote.',
    ],
    more: [
      'A stuck job goes back to the queue after two hours and is marked as failed after three attempts.',
      'Tracks go from the browser straight to Cloudflare R2 through signed links that live one hour. The server checks the sizes.',
      'Row-level security is on for every table and no policy opens it, so only the server can reach the data.',
      'A cheap model answers first. If the answer fails validation or the call fails, it retries once on a stronger one. Every call is logged with its cost, and there is a daily budget.',
      'A test set of 150 labelled phrases with pass thresholds, including attempts to trick the model.',
    ],
    moreLabel: 'More about GigaMixer',
    note: 'The app is in Russian for now.',
    tags: ['Python', 'Node.js', 'PostgreSQL (Supabase)', 'Next.js', 'Cloudflare R2', 'Claude API', 'tool calling'],
    go: out('Open the app', 'https://automix-delta.vercel.app'),
  },
  {
    id: 'big-s-studio',
    name: out('big-s-studio', 'https://gigamike666.com'),
    state: 'live',
    width: 5,
    text: 'The site of my recording studio. Artists leave comments right on the audio waveform, and I update the site from a Telegram bot.',
    bullets: [
      '20 Postgres tables: mixes, versions, comments, a release queue. The rate limiter is one atomic query.',
      'A music picker runs three times a day as a durable workflow. It was once started twice at the same moment, so now a lock in the database turns the second start away.',
    ],
    more: [
      'One sweep over the whole site found and fixed 62 bugs, a race in version numbers and duplicate posts from webhook retries among them.',
      '63 design tokens from one JSON source, generated as code for web, iOS, Android and Windows. The build fails if a key colour pair drops below WCAG AA contrast.',
    ],
    moreLabel: 'More about big-s-studio',
    tags: ['Next.js 16', 'PostgreSQL (Neon)', 'Drizzle', 'Vercel Workflow', 'Telegram bot', 'Web Audio API'],
    go: out('Open the site', 'https://gigamike666.com'),
  },
  {
    id: 'split-brain',
    name: out('Split Brain', 'https://split-brain.vercel.app'),
    state: 'live',
    width: 12,
    text: 'A 3D browser game about distributed systems. The band split in two, and you hold the system together on a tour of twelve cities, one for each chapter of “Designing Data-Intensive Applications”.',
    bullets: [
      'Every level is a deterministic simulation of a real backend problem: replication, sharding, transaction isolation, leader election.',
      'Over 3,000 tests, and a bot that plays the game in a real browser.',
    ],
    note: 'I built it to study the book, so this is not production experience. The game is in Russian for now, the cover is in English.',
    tags: ['distributed systems', 'TypeScript', 'Three.js', 'Vitest', 'Playwright'],
    go: out('Play it', 'https://split-brain.vercel.app'),
  },
  {
    id: 'bandcogs',
    name: out('Bandcogs', 'https://bandcogs.vercel.app'),
    state: 'in progress, no users yet',
    wip: true,
    width: 5,
    text: 'Gets a raw band recording ready for mixing: cuts it into songs, names the tracks, repairs defects and explains every step with numbers. The Python engine works, I am building the web version now.',
    bullets: [
      'It measures every track and makes a plan first, and nothing is written before I approve it. For a real session of 36 tracks and five songs the planning step took 3\u00a0min\u00a023\u00a0s.',
      'It began as a mobile app: first a band diary you could ask questions (RAG), then an AI coach that read plugin screenshots. I cut both and kept the part that prepares the recording.',
    ],
    more: [
      `The diary answered questions from the band's own notes. Full-text and vector search ran side by side, and one ranked list came out (Python, FastAPI, Postgres).`,
      'Every answer showed its sources. Code dropped a claim that had none, and when the search found nothing the model was not called at all.',
      'The coach read plugin settings from screenshots: 530 of 530 EQ values right on 43 labelled ones, and none of 12 prompt injections got through. I tuned the prompt on the same screenshots, so take it as the best case.',
    ],
    moreLabel: 'What the first versions did',
    tags: ['Python', 'NumPy', 'ffmpeg', 'FastAPI', 'RAG'],
    go: out('Open the preview', 'https://bandcogs.vercel.app'),
  },
  {
    id: 'bandcamp-daily',
    name: out('bandcamp-daily', 'https://github.com/MishaKolotov/bandcamp-daily'),
    state: 'runs inside my studio site',
    width: 7,
    text: 'Finds new music for me. Up to three times a day it picks one fresh Bandcamp release that fits my own collection.',
    bullets: [
      'A small audio model compares how releases sound, and that raised ranking quality (MRR, where 1 is perfect) from 0.118 to 0.200. Tuned and tested on the same data, so the number is optimistic.',
      'The repo is the standalone version, 324 tests.',
    ],
    tags: ['Node.js 20', 'TypeScript', 'ONNX', 'embeddings'],
    go: out('Code on GitHub', 'https://github.com/MishaKolotov/bandcamp-daily'),
  },
];

export const smallProjects: SmallProject[] = [
  { name: 'agent-harness', href: 'https://github.com/MishaKolotov/agent-harness', text: 'Safety rules for coding agents. Every rule has a test that proves it blocks what it should.', state: 'public repo' },
  { name: 'ctaio-jobfit', href: 'https://ctaio-jobfit.vercel.app', text: 'Matches a CV to 406 open roles. One model call reads the CV, plain code does the ranking.', state: 'live demo' },
  { name: 'quiz', text: 'My study tool. A model grades spoken answers about code. I labelled 40 answers and ran each one three times: it passed all 30 strong runs and none of the 60 weak runs.', state: 'private repo' },
  { name: 'under-big-black-sun', href: 'https://under-the-big-black-sun.vercel.app', text: 'A photo zine in English and Polish. Payload CMS, Next.js 15, Postgres.', state: 'live' },
  { name: 'MixFeedback', href: 'https://github.com/MishaKolotov/mixfeedback', text: 'Real-time comments on a track. NestJS, WebSocket and Angular 19. A study project.', state: 'public repo' },
  { name: 'tg-summary-bot', text: 'Summarises long Telegram chats with Gemini, in parts and then as a whole. Python.', state: 'runs locally' },
  { name: 'SpeakNow', href: 'https://github.com/MishaKolotov/bandwidth-check', text: 'Video recording in the browser that adapts quality to connection speed. Angular 21.', state: 'public repo' },
];

/* ---------- skills ---------- */

const used = (name: string, href: string, at: string): Skill => ({ name, href, at });

export const stackIntro = 'A skill with a mark links to the place I used it.';

export const stack: SkillGroup[] = [
  {
    name: 'Backend and data',
    main: [
      used('TypeScript, Node.js', '#gigawork', 'GigaWork, GigaMixer, big-s-studio'),
      used('PostgreSQL, SQL', '#gigawork', 'GigaWork, GigaMixer, big-s-studio'),
      used('Python', '#gigamixer', 'GigaMixer, Bandcogs'),
      used('queues and locks in Postgres', '#gigamixer', 'GigaMixer, GigaWork, big-s-studio'),
      used('idempotency, retries', '#gigawork', 'GigaWork, GigaMixer, big-s-studio'),
      used('Drizzle', '#gigawork', 'GigaWork, big-s-studio'),
      used('Java, Spring Boot, Hibernate', '#oreamnos', 'Oreamnos'),
      used('PHP, Symfony, Laravel, MySQL', '#strateg', 'Strateg Group'),
      used('webhooks, Telegram bots', '#gigawork', 'GigaWork, big-s-studio'),
      used('durable workflows', '#big-s-studio', 'big-s-studio'),
      { name: 'REST' },
    ],
    note: 'Node.js and Postgres run in production in my own products, Python in my own projects. At employers my backend work was Spring Boot (merged to staging) and PHP.',
    more: ['FastAPI', 'NumPy', 'Zod', 'OpenAPI', 'Supabase, row-level security', 'Neon', 'Cloudflare R2', 'Upstash Redis', 'Payload CMS', 'WebSocket', 'Bash', 'some C#'],
  },
  {
    name: 'AI / LLM',
    main: [
      used('LLM evals', '#openai', 'OpenAI AI Lab, Lumigo, GigaWork'),
      used('structured outputs', '#gigawork', 'GigaWork, GigaMixer'),
      used('tool calling', '#gigamixer', 'GigaMixer, GigaWork'),
      used('RAG', '#bandcogs', 'the first version of Bandcogs'),
      used('AI agents', '#gigawork', 'GigaWork, Oreamnos'),
      used('guardrails', '#gigamixer', 'GigaMixer, GigaWork'),
      used('Claude API', '#gigawork', 'GigaWork, GigaMixer'),
      used('provider fallback', '#gigawork', 'GigaWork'),
      used('prompt caching', '#gigawork', 'GigaWork, GigaMixer'),
      used('LLM observability', '#lumigo', 'Lumigo'),
    ],
    more: ['prompt-injection defences', 'LLM-as-judge', 'embeddings, hybrid search', 'cheap model first, stronger one on failure', 'cost and latency tracking', 'agents with least privilege', 'browser agents', 'spec-driven development', 'human approval before irreversible steps', 'image input', 'Whisper speech-to-text', 'Gemini API', 'Claude Code, Cursor'],
  },
  {
    name: 'Architecture and delivery',
    main: [
      used('multi-tenancy', '#oreamnos', 'Oreamnos, Pynea'),
      used('rate limiting', '#oreamnos', 'Oreamnos, big-s-studio'),
      used('large version migrations', '#kaseya', 'Kaseya, Oreamnos'),
      used('Nx and Turborepo monorepos', '#lumigo', 'Lumigo, Oreamnos, Pynea'),
      used('CI/CD: GitLab CI, CircleCI, GitHub Actions', '#ice', 'ICE Mortgage Technology, Lumigo, my own repos'),
      { name: 'Vercel' },
    ],
    more: ['Docker', 'micro-frontends, Module Federation', 'OpenTelemetry', 'feature flags', 'Keycloak, OIDC', 'Sentry', 'PostHog', 'Git', 'Vite'],
  },
  {
    name: 'Frontend',
    main: [
      used('React 18 and 19', '#pynea', 'Pynea, GigaMixer, big-s-studio'),
      used('Next.js 15 and 16', '#gigamixer', 'GigaMixer, Pynea, big-s-studio'),
      used('Angular 2 to 21', '#kaseya', 'Kaseya, Lumigo, Oreamnos, ICE, Strateg Group'),
      used('GraphQL, Apollo', '#pynea', 'Pynea, Lumigo'),
      used('Tailwind', '#kaseya', 'Kaseya, Oreamnos'),
    ],
    more: ['Server Components, SSR', 'RxJS', 'NgRx, NGXS', 'Redux, Zustand', 'TanStack Query', 'React Native, Expo', 'Three.js, WebGL', 'Web Audio API', 'design systems', 'accessibility, WCAG AA', 'Storybook', 'AG Grid, ECharts', 'i18n'],
  },
  {
    name: 'Testing',
    main: [
      used('Vitest', '#gigawork', 'GigaWork, GigaMixer, Split Brain'),
      used('Playwright', '#oreamnos', 'Oreamnos, Split Brain'),
      used('pytest', '#gigamixer', 'GigaMixer, Bandcogs'),
      used('mutation testing', '#gigawork', 'GigaWork'),
      used('Cypress', '#lumigo', 'Lumigo'),
      used('Jest', '#ice', 'ICE Mortgage Technology'),
    ],
    more: ['unit, integration, E2E', 'React Testing Library', 'Jasmine'],
  },
];

/* ---------- agents, about, contact ---------- */

export const agents = {
  title: 'How I work with AI agents',
  text: 'ChatGPT in my daily work since 2022, Cursor at Lumigo, Claude Code now. Every task goes the same path, and a script checks the path, not my memory. The hooks are public in agent-harness on GitHub, and I can show the rest on a call.',
  flowTitle: 'The path of one task',
  steps: [
    { name: 'Blast radius', text: 'First question is what breaks if this goes wrong. A small fix takes the hotfix path, everything else goes the full way.' },
    { name: 'Elicit', text: 'The agent asks me questions until the task is clear. My answers go into the spec.' },
    { name: 'Refine', text: 'The spec is checked against a Definition of Ready. A contradiction or a requirement nobody can test comes back to me.' },
    { name: 'Plan', text: 'The work is cut into small tasks. Each task names its files, the facts it relies on and the command that checks it.' },
    { name: 'Implement', text: 'One agent per task. Tasks that run at the same time never write the same files, and a bug fix starts with a failing test.' },
    { name: 'Verify', text: 'A different agent checks the result by running it, not by reading it. One more tries to prove the fix wrong.' },
    { name: 'Gate and archive', text: 'Tests are green, the knowledge base is updated, one commit per task. The commit hash stays in the plan as evidence.' },
  ],
  loops: [
    { n: '2', unit: 'rounds for a hotfix', text: 'If it still fails, it goes into the plan like any other task.' },
    { n: '5', unit: 'rounds of verify', text: 'If the task still fails, the spec was wrong, so it goes back to Refine.' },
  ],
  storesTitle: 'What the agents read and write',
  storesNote: 'Numbers from my own projects.',
  stores: [
    { name: 'Knowledge base', n: '271', unit: 'entries in Open Knowledge Format', text: 'Markdown files kept with the okf plugin for Claude Code, in GigaWork. 28 platform pitfalls, one fact per file, and a catalogue of 243 research notes. Each entry points to its source, and when the source changes the entry is marked stale.' },
    { name: 'Spec', n: '126', unit: 'specs in GigaWork', text: 'Decisions live here. A change to behaviour starts with a spec, and if the code and the spec disagree, the task is not done.' },
    { name: 'Plan', n: '18', unit: 'tasks, 18 commits in Bandcogs', text: 'A YAML file with the tasks of one feature, their links to the spec and the facts, and a commit hash for each finished one.' },
  ],
  guardsTitle: 'Guards that do not depend on me',
  guards: [
    { title: 'No spec, no edit', text: 'a hook blocks changes to prompts, scoring rules and the database schema while the spec is missing or has a TODO in it' },
    { title: 'Red tests stop the turn', text: 'an agent that tries to finish with failing tests is sent back' },
    { title: 'The reviewer cannot edit', text: 'build, review and verify are separate agents, and the reviewer gets no tools for editing files' },
    { title: 'Every guard is tested', text: '38 cases run against the real hooks, for each guard one it must allow and one it must block' },
  ],
};

/** `{studio}` in the story is the link to the studio site. */
export const about = {
  title: 'About me',
  story: [
    'I trained as a quantum electronics engineer in Minsk and have worked on the web since 2016. It was PHP and Angular first, then years of large Angular apps. Now I build the whole stack, the AI part included.',
    `After work I record, mix and master bands from Warsaw's DIY hardcore-punk scene at {studio}. I write my own audio analysis tools in Python, and GigaMixer and Bandcogs both come from that.`,
    'I check things with a number, also when the number is not great. There are a few of those on this page.',
  ],
  cells: [
    { term: 'Based in', text: 'Warsaw, Poland (CET). I work remotely.' },
    { term: 'Contract', text: 'B2B through my own Polish sole proprietorship (JDG). Authorised to work in Poland, no sponsorship needed.' },
    { term: 'Languages', text: 'English: full professional. Russian: native. Polish: A2.' },
    { term: 'Education', text: 'B.Sc. in Quantum Electronics Engineering, BSUIR, Minsk, 2018.' },
  ],
};

export const contact = {
  title: 'Hiring a full-stack or AI engineer? Book a call or write to me.',
  text: 'I can start right away.',
};
