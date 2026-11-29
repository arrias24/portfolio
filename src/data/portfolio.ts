import type { ImageMetadata } from 'astro';
import hedenHero from '../assets/projects/heden-studio/01-hero.png';
import hedenWorks from '../assets/projects/heden-studio/02-works.png';
import hedenStudio from '../assets/projects/heden-studio/03-studio.png';

export interface ProjectItem {
  id: string;
  title: string;
  badges: string[];
  description: string;
  url: string;
  slides: {
    label: string;
    image?: ImageMetadata | string;
    alt: string;
  }[];
}

export interface ServiceItem {
  number: string;
  title: string;
  description: string;
  tags: string[];
  deliverables: string[];
  ctaLabel: string;
  ctaHref: string;
}

export const siteConfig = {
  name: 'Andrés Arrias',
  wordmarkFirst: 'ANDRES',
  wordmarkLast: 'ARRIAS',
  role: 'Computer Engineer & Frontend Developer',
  title: 'Andrés Arrias — Computer Engineer & Frontend Developer',
  description:
    'Computer Engineer & Frontend Developer crafting fast, detail-driven Webflow, React, and Astro web experiences. Independent freelancer & Heden Studio developer.',
  url: 'https://andresarrias.me',
  email: 'andresarrias.dev@gmail.com',
  locationShort: 'MARACAIBO, VE (GMT-4)',
  locationFull: 'MARACAIBO, VENEZUELA',
  availability: 'AVAILABLE FOR FREELANCE',
  socials: [
    { label: 'INSTAGRAM', href: 'https://www.instagram.com/andres.arrias/' },
    { label: 'GITHUB', href: 'https://github.com/arrias24' },
    { label: 'LINKEDIN', href: 'https://www.linkedin.com/in/andres-arrias/' },
  ],
} as const;

export const navLinks = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'about', label: 'About Me', href: '#about' },
  { id: 'projects', label: 'Projects', href: '#projects' },
  { id: 'services', label: 'Services', href: '#services' },
  { id: 'contact', label: 'Contact', href: '#contact' },
] as const;

export const projects: ProjectItem[] = [
  {
    id: 'heden-studio',
    title: 'HEDEN STUDIO',
    badges: ['WEBFLOW CMS', 'RESPONSIVE DESIGN', 'ANIMATIONS & INTERACTIONS'],
    description:
      "As the developer on the Heden Studio team, I built and laid out the studio's website in Webflow, translating the design team's visual direction into a functional, responsive site. I set up the Webflow CMS by creating the collections and dynamic pages that pull in each project's data, keeping the site easy to update and scale. I also implemented the responsive behavior across breakpoints and built the site's interactions and animations to deliver a smooth, intentional browsing experience.",
    url: 'https://hedenstudio.webflow.io/',
    slides: [
      {
        label: '01 / Homepage',
        image: hedenHero,
        alt: 'Heden Studio homepage hero with interactive floating case studies',
      },
      {
        label: '02 / Services',
        image: hedenWorks,
        alt: 'Heden Studio services showcase — Web & Digital Design, Branding, Visual Identity',
      },
      {
        label: '03 / Modalities',
        image: hedenStudio,
        alt: 'Heden Studio pricing modalities and service details layout',
      },
    ],
  },
  {
    id: 'trustmark-auto',
    title: 'TRUSTMARK AUTO',
    badges: ['WEBFLOW DEVELOPMENT', 'RESPONSIVE DESIGN', 'UI / UX IMPLEMENTATION'],
    description:
      'Currently in active development — an automotive web platform designed to present vehicle inventory with clarity, speed, and trust. Translating the Figma design system into a responsive, conversion-focused frontend with structured listing views, clean filtering flows, and refined micro-interactions tailored for modern car buyers.',
    url: 'https://github.com/arrias24/Trustmark-Auto',
    slides: [
      { label: '01 / Homepage', alt: 'Trustmark Auto homepage preview' },
      { label: '02 / Inventory', alt: 'Trustmark Auto vehicle inventory preview' },
      { label: '03 / Vehicle Detail', alt: 'Trustmark Auto vehicle detail preview' },
    ],
  },
  {
    id: 'cloud-game',
    title: 'CLOUD GAME',
    badges: ['REACT 19', 'TYPESCRIPT', 'WEBRTC STREAMING'],
    description:
      'A browser-based cloud gaming platform where Linux titles run inside containerized server stations and stream live to the browser over WebRTC with low-latency gamepad, keyboard, and mouse input. Built the player web client with React 19, TypeScript, and Vite — featuring a dynamic game catalog, rich game detail views, player accounts, active friends presence, and a seamless session-loading experience.',
    url: 'https://github.com/marcelopcx/cloud-game',
    slides: [
      {
        label: '01 / Home & Featured',
        alt: 'Cloud Game web client home screen preview',
      },
      {
        label: '02 / Game Catalog',
        alt: 'Cloud Game catalog grid and active friends preview',
      },
      {
        label: '03 / Game Detail',
        alt: 'Cloud Game detail modal preview',
      },
    ],
  },
];

export const services: ServiceItem[] = [
  {
    number: '01',
    title: 'Webflow & Marketing Websites',
    description:
      'From Figma to a fast, scalable Webflow site — built with pixel precision and smooth interactions.',
    tags: ['Webflow', 'CMS', 'Interactions'],
    deliverables: [
      'Figma-to-Webflow pixel-perfect build',
      'Scalable CMS & dynamic collections',
      'Custom animations & micro-interactions',
      'Responsive layout & technical SEO',
    ],
    ctaLabel: 'Start a Project',
    ctaHref: '#contact',
  },
  {
    number: '02',
    title: 'Frontend & Mobile Applications',
    description:
      'Custom web and cross-platform mobile interfaces engineered for speed, clarity, and maintainability.',
    tags: ['React', 'TypeScript', 'React Native'],
    deliverables: [
      'Custom frontend development (React / TS)',
      'Cross-platform mobile apps (iOS & Android)',
      'Component architecture & API integration',
      'Device testing & store deployment',
    ],
    ctaLabel: 'Discuss an app',
    ctaHref: '#contact',
  },
  {
    number: '03',
    title: 'Performance & Ongoing Partnership',
    description:
      'Continuous evolution for live sites — keeping your product fast, updated, and ready to scale.',
    tags: ['Optimization', 'SEO', 'Support'],
    deliverables: [
      'New sections, landing pages & iterations',
      'Speed, accessibility & SEO optimization',
      'CMS management & content updates',
      'Priority fixes & monthly health checks',
    ],
    ctaLabel: 'Ask about retainers',
    ctaHref: '#contact',
  },
];

export const aboutData = {
  availability: 'Independent · Open for freelance',
  studio: {
    label: 'Heden Studio — Developer',
    href: 'https://hedenstudio.webflow.io/',
  },
  education: 'B.S. in Computer Engineering',
  coreStack: ['REACT', 'ANGULAR', 'ASTRO', 'WEBFLOW CMS', 'GSAP', 'FIGMA'],
  basedIn: 'Venezuela (GMT-4)',
  languages: 'ES · EN',
} as const;
