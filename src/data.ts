import jaxWebsite from './assets/projects/jax-website.png';
import kanbanDev from './assets/projects/kanban-dev.png';
import esOferta from './assets/projects/es-oferta-de-verdad.png';
import colitasDeAmor from './assets/projects/colitas-de-amor.png';

export const siteConfig = {
  title: "Raúl Vigil | Desarrollador Web Full Stack",
  description: "Raúl Vigil — Ingeniero en Sistemas y Desarrollador Web Full Stack en El Salvador. Especialista en React, TypeScript, Next.js, Astro, PHP (CodeIgniter/Laravel) y WordPress. Remoto (LatAm).",
  keywords: "desarrollador web, full stack, react, typescript, next.js, astro, php, codeigniter, laravel, node.js, wordpress, docker, nginx, el salvador, remoto latam, portafolio",
  email: "rauleduardovigil@gmail.com",
  phone: "+503 75965375",
  twitter: "@raulvigil",
  socials: {
    github: "https://github.com/RaulVigil",
    linkedin: "https://www.linkedin.com/in/raulvigil/",
  }
};

export const blogConfig = {
  name: "Prompt & Patch",
  title: "Prompt & Patch | Blog técnico de Raúl Vigil",
  description: "Problemas reales de desarrollo web resueltos con código: Astro, React, Node.js, APIs y automatización. Sin relleno.",
  author: {
    name: "Raúl Vigil",
    url: "https://raulo.dev",
    bio: "Ingeniero en Sistemas y desarrollador Full Stack en El Salvador. Escribe sobre problemas que resuelve en producción: React, Astro, Node.js, PHP y automatización.",
  },
  // Google AdSense: completar cuando la cuenta esté aprobada.
  // Con `client` vacío no se carga ningún script ni se renderizan bloques de anuncios.
  adsense: {
    client: "ca-pub-6956020938693205",
    slots: {
      postEnd: "",
      listing: "",
    },
  },
};

export const navItems = [
  { label: "Inicio", href: "#inicio" },
  { label: "Sobre Mí", href: "#sobre-mi" },
  { label: "Tecnologías", href: "#tecnologias" },
  { label: "Proyectos", href: "#proyectos" },
  { label: "Experiencia", href: "#experiencia" },
  { label: "Servicios", href: "#servicios" },
  { label: "Contacto", href: "#contacto" },
  { label: "Blog", href: "/blog/" },
];

// Stack Tecnológico: cada grupo es una tarjeta (Skills.jsx). Solo tecnologías respaldadas
// por un proyecto o por la experiencia. `icon` es un nombre de Material Symbols.
export const skills = [
  {
    title: "Frontend",
    icon: "web",
    items: [
      { name: "React", icon: "javascript" },
      { name: "TypeScript", icon: "code" },
      { name: "Next.js", icon: "bolt" },
      { name: "Astro", icon: "rocket_launch" },
      { name: "Tailwind CSS", icon: "css" },
      { name: "MUI / Vite", icon: "widgets" },
    ],
  },
  {
    title: "Backend & APIs",
    icon: "dns",
    items: [
      { name: "PHP", icon: "php" },
      { name: "CodeIgniter (3/4)", icon: "local_fire_department" },
      { name: "Laravel", icon: "deployed_code" },
      { name: "Node.js / NestJS", icon: "terminal" },
      { name: "APIs REST", icon: "api" },
      { name: "JWT / OAuth 2.0", icon: "security" },
      { name: "PHPUnit", icon: "verified" },
    ],
  },
  {
    title: "Bases de datos",
    icon: "database",
    items: [
      { name: "MySQL", icon: "database" },
      { name: "SQL Server", icon: "table_chart" },
      { name: "PostgreSQL", icon: "storage" },
      { name: "Supabase", icon: "cloud_done" },
      { name: "Prisma ORM", icon: "schema" },
      { name: "TypeORM", icon: "hub" },
    ],
  },
  {
    title: "DevOps & Cloud",
    icon: "cloud",
    items: [
      { name: "Docker", icon: "inventory_2" },
      { name: "Dokploy (VPS)", icon: "dns" },
      { name: "Nginx", icon: "settings_ethernet" },
      { name: "Cloudflare (DNS, R2)", icon: "cloud" },
      { name: "GitHub Actions", icon: "play_circle" },
      { name: "Git / GitHub", icon: "commit" },
    ],
  },
  {
    title: "Seguridad & IA",
    icon: "shield",
    items: [
      { name: "CSP / HSTS / CORS", icon: "lock" },
      { name: "RBAC / Auditoría SQL", icon: "admin_panel_settings" },
      { name: "Python", icon: "code_blocks" },
      { name: "Gemini API", icon: "smart_toy" },
      { name: "Resend", icon: "mail" },
      { name: "Respaldos R2", icon: "backup" },
    ],
  },
  {
    title: "CMS & E-commerce",
    icon: "shopping_bag",
    items: [
      { name: "WordPress", icon: "web" },
      { name: "ACF PRO", icon: "tune" },
      { name: "WooCommerce", icon: "shopping_cart" },
      { name: "Divi / Elementor", icon: "dashboard_customize" },
      { name: "Shopify", icon: "storefront" },
      { name: "Yoast SEO", icon: "trending_up" },
    ],
  },
];

