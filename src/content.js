import {
  SiAdobephotoshop, SiAngular, SiCss3, SiDjango, SiDocker, SiDotnet, SiExpress, SiFigma, SiFirebase, SiFlask, SiGit, SiGithub, SiGo, SiGraphql,
  SiHtml5, SiJavascript, SiKubernetes, SiLinux, SiMongodb, SiMysql, SiNestjs, SiNextdotjs, SiNodedotjs, SiOpenjdk, SiPhp, SiPostgresql, SiPostman,
  SiPython, SiReact, SiRedis, SiSpring, SiSupabase, SiSvelte, SiTailwindcss, SiThreedotjs, SiTypescript, SiVite, SiVuedotjs,
} from 'react-icons/si';
import { FiCode } from 'react-icons/fi';
import * as defaults from '../shared/defaults.js';
import { compose } from '../shared/compose.js';
import { pictures } from './pictures';
import { getState, setState } from './world/store';

// Everything the page says, shared by the interface and the 3D world. It is
// filled with the built-in content, then replaced by the published version.
export const icons = {
  typescript: SiTypescript, javascript: SiJavascript, react: SiReact, nextjs: SiNextdotjs, vue: SiVuedotjs, angular: SiAngular, svelte: SiSvelte,
  tailwind: SiTailwindcss, html: SiHtml5, css: SiCss3, three: SiThreedotjs, vite: SiVite, supabase: SiSupabase, java: SiOpenjdk, spring: SiSpring,
  node: SiNodedotjs, express: SiExpress, nest: SiNestjs, python: SiPython, flask: SiFlask, django: SiDjango, dotnet: SiDotnet, php: SiPhp, go: SiGo,
  mongodb: SiMongodb, postgresql: SiPostgresql, mysql: SiMysql, redis: SiRedis, firebase: SiFirebase, graphql: SiGraphql,
  figma: SiFigma, photoshop: SiAdobephotoshop, docker: SiDocker, kubernetes: SiKubernetes, git: SiGit, github: SiGithub, linux: SiLinux, postman: SiPostman, code: FiCode,
};
const picture = (src) => (src.startsWith('builtin:') ? pictures[src.slice(8)] : src);

export let profile; export let settings; export let links; export let facts; export let skills;
export let projects; export let further; export let journey; export let certificates;

function fill(content) {
  profile = { ...content.profile, portrait: picture(content.profile.portrait) };
  ({ settings, links, facts, further, journey } = content);
  skills = content.skills.map((group) => ({ ...group, items: group.items.map((item) => ({ ...item, icon: icons[item.icon] ?? FiCode })) }));
  projects = content.projects.map((project) => ({ ...project, image: picture(project.image) }));
  certificates = content.certificates.map((item) => ({ ...item, image: picture(item.image) }));
}
fill(compose(defaults));

/** Fetches what was last published. Any trouble leaves the built-in content. */
export async function loadContent() {
  const preview = new URLSearchParams(window.location.search).has('preview');
  const builtIn = { profile, settings, links, facts, skills, projects, further, journey, certificates };
  try {
    const response = await fetch(preview ? '/api/admin/preview' : '/api/content', { signal: AbortSignal.timeout(preview ? 10000 : 2500) });
    const { content } = response.ok ? await response.json() : {};
    if (!content) return;
    fill(content);
    const all = skills.flatMap((group) => group.items);
    if (!all.some((skill) => skill.name === getState().skill)) setState({ skill: all[0].name });
    document.title = `${profile.name} | ${profile.role}`;
    document.querySelector('meta[name="description"]').content = settings.description;
  } catch {
    ({ profile, settings, links, facts, skills, projects, further, journey, certificates } = builtIn);
  }
}
