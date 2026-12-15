import React from 'react';
import { projects } from '../data';

const accentStyles = {
  'surface-tint': {
    tag: 'text-surface-tint bg-surface-tint/10',
    link: 'text-surface-tint hover:text-primary',
  },
  primary: {
    tag: 'text-primary bg-primary/10',
    link: 'text-primary hover:text-surface-tint',
  },
  secondary: {
    tag: 'text-secondary bg-secondary/10',
    link: 'text-secondary hover:text-tertiary',
  },
};

/** @param {{ images: Record<'colitas' | 'jax' | 'kanban' | 'oferta', import('../lib/images').ResponsiveImage> }} props — WebP generados en index.astro */
export default function Projects({ images }) {
  return (
    <section className="py-stack-lg border-t border-border-subtle/50 animate-on-scroll" id="proyectos">
      <h2 className="text-headline-md font-headline-md text-primary mb-10 inline-flex items-center gap-2">
        <span className="material-symbols-outlined">folder_open</span> Proyectos Destacados
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {projects.map((project) => {
          const localImage = project.imageKey ? images[project.imageKey] : null;
          const styles = accentStyles[project.accent] || accentStyles['surface-tint'];
          const imgClass = `w-full h-full object-cover opacity-60 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500 ${project.imageClass ?? ''}`;

          return (
            <div key={project.id} className="glass-panel rounded-xl overflow-hidden group flex flex-col">
              <div className="h-48 bg-surface-container-high relative overflow-hidden">
                {localImage ? (
                  <img
                    src={localImage.src}
                    srcSet={localImage.srcSet}
                    sizes={localImage.sizes}
                    width={localImage.width}
                    height={localImage.height}
                    alt={project.title}
                    loading="lazy"
                    decoding="async"
                    className={imgClass}
                  />
                ) : (
                  <img
                    src={project.image}
                    alt={project.title}
                    loading="lazy"
                    decoding="async"
                    className={imgClass}
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#161b22] to-transparent"></div>
              </div>

              <div className="p-6 flex-1 flex flex-col">
                <h3 className="text-body-lg font-headline-md text-text-primary mb-2">{project.title}</h3>
                <p className="text-body-md font-body-md text-text-secondary mb-4 line-clamp-3">
                  {project.shortDescription}
                </p>

                <div className="flex flex-wrap gap-2 mb-6 mt-auto">
                  {project.tech.map((tag) => (
                    <span key={tag} className={`text-label-sm font-label-sm px-2 py-1 rounded ${styles.tag}`}>
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  {project.link && (
                    <a
                      href={project.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center text-label-md font-label-md transition-colors group-hover:translate-x-1 duration-300 ${styles.link}`}
                    >
                      {project.linkLabel || 'Ver Demo'}{' '}
                      <span className="material-symbols-outlined ml-1 text-[18px]">arrow_forward</span>
                    </a>
                  )}

                  {project.github && (
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center text-label-md font-label-md text-secondary hover:text-tertiary transition-colors group-hover:translate-x-1 duration-300"
                    >
                      Ver Código <span className="material-symbols-outlined ml-1 text-[18px]">code</span>
                    </a>
                  )}

                  {project.privateNote && (
                    <span className="inline-flex items-center text-label-sm font-label-sm text-text-secondary/80">
                      <span className="material-symbols-outlined mr-1 text-[15px]">lock</span>
                      {project.privateNote}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