export type ProjectAccent = 'surface-tint' | 'primary' | 'secondary';
export type ProjectImageKey = 'colitas' | 'jax' | 'kanban' | 'oferta';

export interface ProjectItem {
  id: string;
  title: string;
  shortDescription: string;
  description: string;
  tech: string[];
  accent: ProjectAccent;
  imageKey?: ProjectImageKey;
  image: string;
  imageClass?: string;
  link: string;
  linkLabel?: string;
  github: string;
  privateNote?: string;
}

export const projects: ProjectItem[] = [
  {
    id: "colitas-de-amor",
    title: "Colitas de Amor – Refugio de perros",
    shortDescription: "Sitio público y panel autónomo para refugio de ~50 perros: adopciones, apadrinamientos, donaciones, Resend y respaldos en Cloudflare R2.",
    description: "Sitio del refugio Fundación Santiagueña Colitas de Amor (~50 perros) para adopciones, apadrinamientos, donaciones y voluntariado. Arquitectura Astro SSR con islas de React y panel administrativo autónomo, API REST en CodeIgniter/MySQL con JWT en cookie HttpOnly revocable por token_version, Resend y respaldos automatizados en Cloudflare R2 sobre Docker y Dokploy.",
    tech: ["Astro SSR", "React", "CodeIgniter", "MySQL", "Docker", "Cloudflare R2"],
    accent: "surface-tint",
    imageKey: "colitas",
    image: colitasDeAmor.src,
    link: "https://colitasdeamor.raulo.dev/",
    linkLabel: "Visitar Web",
    github: "",
    privateNote: "Repo privado",
  },
  {
    id: "finance-app",
    title: "FinanceApp",
    shortDescription: "App mobile-first de finanzas personales con transacciones SQL atómicas, deudas, tarjetas, JWT/Google OAuth y dashboard en Nivo.",
    description: "Aplicación mobile-first de finanzas personales para gestionar transacciones, deudas, gastos fijos y tarjetas. API en CodeIgniter/MySQL con transacciones SQL atómicas para consistencia de saldos, autenticación JWT y Google OAuth, y frontend en React, Vite, MUI, Zustand y Nivo dockerizado.",
    tech: ["React", "Vite", "MUI", "CodeIgniter", "MySQL", "Docker"],
    accent: "primary",
    image: "https://res.cloudinary.com/djyulfuk6/image/upload/f_auto,q_auto/fl_preserve_transparency/v1772746522/vistaalvalle/Gemini_Generated_Image_qvqb16qvqb16qvqb_1_1_khygwg.jpg?_s=public-apps",
    link: "https://financeapp.raulo.dev/",
    linkLabel: "Ver Demo",
    github: "https://github.com/RaulVigil/finance-app",
  },
  {
    id: "veterinaria-mi-mejor-amigo",
    title: "Veterinaria Mi Mejor Amigo",
    shortDescription: "Plataforma clínica en producción (operación continua 2.5 años): expedientes, mascotas, citas/cirugías, consultas con adjuntos y vacunas.",
    description: "Sistema integral de gestión clínica veterinaria en producción (operación continua 2.5 años) con SPA en React, Vite, Tailwind CSS, MUI, Nivo y Google OAuth conectada a API REST en CodeIgniter, MySQL y JWT para expedientes, citas/cirugías, consultas con adjuntos, tratamientos y gráficas.",
    tech: ["React", "Vite", "Tailwind CSS", "MUI", "CodeIgniter", "MySQL", "JWT"],
    accent: "secondary",
    image: "https://res.cloudinary.com/djyulfuk6/image/upload/f_auto,q_auto/fl_preserve_transparency/v1772746176/vistaalvalle/sitio-veterinaria_raxygp.jpg?_s=public-apps",
    imageClass: "filter grayscale group-hover:grayscale-0",
    link: "",
    github: "",
    privateNote: "Sistema en producción · Repo privado",
  },
  {
    id: "residencial-vista-al-valle",
    title: "Residencial Vista al Valle",
    shortDescription: "Plataforma inmobiliaria en producción con inventario administrable de casas y lotes, mapa interactivo y cotizaciones automatizadas.",
    description: "Sitio web inmobiliario desarrollado y mantenido en WordPress, Divi y ACF PRO con inventario administrable de casas y lotes, mapa interactivo de disponibilidad, paneles administrativos a medida, cotizaciones automatizadas y gestión continua de dominio, hosting y SSL.",
    tech: ["WordPress", "Divi", "ACF PRO", "SEO"],
    accent: "surface-tint",
    imageKey: "jax",
    image: jaxWebsite.src,
    link: "https://residencialvistaalvalle.com/",
    linkLabel: "Visitar Web",
    github: "",
  },
  {
    id: "kanvan-dev",
    title: "Kanvan Dev",
    shortDescription: "Gestor colaborativo tipo Trello con tableros Kanban drag & drop (actualizaciones optimistas), vista Gantt semanal y Server Actions.",
    description: "Gestor colaborativo con tableros Kanban drag & drop con actualizaciones optimistas sincronizadas vía Server Actions, vista Gantt semanal, autenticación Supabase SSR, Prisma ORM sobre PostgreSQL y control de cuotas (Free/Premium).",
    tech: ["Next.js", "TypeScript", "Supabase", "Prisma", "PostgreSQL", "Tailwind CSS"],
    accent: "primary",
    imageKey: "kanban",
    image: kanbanDev.src,
    link: "https://kanvan-dev.vercel.app/",
    linkLabel: "Ver Demo",
    github: "https://github.com/RaulVigil/kanvan-dev",
  },
  {
    id: "es-oferta-de-verdad",
    title: "¿Es oferta de verdad?",
    shortDescription: "PWA offline-first que monitorea precios públicos en 16 tiendas salvadoreñas (2 actualizaciones diarias con Sigstore) + asesor IA con Gemini.",
    description: "PWA offline-first que monitorea precios públicos en 16 tiendas salvadoreñas mediante 2 actualizaciones diarias en Python vía GitHub Actions (firmadas con Sigstore) e incluye asesor de compras con Gemini API en función serverless de Vercel mediante function calling y cuota HMAC-SHA256/BYOK.",
    tech: ["Python", "PWA", "GitHub Actions", "Vercel Serverless", "Gemini API"],
    accent: "secondary",
    imageKey: "oferta",
    image: esOferta.src,
    imageClass: "object-top",
    link: "https://es-oferta-de-verdad.vercel.app/",
    linkLabel: "Ver Demo",
    github: "",
    privateNote: "Repo privado",
  }
];

