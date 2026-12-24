import {
  SiAdobephotoshop, SiDocker, SiFigma, SiGit, SiMongodb, SiNextdotjs, SiOpenjdk,
  SiPostgresql, SiReact, SiSupabase, SiTailwindcss, SiTypescript,
} from 'react-icons/si';
import books from './assets/web/project-books.webp';
import learnflow from './assets/web/project-learnflow.webp';
import recipes from './assets/web/project-recipes.webp';
import sriLanka from './assets/web/project-srilanka.webp';
import linux from './assets/web/cert-1.webp';
import docker from './assets/web/cert-2.webp';
import agile from './assets/web/cert-3.webp';
import postman from './assets/web/cert-4.webp';
import multicloud from './assets/web/cert-5.webp';

// Everything the page says, shared by the interface and the 3D world.
const github = 'https://github.com/lakshan2001sachintha';
export const links = { github, linkedin: 'https://www.linkedin.com/in/sachintha-lakshan-ba293a2b4/', email: 'sachintha2001lakshan@gmail.com' };

export const facts = [
  ['Now', 'Software Engineer Intern at Zygno'],
  ['Studying', 'BSc (Hons) in Computing and Information Systems, Sabaragamuwa University'],
  ['Mostly using', 'TanStack, TypeScript and Supabase'],
  ['Status', 'Open to roles'],
];

export const skills = [
  {
    name: 'Interfaces', color: '#2fd6ff',
    items: [
      { icon: SiTypescript, name: 'TypeScript', desc: 'Strict typing, interface contracts and generics.' },
      { icon: SiReact, name: 'React & TanStack', desc: 'TanStack Query and Router, component design, custom hooks.' },
      { icon: SiNextdotjs, name: 'Next.js', desc: 'App Router, server rendering, static generation, API routes.' },
      { icon: SiTailwindcss, name: 'Tailwind CSS', desc: 'Custom design tokens and responsive layout.' },
    ],
  },
  {
    name: 'Backend and data', color: '#a98bff',
    items: [
      { icon: SiSupabase, name: 'Supabase', desc: 'Postgres, row level security, auth and storage.' },
      { icon: SiOpenjdk, name: 'Java & Spring', desc: 'Spring Boot REST APIs and dependency injection.' },
      { icon: SiMongodb, name: 'MongoDB', desc: 'Document schemas and aggregation pipelines.' },
      { icon: SiPostgresql, name: 'PostgreSQL', desc: 'Relational modelling, SQL queries and indexing.' },
    ],
  },
  {
    name: 'Tools and design', color: '#35e8bd',
    items: [
      { icon: SiFigma, name: 'Figma', desc: 'Wireframes, prototypes and component libraries.' },
      { icon: SiAdobephotoshop, name: 'Photoshop', desc: 'Asset editing and visual composition.' },
      { icon: SiDocker, name: 'Docker', desc: 'Dockerfiles, containers and multi-stage builds.' },
      { icon: SiGit, name: 'Git & GitHub', desc: 'Feature branches, pull requests and reviews.' },
    ],
  },
];

export const projects = [
  {
    title: 'LearnFlow', color: '#2fd6ff', place: 'An island where every branch ends in a choice',
    description: 'An AI roadmap generator for developers. Tell it your career goal and it lays out a personal learning path as an interactive map.',
    stack: ['Flask', 'React', 'ReactFlow', 'LangChain'], image: learnflow, code: `${github}/LearnFlow`,
  },
  {
    title: 'Books', color: '#35e8bd', place: 'Stone volumes, still open at the last page read',
    description: 'A library review platform where readers discover, review and organise books in a responsive catalogue.',
    stack: ['React', 'DaisyUI', 'Spring Boot', 'MongoDB'], image: books, code: `${github}/BOOKS`, demo: 'https://books-umber-eta.vercel.app',
  },
  {
    title: 'Recipe Generator', color: '#b79cff', place: 'A pitcher plant that never stops simmering',
    description: 'List what is in your kitchen and get recipes back. Built on the Google Gemini API.',
    stack: ['Next.js', 'Gemini API', 'Tailwind CSS'], image: recipes, code: `${github}/recipe-generator`, demo: 'https://recipe-generator-xi-rust.vercel.app',
  },
  {
    title: 'Visit Sri Lanka', color: '#5dffa9', place: 'A lion rock, a lagoon and a few leaning palms',
    description: 'A travel guide to Sri Lanka’s destinations and culture, with curated itineraries.',
    stack: ['React', 'Spring Boot', 'PostgreSQL'], image: sriLanka, code: `${github}/Visit_SriLanka`, demo: 'https://visit-sri-lanka-ivory.vercel.app',
  },
];

export const further = [
  {
    title: 'Digital Insurance Need Analysis System', stack: 'Next.js, Supabase, PostgreSQL', href: `${github}/Needalyze`,
    description: 'Client management, digital forms, reports and multilingual support for insurance advisors. Group project.',
  },
  {
    title: 'Library Management System', stack: 'ASP.NET, TypeScript, Tailwind CSS', href: `${github}/library-system-frontend`,
    description: 'Book management with full CRUD and analytics on reading trends.',
  },
];

export const journey = [
  { when: 'Aug 2026 to now', role: 'Software Engineer Intern', place: 'Zygno', color: '#2fd6ff', text: 'Building modern web applications and features with TanStack, TypeScript, Supabase and React.' },
  { when: 'Dec 2025 to Jun 2026', role: 'Software Engineer Intern', place: 'Gamage Recruiters (PVT) Ltd', color: '#a98bff', text: 'Developed and maintained backend APIs, supported database integration, and fixed defects in an Agile team.' },
  { when: '2023 to now', role: 'BSc (Hons) in Computing and Information Systems', place: 'Sabaragamuwa University of Sri Lanka', color: '#35e8bd', text: 'Software architecture, data structures, web engineering and database systems.' },
];

// `form` describes the artifact each certificate has become.
export const certificates = [
  { title: 'Multicloud Network Associate', issuer: 'Aviatrix', date: 'November 2025', form: 'Three linked rings around one core', image: multicloud, ratio: 850 / 1233, link: 'https://www.linkedin.com/posts/sachintha-lakshan-ba293a2b4_aviatrix-activity-7396212517565300736-J6or' },
  { title: 'Introduction to Linux', issuer: 'The Linux Foundation', date: 'September 2025', form: 'A tablet cut with command script', image: linux, ratio: 818 / 1484, link: 'https://www.credly.com/badges/e0de947a-6382-4e35-bd62-c1a7aa051ad0' },
  { title: 'Docker for the Absolute Beginner', issuer: 'KodeKloud', date: 'August 2025', form: 'Crystal containers, stacked and drifting', image: docker, ratio: 874 / 1444, link: 'https://learn.kodekloud.com/certificate/a6cf4bdc-5f0a-455f-8e6c-b5a29fdae090' },
  { title: 'Agile Project Management in ICT Projects', issuer: 'University of Moratuwa', form: 'A shell that grows one turn at a time', image: agile, ratio: 673 / 1021, link: 'https://www.linkedin.com/posts/sachintha-lakshan-ba293a2b4_pm-activity-7306227742562209792-fGLR/' },
  { title: 'Postman Essentials', issuer: 'KodeKloud', date: 'February 2025', form: 'A crystal burst with messengers in orbit', image: postman, ratio: 854 / 1391, link: 'https://learn.kodekloud.com/certificate/88def181-24f8-43ea-a064-f7c22bac9725' },
];
