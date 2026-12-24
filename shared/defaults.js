// The portfolio as it was before the admin existed. It seeds a new database,
// and the public page falls back to it whenever the database cannot be reached.
const github = 'https://github.com/lakshan2001sachintha';

export const documents = {
  about: {
    name: 'Sachintha Lakshan', role: 'Full-Stack Developer',
    intro: 'I’m a full-stack developer. I grow web apps from the roots up: database, API and interface.',
    heading: 'The human in the forest',
    description: 'I like software that is clear to use and dependable underneath. I work across the whole web stack, from React interfaces to Spring Boot APIs and the databases behind them.',
    portrait: 'builtin:portrait',
    facts: [
      { label: 'Now', value: 'Software Engineer Intern at Zygno' },
      { label: 'Studying', value: 'BSc (Hons) in Computing and Information Systems, Sabaragamuwa University' },
      { label: 'Mostly using', value: 'TanStack, TypeScript and Supabase' },
      { label: 'Status', value: 'Open to roles' },
    ],
  },
  contact: { email: 'sachintha2001lakshan@gmail.com', linkedin: 'https://www.linkedin.com/in/sachintha-lakshan-ba293a2b4/', github, others: [] },
  groups: { interfacesName: 'Interfaces', interfacesColor: '#2fd6ff', backendName: 'Backend and data', backendColor: '#a98bff', toolsName: 'Tools and design', toolsColor: '#35e8bd' },
  settings: {
    description: 'Portfolio of Sachintha Lakshan, a full-stack developer in Sri Lanka. Travel through a living, glowing 3D forest to explore the work.',
    skillsHeading: 'Every skill shares a root', journeyHeading: 'The path so far', certificatesHeading: 'Artifacts from the ruins', contactHeading: 'The tree is listening',
  },
};

