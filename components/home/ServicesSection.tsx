import { useState } from 'react';
import { HERO, SERVICES } from '@/constants';
import { FlaticonIcon, iconClassMap } from './ui';
import { useInView } from './hooks';

export default function ServicesSection() {
  const { ref, inView } = useInView();
  const [expandedService, setExpandedService] = useState<string | null>(null);

  return (
    <section id="services" data-scene="services" className="py-20 sm:py-28">
      <div ref={ref} className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className={`max-w-2xl mb-16 transition-[opacity,transform] duration-700 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
          <p className="text-sm font-semibold text-stone-500 uppercase tracking-wider mb-3">Services</p>
          <h2 className="text-3xl sm:text-4xl font-serif font-semibold text-stone-900 tracking-tight mb-4">
            What I Build For You
          </h2>
          <p className="text-lg text-stone-600 leading-relaxed">
            Each engagement is scoped around your business outcomes, not a tech stack wishlist.
          </p>
        </div>

        {/* Services grid */}
        <div className="grid lg:grid-cols-2 gap-6">
          {SERVICES.map((service, index) => {
            const iconClass = iconClassMap[service.icon] || 'fi-rr-tools';
            const isExpanded = expandedService === service.id;

            return (
              <div
                key={service.id}
                className={`bg-white/85 rounded-2xl border border-stone-200/80 hover:border-stone-300/80 transition-[opacity,transform,border-color] duration-500 overflow-hidden ${
                  isExpanded ? 'shadow-md border-stone-300/80' : 'hover:shadow-sm'
                } ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}
                style={{ transitionDelay: inView ? `${index * 100 + 200}ms` : '0ms' }}
              >
                <div className="p-6 sm:p-8">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-12 h-12 bg-stone-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <FlaticonIcon name={iconClass} size={22} className="text-stone-700" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-xl font-semibold text-stone-900 mb-1">{service.title}</h3>
                      <p className="text-stone-600 font-semibold text-sm">{service.outcome}</p>
                    </div>
                  </div>

                  <p className="text-stone-600 leading-relaxed mb-4">{service.description}</p>

                  <div className="bg-stone-50 rounded-lg px-4 py-3 mb-4">
                    <p className="text-sm text-stone-600">
                      <span className="font-semibold text-stone-700">Who it's for: </span>
                      {service.forWhom}
                    </p>
                  </div>

                  <button
                    onClick={() => setExpandedService(isExpanded ? null : service.id)}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-700 hover:text-stone-900 transition-colors"
                  >
                    {isExpanded ? 'Hide' : 'See'} deliverables
                    <FlaticonIcon name="fi-rr-angle-right" size={14} className={`transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                  </button>

                  {/* Expandable deliverables */}
                  <div className={`overflow-hidden transition-[max-height,opacity,margin] duration-300 ${isExpanded ? 'max-h-96 opacity-100 mt-4' : 'max-h-0 opacity-0'}`}>
                    <ul className="space-y-2">
                      {service.deliverables.map((d, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <FlaticonIcon name="fi-rr-badge-check" size={16} className="text-emerald-600 mt-0.5 flex-shrink-0" />
                          <span className="text-sm text-stone-600">{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div className={`mt-12 text-center transition-[opacity,transform] duration-700 delay-700 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
          <p className="text-stone-600 mb-4">Not sure which service fits? Let's figure it out together.</p>
          <a
            href={HERO.ctaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-stone-900 hover:bg-stone-800 text-white font-semibold px-6 py-3 rounded-full transition-colors text-sm"
          >
            <FlaticonIcon name="fi-rr-calendar" size={16} />
            Book a Free Discovery Call
          </a>
        </div>
      </div>
    </section>
  );
}
