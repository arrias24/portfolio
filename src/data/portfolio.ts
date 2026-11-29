import type { ImageMetadata } from 'astro';
import hedenHero from '../assets/projects/heden-studio/01-hero.png';
import hedenWorks from '../assets/projects/heden-studio/02-works.png';
import hedenStudio from '../assets/projects/heden-studio/03-studio.png';

export type Locale = 'en' | 'es';

export interface TextSegment {
  text: string;
  strong?: boolean;
}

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

export interface NavLinkItem {
  id: string;
  label: string;
  href: string;
}

export const siteConfig = {
  name: 'Andrés Arrias',
  wordmarkFirst: 'ANDRES',
  wordmarkLast: 'ARRIAS',
  url: 'https://andresarrias.me',
  email: 'andresarrias.dev@gmail.com',
  locationShort: 'MARACAIBO, VE (GMT-4)',
  locationFull: 'MARACAIBO, VENEZUELA',
  socials: [
    { label: 'INSTAGRAM', href: 'https://www.instagram.com/andres.arrias/' },
    { label: 'GITHUB', href: 'https://github.com/arrias24' },
    { label: 'LINKEDIN', href: 'https://www.linkedin.com/in/andres-arrias/' },
  ],
} as const;

export const portfolioContent = {
  en: {
    seo: {
      role: 'Computer Engineer & Frontend Developer',
      title: 'Andrés Arrias — Computer Engineer & Frontend Developer',
      description:
        'Computer Engineer & Frontend Developer crafting fast, detail-driven Webflow, React, and Astro web experiences. Independent freelancer & Heden Studio developer.',
      ogLocale: 'en_US',
    },
    skipLink: 'Skip to main content',
    navLinks: [
      { id: 'home', label: 'Home', href: '#home' },
      { id: 'about', label: 'About Me', href: '#about' },
      { id: 'projects', label: 'Projects', href: '#projects' },
      { id: 'services', label: 'Services', href: '#services' },
      { id: 'contact', label: 'Contact', href: '#contact' },
    ] as readonly NavLinkItem[],
    header: {
      homeAria: 'Andrés Arrias — Home',
      primaryNavAria: 'Primary',
      mobileNavAria: 'Mobile navigation',
      themeGroupAria: 'Color theme',
      lightModeAria: 'Switch to light mode',
      lightModeTitle: 'Light mode',
      darkModeAria: 'Switch to dark mode',
      darkModeTitle: 'Dark mode',
      menuToggleAria: 'Toggle navigation menu',
      langSwitchLabel: 'ES',
      langSwitchAria: 'Cambiar idioma a Español',
      langSwitchHref: '/es/',
    },
    hero: {
      subtitle: [
        { text: 'Computer Engineer', strong: true },
        { text: ' & ' },
        { text: 'Frontend Developer', strong: true },
        { text: ' crafting fast, detail\u2011driven ' },
        { text: 'Webflow & React', strong: true },
        { text: ' experiences.' },
      ] as readonly TextSegment[],
      primaryCta: "Let's Talk",
      secondaryCta: 'View Projects',
      availability: 'AVAILABLE FOR FREELANCE',
      scrollLabel: 'Scroll',
      scrollAria: 'Scroll to About section',
    },
    about: {
      dividerLabel: 'ABOUT',
      headingPrefix: 'The Engineer',
      headingStrong: 'Behind the interface',
      statement: [
        { text: "I'm " },
        { text: 'Andrés Arrias', strong: true },
        { text: ', a ' },
        { text: 'Computer Engineer', strong: true },
        { text: ' who found in ' },
        { text: 'frontend development', strong: true },
        { text: ' the place where logic and creativity meet.' },
      ] as readonly TextSegment[],
      mantraAria: 'Personal philosophy',
      mantraTitle: 'Keep moving.',
      mantraText:
        'The world changes, needs grow, and technologies evolve. I learn and adapt right alongside them.',
      col1: [
        { text: 'Although my degree gave me tools from many areas of computing, I chose ' },
        { text: 'frontend', strong: true },
        {
          text: ' because it lets me be creative and, above all, see what I build — work that anyone can experience with no technical barriers in the way.',
        },
      ] as readonly TextSegment[],
      col2: [
        {
          text: "What sets me apart is that I don't let details slip: every pixel, every transition, and every code decision is made with the intention of delivering something polished and efficient. To me, a project isn't just a deliverable — it's a piece of who I am.",
        },
      ] as readonly TextSegment[],
      ledgerAria: 'Profile details',
      labels: {
        availability: 'Availability',
        studio: 'Also part of',
        education: 'Education',
        coreStack: 'Core Stack',
        location: 'Location & Languages',
      },
      data: {
        availability: 'Independent · Open for freelance',
        studio: {
          label: 'Heden Studio — Developer',
          href: 'https://hedenstudio.webflow.io/',
        },
        education: 'B.S. in Computer Engineering',
        coreStack: ['REACT', 'ANGULAR', 'ASTRO', 'WEBFLOW CMS', 'GSAP', 'FIGMA'],
        basedIn: 'Venezuela (GMT-4)',
        languages: 'ES · EN',
      },
    },
    projectsSection: {
      dividerLabel: 'PROJECTS',
      headingPrefix: 'Exclusive selection of',
      headingStrong: 'featured projects',
      capabilitiesAria: 'Project capabilities',
      visitCta: 'Visit Project',
      galleryAriaSuffix: 'preview gallery',
      slideControlsAria: 'Select project preview',
      showSlidePrefix: 'Show slide',
      viewSlidePrefix: 'View',
    },
    projects: [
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
    ] as ProjectItem[],
    servicesSection: {
      dividerLabel: 'SERVICES',
      headingPrefix: 'Tailored set of',
      headingStrong: 'reliable services',
      includedTechAria: 'Included technologies',
      whatsIncluded: "What's included",
      inquiryPrefix: "Hi Andrés, I'm interested in:",
    },
    services: [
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
    ] as ServiceItem[],
    contact: {
      dividerLabel: 'CONTACT',
      headingLine1: 'Contact me',
      headingLine2: 'Good work starts',
      headingLine3: 'with good communication',
      nameLabel: 'YOUR NAME*',
      namePlaceholder: 'Your full name',
      emailLabel: 'YOUR EMAIL*',
      emailPlaceholder: 'you@example.com',
      messageLabel: 'HOW CAN I HELP YOU',
      messagePlaceholder: 'Tell me about your project, timeline, or idea...',
      submitLabel: 'SEND',
      errorValidation: 'Please enter your name and a valid email address.',
      successMailto: 'Opening your email client to send the message.',
    },
    footer: {
      tagline: 'BE BRAVE AND STAY TRUE',
      backUpLabel: 'GO BACK UP',
      navAria: 'Footer navigation',
      socialsAria: 'Social links',
      copyEmail: 'Copy',
      copiedEmail: 'Copied ✓',
      copyEmailAria: 'Copy email address to clipboard',
      rights: 'All rights reserved.',
      reproduction: 'Reproduction without permission is prohibited.',
    },
    notFound: {
      seoTitle: '404 — Page Not Found | Andrés Arrias',
      seoDescription: 'The page you are looking for could not be found.',
      code: '404',
      headingPrefix: 'Page',
      headingStrong: 'not found',
      description:
        "The page you're looking for doesn't exist or has been moved. Let's get you back to the portfolio.",
      cta: 'Back to Home',
    },
  },
  es: {
    seo: {
      role: 'Ingeniero en Computación y Desarrollador Frontend',
      title: 'Andrés Arrias — Ingeniero en Computación y Desarrollador Frontend',
      description:
        'Ingeniero en Computación y Desarrollador Frontend creando experiencias web rápidas y detallistas en Webflow, React y Astro. Freelancer independiente y desarrollador en Heden Studio.',
      ogLocale: 'es_ES',
    },
    skipLink: 'Ir al contenido principal',
    navLinks: [
      { id: 'home', label: 'Inicio', href: '#home' },
      { id: 'about', label: 'Sobre mí', href: '#about' },
      { id: 'projects', label: 'Proyectos', href: '#projects' },
      { id: 'services', label: 'Servicios', href: '#services' },
      { id: 'contact', label: 'Contacto', href: '#contact' },
    ] as readonly NavLinkItem[],
    header: {
      homeAria: 'Andrés Arrias — Inicio',
      primaryNavAria: 'Navegación principal',
      mobileNavAria: 'Navegación móvil',
      themeGroupAria: 'Tema de color',
      lightModeAria: 'Cambiar a modo claro',
      lightModeTitle: 'Modo claro',
      darkModeAria: 'Cambiar a modo oscuro',
      darkModeTitle: 'Modo oscuro',
      menuToggleAria: 'Abrir o cerrar menú de navegación',
      langSwitchLabel: 'EN',
      langSwitchAria: 'Switch language to English',
      langSwitchHref: '/',
    },
    hero: {
      subtitle: [
        { text: 'Ingeniero en Computación', strong: true },
        { text: ' y ' },
        { text: 'Desarrollador Frontend', strong: true },
        { text: ' creando experiencias rápidas y detallistas en ' },
        { text: 'Webflow y React', strong: true },
        { text: '.' },
      ] as readonly TextSegment[],
      primaryCta: 'Hablemos',
      secondaryCta: 'Ver Proyectos',
      availability: 'DISPONIBLE PARA FREELANCE',
      scrollLabel: 'Scroll',
      scrollAria: 'Ir a la sección Sobre mí',
    },
    about: {
      dividerLabel: 'SOBRE MÍ',
      headingPrefix: 'El Ingeniero',
      headingStrong: 'Detrás de la interfaz',
      statement: [
        { text: 'Soy ' },
        { text: 'Andrés Arrias', strong: true },
        { text: ', ' },
        { text: 'Ingeniero en Computación', strong: true },
        { text: ' que encontró en el ' },
        { text: 'desarrollo frontend', strong: true },
        { text: ' el punto donde la lógica y la creatividad se encuentran.' },
      ] as readonly TextSegment[],
      mantraAria: 'Filosofía personal',
      mantraTitle: 'Seguir en movimiento.',
      mantraText:
        'El mundo cambia, las necesidades crecen y la tecnología evoluciona. Aprendo y me adapto al mismo ritmo.',
      col1: [
        {
          text: 'Aunque mi carrera me dio herramientas de distintas áreas de la computación, elegí el ',
        },
        { text: 'frontend', strong: true },
        {
          text: ' porque me permite ser creativo y, sobre todo, ver lo que construyo — trabajo que cualquiera puede experimentar sin barreras técnicas de por medio.',
        },
      ] as readonly TextSegment[],
      col2: [
        {
          text: 'Lo que me diferencia es que no dejo escapar los detalles: cada píxel, cada transición y cada decisión de código busca entregar algo pulido y eficiente. Para mí, un proyecto no es solo un entregable — es una extensión de quién soy.',
        },
      ] as readonly TextSegment[],
      ledgerAria: 'Detalles del perfil',
      labels: {
        availability: 'Disponibilidad',
        studio: 'También parte de',
        education: 'Educación',
        coreStack: 'Stack Principal',
        location: 'Ubicación e Idiomas',
      },
      data: {
        availability: 'Independiente · Disponible para freelance',
        studio: {
          label: 'Heden Studio — Desarrollador',
          href: 'https://hedenstudio.webflow.io/',
        },
        education: 'Ing. en Computación',
        coreStack: ['REACT', 'ANGULAR', 'ASTRO', 'WEBFLOW CMS', 'GSAP', 'FIGMA'],
        basedIn: 'Venezuela (GMT-4)',
        languages: 'ES · EN',
      },
    },
    projectsSection: {
      dividerLabel: 'PROYECTOS',
      headingPrefix: 'Selección exclusiva de',
      headingStrong: 'proyectos destacados',
      capabilitiesAria: 'Capacidades del proyecto',
      visitCta: 'Visitar Proyecto',
      galleryAriaSuffix: 'galería de vistas previas',
      slideControlsAria: 'Seleccionar vista previa del proyecto',
      showSlidePrefix: 'Mostrar vista',
      viewSlidePrefix: 'Ver',
    },
    projects: [
      {
        id: 'heden-studio',
        title: 'HEDEN STUDIO',
        badges: ['WEBFLOW CMS', 'DISEÑO RESPONSIVO', 'ANIMACIONES E INTERACCIONES'],
        description:
          'Como desarrollador en el equipo de Heden Studio, construí y maqueté el sitio web del estudio en Webflow, traduciendo la dirección visual del equipo de diseño en una web funcional y responsiva. Configuré el Webflow CMS con colecciones y páginas dinámicas para cada proyecto, manteniendo el sitio fácil de actualizar y escalar, además de implementar las interacciones y animaciones en todos los breakpoints.',
        url: 'https://hedenstudio.webflow.io/',
        slides: [
          {
            label: '01 / Inicio',
            image: hedenHero,
            alt: 'Portada de Heden Studio con casos de estudio interactivos flotantes',
          },
          {
            label: '02 / Servicios',
            image: hedenWorks,
            alt: 'Sección de servicios de Heden Studio — Diseño Web, Branding e Identidad Visual',
          },
          {
            label: '03 / Modalidades',
            image: hedenStudio,
            alt: 'Modalidades de precios y detalles de servicios de Heden Studio',
          },
        ],
      },
      {
        id: 'trustmark-auto',
        title: 'TRUSTMARK AUTO',
        badges: ['DESARROLLO WEBFLOW', 'DISEÑO RESPONSIVO', 'IMPLEMENTACIÓN UI / UX'],
        description:
          'Actualmente en desarrollo activo — una plataforma web automotriz diseñada para mostrar inventario de vehículos con claridad, velocidad y confianza. Traduciendo el sistema de diseño en Figma a un frontend responsivo orientado a la conversión, con listados estructurados, filtros limpios y microinteracciones refinadas.',
        url: 'https://github.com/arrias24/Trustmark-Auto',
        slides: [
          { label: '01 / Inicio', alt: 'Vista previa de inicio de Trustmark Auto' },
          { label: '02 / Inventario', alt: 'Vista previa de inventario de Trustmark Auto' },
          { label: '03 / Detalle', alt: 'Vista previa de detalle de vehículo en Trustmark Auto' },
        ],
      },
      {
        id: 'cloud-game',
        title: 'CLOUD GAME',
        badges: ['REACT 19', 'TYPESCRIPT', 'STREAMING WEBRTC'],
        description:
          'Plataforma de cloud gaming en navegador donde títulos de Linux corren en servidores contenerizados y se transmiten en vivo por WebRTC con entrada de baja latencia para mando, teclado y ratón. Desarrollé el cliente web con React 19, TypeScript y Vite — con catálogo dinámico, vistas detalladas, cuentas de usuario, presencia de amigos activos y carga de sesión fluida.',
        url: 'https://github.com/marcelopcx/cloud-game',
        slides: [
          {
            label: '01 / Inicio y Destacados',
            alt: 'Vista previa de inicio del cliente web Cloud Game',
          },
          {
            label: '02 / Catálogo',
            alt: 'Vista previa del catálogo de juegos y amigos activos de Cloud Game',
          },
          {
            label: '03 / Detalle de Juego',
            alt: 'Vista previa del modal de detalle de Cloud Game',
          },
        ],
      },
    ] as ProjectItem[],
    servicesSection: {
      dividerLabel: 'SERVICIOS',
      headingPrefix: 'Conjunto a medida de',
      headingStrong: 'servicios confiables',
      includedTechAria: 'Tecnologías incluidas',
      whatsIncluded: 'Qué incluye',
      inquiryPrefix: 'Hola Andrés, me interesa:',
    },
    services: [
      {
        number: '01',
        title: 'Sitios Webflow y Marketing',
        description:
          'De Figma a un sitio Webflow rápido y escalable — construido con precisión de píxel e interacciones fluidas.',
        tags: ['Webflow', 'CMS', 'Interacciones'],
        deliverables: [
          'Implementación Figma a Webflow con precisión de píxel',
          'CMS escalable y colecciones dinámicas',
          'Animaciones e interacciones a medida',
          'Diseño responsivo y SEO técnico',
        ],
        ctaLabel: 'Iniciar un Proyecto',
        ctaHref: '#contact',
      },
      {
        number: '02',
        title: 'Aplicaciones Frontend y Móviles',
        description:
          'Interfaces web y móviles multiplataforma diseñadas para velocidad, claridad y mantenibilidad.',
        tags: ['React', 'TypeScript', 'React Native'],
        deliverables: [
          'Desarrollo frontend a medida (React / TS)',
          'Apps móviles multiplataforma (iOS y Android)',
          'Arquitectura de componentes e integración de APIs',
          'Pruebas en dispositivos y publicación en tiendas',
        ],
        ctaLabel: 'Hablar de una app',
        ctaHref: '#contact',
      },
      {
        number: '03',
        title: 'Rendimiento y Soporte Continuo',
        description:
          'Evolución constante para sitios en producción — manteniendo tu producto rápido, actualizado y listo para escalar.',
        tags: ['Optimización', 'SEO', 'Soporte'],
        deliverables: [
          'Nuevas secciones, landing pages e iteraciones',
          'Optimización de velocidad, accesibilidad y SEO',
          'Gestión de CMS y actualización de contenido',
          'Correcciones prioritarias y revisiones mensuales',
        ],
        ctaLabel: 'Consultar retainers',
        ctaHref: '#contact',
      },
    ] as ServiceItem[],
    contact: {
      dividerLabel: 'CONTACTO',
      headingLine1: 'Contáctame',
      headingLine2: 'El buen trabajo empieza',
      headingLine3: 'con buena comunicación',
      nameLabel: 'TU NOMBRE*',
      namePlaceholder: 'Tu nombre completo',
      emailLabel: 'TU CORREO*',
      emailPlaceholder: 'tu@ejemplo.com',
      messageLabel: '¿CÓMO PUEDO AYUDARTE?',
      messagePlaceholder: 'Cuéntame sobre tu proyecto, plazos o idea...',
      submitLabel: 'ENVIAR',
      errorValidation: 'Por favor ingresa tu nombre y un correo electrónico válido.',
      successMailto: 'Abriendo tu cliente de correo para enviar el mensaje.',
    },
    footer: {
      tagline: 'BE BRAVE AND STAY TRUE',
      backUpLabel: 'VOLVER ARRIBA',
      navAria: 'Navegación del pie de página',
      socialsAria: 'Redes sociales',
      copyEmail: 'Copiar',
      copiedEmail: 'Copiado ✓',
      copyEmailAria: 'Copiar correo electrónico al portapapeles',
      rights: 'Todos los derechos reservados.',
      reproduction: 'Prohibida su reproducción sin autorización.',
    },
    notFound: {
      seoTitle: '404 — Página No Encontrada | Andrés Arrias',
      seoDescription: 'La página que buscas no se pudo encontrar.',
      code: '404',
      headingPrefix: 'Página',
      headingStrong: 'no encontrada',
      description: 'La página que buscas no existe o fue movida. Volvamos al portafolio.',
      cta: 'Volver al Inicio',
    },
  },
} as const;

export function getPortfolioContent(lang: Locale = 'en') {
  return portfolioContent[lang];
}
