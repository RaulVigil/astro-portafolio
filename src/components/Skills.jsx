import React from 'react';
import { skills } from '../data';

// Las clases van completas (no armadas con plantillas) para que Tailwind las detecte.
const accents = ['text-secondary', 'text-primary', 'text-surface-tint'];

export default function Skills() {
  return (
    <section className="py-stack-lg border-t border-border-subtle/50 animate-on-scroll" id="tecnologias">
      <h2 className="text-headline-md font-headline-md text-primary mb-10 inline-flex items-center gap-2">
        <span className="material-symbols-outlined">terminal</span> Stack Tecnológico
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {skills.map((group, i) => (
          <div key={group.title} className="glass-panel rounded-xl p-6">
            <h3 className={`text-label-md font-label-md ${accents[i % accents.length]} mb-4 uppercase tracking-wider border-b border-border-subtle pb-2 flex items-center gap-2`}>
              <span className="material-symbols-outlined text-[18px]">{group.icon}</span> {group.title}
            </h3>
            <div className="flex flex-wrap gap-2">
              {group.items.map((item) => (
                <span key={item.name} className="tech-chip px-3 py-1 rounded-full text-label-sm font-label-sm text-text-secondary flex items-center gap-1 cursor-default">
                  <span className="material-symbols-outlined text-[14px]">{item.icon}</span> {item.name}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
