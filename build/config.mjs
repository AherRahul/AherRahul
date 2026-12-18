/**
 * Settings that are not in the portfolio data.
 *
 * Everything personal (name, roles, bio, jobs, projects, articles, socials)
 * comes from data/profile.json and data/content.json, which `npm run sync`
 * copies from the portfolio. This file only holds what the card needs on top:
 * where things are, how the photo is cropped, and how his stack is grouped.
 */

// Where `npm run sync` reads from: the portfolio repo, next to this one.
export const PORTFOLIO_DIR = '../portfolio-v2';

// The live portfolio (portfolio-v2 lib/siteConfig.js SITE_URL). Used for README links.
export const SITE_URL = 'https://rahulaher.vercel.app';

// Raw image base for the README. Linking raw.githubusercontent.com directly
// skips the github.com/.../raw/... redirect a relative path goes through.
export const RAW_BASE = 'https://raw.githubusercontent.com/AherRahul/AherRahul/main/';

// The card photo. The original stays out of git (art/source/ is ignored);
// `npm run sync` crops, grades and tints it into art/portrait.webp.
export const PORTRAIT = {
  file: 'art/source/portrait-office.jpg', // 2048 x 3076
  crop: { left: 160, top: 570, width: 1730, height: 2238 }, // the 340 x 440 frame's shape
  // Where the face sits in the frame (frame px): the face-ID box locks onto it,
  // and the vignette is centred on it.
  face: { x: 104, y: 50, w: 100, h: 136 },
};

// Words in the bio set in indigo (About panel). A phrase the bio no longer
// contains is simply not marked.
export const BIO_MARKS = ['7+ years', 'LLM features', 'AlgoInsight', 'CDAC students'];

// The stack, grouped. Every name must appear in the portfolio data (jobs'
// tech, the hero's core stack, AlgoInsight's stack, skills): the build warns
// about any that doesn't, so nothing here is claimed that the portfolio doesn't.
export const STACK = [
  { group: 'Languages', items: ['TypeScript', 'JavaScript', 'Java'] },
  { group: 'Frontend', items: ['React', 'Vue.js', 'Next.js', 'Angular', 'Three.js', 'Tailwind CSS'] },
  { group: 'Backend', items: ['Node.js', 'Express', 'Spring Boot', 'Hibernate', 'REST APIs'] },
  { group: 'Data', items: ['MongoDB', 'Redis'] },
  { group: 'Architecture', items: ['Microservices', 'System Design', 'AWS'] },
  { group: 'AI', items: ['LLM integration', 'Claude API', 'ElevenLabs voice'] },
];

// The two rows of logo pills under the stack: [name, simple-icons name].
// Aws is a badge drawn in build/lib/icons.mjs; Java uses the OpenJDK mark
// (simple-icons no longer ships Oracle's).
export const STREAM = [
  [['React', 'React'], ['Vue.js', 'Vuedotjs'], ['Next.js', 'Nextdotjs'], ['Angular', 'Angular'], ['TypeScript', 'Typescript'], ['JavaScript', 'Javascript'], ['Three.js', 'Threedotjs'], ['Tailwind CSS', 'Tailwindcss'], ['Vite', 'Vite']],
  [['Node.js', 'Nodedotjs'], ['Express', 'Express'], ['Java', 'Openjdk'], ['Spring Boot', 'Springboot'], ['Hibernate', 'Hibernate'], ['MongoDB', 'Mongodb'], ['Redis', 'Redis'], ['AWS', 'Aws'], ['Claude API', 'Claude'], ['ElevenLabs', 'Elevenlabs']],
];

// Social links: socials[].label / presence platform -> logo, and the word on its pill.
export const SOCIAL = {
  GitHub: { icon: 'Github', verb: 'Follow' },
  LinkedIn: { icon: 'Linkedin', verb: 'Connect' },
  Medium: { icon: 'Medium', verb: 'Read' },
  Instagram: { icon: 'Instagram', verb: 'Follow' },
  YouTube: { icon: 'Youtube', verb: 'Subscribe' },
};
