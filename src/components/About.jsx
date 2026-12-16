import React from 'react';

/** @param {{ photo: import('../lib/images').ResponsiveImage }} props — versión WebP generada en index.astro */
export default function About({ photo }) {
  return (
    <section className="py-stack-lg border-t border-border-subtle/50 relative animate-on-scroll" id="sobre-mi">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter items-center">
        <div className="col-span-1 md:col-span-5">
          <h2 className="text-headline-md font-headline-md text-primary mb-6 inline-flex items-center gap-2">
            <span className="material-symbols-outlined">person</span> Sobre Mí
          </h2>
          <div className="glass-panel rounded-xl p-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
            <img src={photo.src} srcSet={photo.srcSet} sizes={photo.sizes} width={photo.width} height={photo.height} loading="lazy" decoding="async" alt="Raúl Vigil Workspace" className="w-full h-auto rounded-lg mb-6 opacity-80 filter grayscale hover:grayscale-0 transition-all duration-500 border border-border-subtle" />
            <p className="text-body-md font-body-md text-on-surface-variant">
              Con 3+ años de experiencia construyendo sistemas de negocio de punta a punta en producción, combino interfaces modernas con backends seguros, trazables y fáciles de operar.
            </p>
          </div>
        </div>
        <div className="col-span-1 md:col-span-7 pl-0 md:pl-8 mt-8 md:mt-0">
          <div className="space-y-6">
            <div className="border-l-2 border-primary/30 pl-6 py-2 relative">
              <div className="absolute w-3 h-3 rounded-full bg-primary -left-[7px] top-4 shadow-[0_0_10px_rgba(0,210,255,0.6)]"></div>
              <h3 className="text-body-lg font-headline-md text-text-primary mb-2">Frontend Engineering</h3>
              <p className="text-body-md font-body-md text-text-secondary">Construcción de SPAs, sitios SSR y PWAs con <strong>React</strong>, <strong>TypeScript</strong>, <strong>Next.js</strong>, <strong>Astro</strong> y <strong>Tailwind CSS</strong>, priorizando rendimiento, diseño responsive y SEO técnico.</p>
            </div>
            <div className="border-l-2 border-secondary/30 pl-6 py-2 relative">
              <div className="absolute w-3 h-3 rounded-full bg-secondary -left-[7px] top-4 shadow-[0_0_10px_rgba(208,188,255,0.6)]"></div>
              <h3 className="text-body-lg font-headline-md text-text-primary mb-2">Backend Architecture</h3>
              <p className="text-body-md font-body-md text-text-secondary">Diseño e implementación de APIs REST con <strong>PHP (CodeIgniter / Laravel)</strong> y <strong>Node.js / NestJS</strong> sobre bases relacionales (<strong>MySQL</strong>, <strong>PostgreSQL</strong>, <strong>SQL Server</strong>), pagos idempotentes, caché y pruebas con <strong>PHPUnit</strong>.</p>
            </div>
            <div className="border-l-2 border-surface-tint/30 pl-6 py-2 relative">
              <div className="absolute w-3 h-3 rounded-full bg-surface-tint -left-[7px] top-4 shadow-[0_0_10px_rgba(71,214,255,0.6)]"></div>
              <h3 className="text-body-lg font-headline-md text-text-primary mb-2">Security, DevOps &amp; CMS</h3>
              <p className="text-body-md font-body-md text-text-secondary">Controles <strong>JWT / OAuth 2.0</strong>, <strong>RBAC</strong>, endurecimiento HTTP (<strong>CSP, HSTS, CORS</strong>), despliegues con <strong>Docker / Dokploy</strong> y portales <strong>WordPress / WooCommerce</strong> optimizados.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