const skill = (group, icon, name, description) => ({ name, group, icon, description });
const list = {
  skill: [
    skill('interfaces', 'typescript', 'TypeScript', 'Strict typing, interface contracts and generics.'),
    skill('interfaces', 'react', 'React & TanStack', 'TanStack Query and Router, component design, custom hooks.'),
    skill('interfaces', 'nextjs', 'Next.js', 'App Router, server rendering, static generation, API routes.'),
    skill('interfaces', 'tailwind', 'Tailwind CSS', 'Custom design tokens and responsive layout.'),
    skill('backend', 'supabase', 'Supabase', 'Postgres, row level security, auth and storage.'),
    skill('backend', 'java', 'Java & Spring', 'Spring Boot REST APIs and dependency injection.'),
    skill('backend', 'mongodb', 'MongoDB', 'Document schemas and aggregation pipelines.'),
    skill('backend', 'postgresql', 'PostgreSQL', 'Relational modelling, SQL queries and indexing.'),
    skill('tools', 'figma', 'Figma', 'Wireframes, prototypes and component libraries.'),
    skill('tools', 'photoshop', 'Photoshop', 'Asset editing and visual composition.'),
    skill('tools', 'docker', 'Docker', 'Dockerfiles, containers and multi-stage builds.'),
    skill('tools', 'git', 'Git & GitHub', 'Feature branches, pull requests and reviews.'),
  ],
  project: [
    {
      title: 'LearnFlow', placement: 'island', tagline: 'An island where every branch ends in a choice', art: 'paths', color: '#2fd6ff', image: 'builtin:project-learnflow',
      description: 'An AI roadmap generator for developers. Tell it your career goal and it lays out a personal learning path as an interactive map.',
      stack: ['Flask', 'React', 'ReactFlow', 'LangChain'], code: `${github}/LearnFlow`, demo: '',
    },
    {
      title: 'Books', placement: 'island', tagline: 'Stone volumes, still open at the last page read', art: 'books', color: '#35e8bd', image: 'builtin:project-books',
      description: 'A library review platform where readers discover, review and organise books in a responsive catalogue.',
      stack: ['React', 'DaisyUI', 'Spring Boot', 'MongoDB'], code: `${github}/BOOKS`, demo: 'https://books-umber-eta.vercel.app',
    },
    {
      title: 'Recipe Generator', placement: 'island', tagline: 'A pitcher plant that never stops simmering', art: 'pitcher', color: '#b79cff', image: 'builtin:project-recipes',
      description: 'List what is in your kitchen and get recipes back. Built on the Google Gemini API.',
      stack: ['Next.js', 'Gemini API', 'Tailwind CSS'], code: `${github}/recipe-generator`, demo: 'https://recipe-generator-xi-rust.vercel.app',
    },
    {
      title: 'Visit Sri Lanka', placement: 'island', tagline: 'A lion rock, a lagoon and a few leaning palms', art: 'rock', color: '#5dffa9', image: 'builtin:project-srilanka',
      description: 'A travel guide to Sri Lanka’s destinations and culture, with curated itineraries.',
      stack: ['React', 'Spring Boot', 'PostgreSQL'], code: `${github}/Visit_SriLanka`, demo: 'https://visit-sri-lanka-ivory.vercel.app',
    },
    {
      title: 'Digital Insurance Need Analysis System', placement: 'further', tagline: '', art: 'paths', color: '#2fd6ff', image: '',
      description: 'Client management, digital forms, reports and multilingual support for insurance advisors. Group project.',
      stack: ['Next.js', 'Supabase', 'PostgreSQL'], code: `${github}/Needalyze`, demo: '',
    },
    {
      title: 'Library Management System', placement: 'further', tagline: '', art: 'books', color: '#35e8bd', image: '',
      description: 'Book management with full CRUD and analytics on reading trends.',
      stack: ['ASP.NET', 'TypeScript', 'Tailwind CSS'], code: `${github}/library-system-frontend`, demo: '',
    },
  ],
  experience: [
    { role: 'Software Engineer Intern', place: 'Zygno', from: 'Aug 2026', to: '', text: 'Building modern web applications and features with TanStack, TypeScript, Supabase and React.', stack: [] },
    { role: 'Software Engineer Intern', place: 'Gamage Recruiters (PVT) Ltd', from: 'Dec 2025', to: 'Jun 2026', text: 'Developed and maintained backend APIs, supported database integration, and fixed defects in an Agile team.', stack: [] },
  ],
  education: [
    { role: 'BSc (Hons) in Computing and Information Systems', place: 'Sabaragamuwa University of Sri Lanka', from: '2023', to: '', text: 'Software architecture, data structures, web engineering and database systems.' },
  ],
  certification: [
    { title: 'Multicloud Network Associate', issuer: 'Aviatrix', date: 'November 2025', form: 'Three linked rings around one core', art: 'rings', image: 'builtin:cert-5', link: 'https://www.linkedin.com/posts/sachintha-lakshan-ba293a2b4_aviatrix-activity-7396212517565300736-J6or' },
    { title: 'Introduction to Linux', issuer: 'The Linux Foundation', date: 'September 2025', form: 'A tablet cut with command script', art: 'tablet', image: 'builtin:cert-1', link: 'https://www.credly.com/badges/e0de947a-6382-4e35-bd62-c1a7aa051ad0' },
    { title: 'Docker for the Absolute Beginner', issuer: 'KodeKloud', date: 'August 2025', form: 'Crystal containers, stacked and drifting', art: 'containers', image: 'builtin:cert-2', link: 'https://learn.kodekloud.com/certificate/a6cf4bdc-5f0a-455f-8e6c-b5a29fdae090' },
    { title: 'Agile Project Management in ICT Projects', issuer: 'University of Moratuwa', date: '', form: 'A shell that grows one turn at a time', art: 'shell', image: 'builtin:cert-3', link: 'https://www.linkedin.com/posts/sachintha-lakshan-ba293a2b4_pm-activity-7306227742562209792-fGLR/' },
    { title: 'Postman Essentials', issuer: 'KodeKloud', date: 'February 2025', form: 'A crystal burst with messengers in orbit', art: 'burst', image: 'builtin:cert-4', link: 'https://learn.kodekloud.com/certificate/88def181-24f8-43ea-a064-f7c22bac9725' },
  ],
};
export const entries = Object.fromEntries(Object.entries(list).map(([kind, rows]) => [kind, rows.map((data) => ({ visible: true, data }))]));