export const experience = [
  {
    company: "Web Informática S.A. de C.V.",
    role: "Desarrollador Web Full Stack",
    period: "Enero 2023 – Actual",
    description: "Diseño y desarrollo de plataformas transaccionales (congresos, sorteos y tickets) en React y PHP/CodeIgniter (4 roles, pagos idempotentes, 107 pruebas PHPUnit, caché versionado SHA-256, exportaciones asíncronas, caché HTTP ETag/immutable y compresión Gzip en Nginx). Seguridad aplicativa (JWT/OAuth 2.0, RBAC, reCAPTCHA v2, rate limiting detrás de Cloudflare, triggers SQL), motor IA con Gemini API, portales WordPress/Shopify (42+ artículos SEO) y remediación de 11+ hallazgos de auditoría externa de ciberseguridad (IDOR, CSP activo, HSTS, CORS y mu-plugins)."
  },
  {
    company: "Fundación Santiagueña Colitas de Amor",
    role: "Desarrollador Full Stack (Voluntario)",
    period: "Noviembre 2026 – Actual",
    description: "Diseño, desarrollo y despliegue del sitio público y panel administrativo autónomo del refugio (~50 perros). Arquitectura híbrida con Astro SSR + islas de React, API en CodeIgniter/MySQL en dominio único, JWT en cookies HttpOnly revocables por token_version, Resend y respaldos automatizados en Cloudflare R2 sobre Docker y Dokploy."
  },
  {
    company: "Veterinaria Mi Mejor Amigo",
    role: "Desarrollador Full Stack Freelance",
    period: "Marzo 2024 – Octubre 2026",
    description: "Levantamiento, desarrollo y evolución en producción de plataforma clínica (operación continua 2.5 años) para mascotas, propietarios, citas/cirugías, consultas con adjuntos, tratamientos y vacunas, con SPA en React, Vite, Tailwind CSS, MUI, Nivo y Google OAuth conectada a API en CodeIgniter, MySQL y JWT."
  },
  {
    company: "Residencial Vista al Valle",
    role: "Desarrollador Web Freelance",
    period: "Octubre 2023 · Mantenimiento continuo",
    description: "Desarrollo y mantenimiento continuo del sitio inmobiliario (residencialvistaalvalle.com) en WordPress, Divi y ACF PRO con inventario administrable de casas y lotes, mapa interactivo de disponibilidad, cotizaciones automatizadas y gestión de dominio, hosting y SSL."
  }
];

export const about = {
  title: "Sobre mí",
  paragraphs: [
    "Soy Ingeniero en Sistemas Informáticos y Desarrollador Full Stack con 3+ años de experiencia construyendo aplicaciones web en producción de punta a punta: interfaces SPA en React/TypeScript, APIs REST en PHP (CodeIgniter/Laravel) y Node.js, bases de datos relacionales, seguridad aplicativa, rendimiento, pruebas automatizadas y despliegue con Docker.",
    "Trabajo el ciclo completo del producto: levantamiento técnico, arquitectura de API y base de datos, frontend moderno (React, Next.js, Astro), endurecimiento HTTP (CSP, HSTS, RBAC), portales WordPress/WooCommerce optimizados para SEO y documentación técnica para operación continua."
  ],
  traits: ["Sistemas en producción", "Seguridad aplicativa", "Código verificable", "Documentación técnica"],
  quote: "Software operable, seguro y documentado en producción."
};
