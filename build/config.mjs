/**
 * Settings that are not in the portfolio data.
 *
 * Everything personal (name, roles, bio, jobs, projects, articles, socials)
 * comes from data/profile.json and data/content.json, which `npm run sync`
 * copies from the portfolio. This file only holds what the HUD needs on top:
 * short lines that fit a narrow column, and which logos sit on which orbit.
 */

// Where `npm run sync` reads from: the portfolio repo, next to this one.
export const PORTFOLIO_DIR = '../portfolio-v2';

// The live portfolio (portfolio-v2 lib/siteConfig.js SITE_URL). Used for README links.
export const SITE_URL = 'https://rahulaher.vercel.app';

// Part of the portfolio hero photo (public/assets/hero.png, 2752 x 1536) that
// holds the person. Its shape matches the HUD frame (340 x 440).
export const PORTRAIT_CROP = { left: 1290, top: 0, width: 1186, height: 1536 };

// One line per job for the career timeline, keyed by experience[].companyShort.
// The portfolio's own `desc` is a paragraph, too long for a 200px column.
export const HIGHLIGHTS = {
  BTS: 'Built Microsoft Advisor Workstation features used by ~180k advisors',
  MORNINGSTAR: 'Java microservices, and Quartz jobs that cut manual work by 90%',
  EPAM: 'Sole full-stack engineer on enterprise apps, plus code review and hiring',
  'ZEMA GLOBAL': 'Leading the Vue to React migration of the whole product suite',
};

// The skills orbit: three rings around the "AI" core, inner to outer.
// Names are simple-icons export names without the "si" prefix; Aws and
// Linkedin are drawn by build/lib/icons.mjs (simple-icons no longer ships them).
export const ORBIT = [
  { label: 'UI', color: '#22e4ff', icons: ['React', 'Vuedotjs', 'Nextdotjs', 'Angular', 'Typescript', 'Javascript'] },
  { label: 'SERVER', color: '#9b6bff', icons: ['Nodedotjs', 'Springboot', 'Openjdk', 'Hibernate', 'Socketdotio'] },
  { label: 'CLOUD + AI', color: '#ff3d8b', icons: ['Aws', 'Mongodb', 'Googlegemini', 'Threedotjs', 'Greensock', 'Stripe'] },
];

// Footer social pills: socials[].label -> icon.
export const SOCIAL_ICONS = {
  GitHub: 'Github',
  LinkedIn: 'Linkedin',
  Medium: 'Medium',
  Instagram: 'Instagram',
  YouTube: 'Youtube',
};
