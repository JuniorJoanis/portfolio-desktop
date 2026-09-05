import { HERO, SOLUTION } from '@/constants';
import { FlaticonIcon } from './ui';
import { useInView } from './hooks';

export default function SolutionSection() {
  const { ref, inView } = useInView();

  return (
    <section data-scene="solution" className="py-20 sm:py-28">
      <div ref={ref} className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className={`max-w-2xl mb-16 transition-[opacity,transform] duration-700 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
          <p className="text-sm font-semibold text-stone-500 uppercase tracking-wider mb-3">The Solution</p>
          <h2 className="text-3xl sm:text-4xl font-serif font-semibold text-stone-900 tracking-tight mb-4">
            {SOLUTION.title}
          </h2>
          <p className="text-lg text-stone-600 leading-relaxed">
            {SOLUTION.subtitle}
          </p>
        </div>

        {/* Solution points */}
        <div className="grid lg:grid-cols-3 gap-8">
          {SOLUTION.points.map((point, index) => (
            <div
              key={point.title}
              className={`relative transition-[opacity,transform] duration-700 ${
                inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
              }`}
              style={{ transitionDelay: inView ? `${index * 150 + 200}ms` : '0ms' }}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 bg-stone-900 text-white rounded-lg flex items-center justify-center text-sm font-semibold">
                  {index + 1}
                </div>
                <h3 className="text-xl font-semibold text-stone-900">{point.title}</h3>
              </div>
              <p className="text-stone-600 leading-relaxed pl-11">{point.description}</p>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className={`mt-12 transition-[opacity,transform] duration-700 delay-700 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
          <a
            href={HERO.ctaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-stone-900 hover:bg-stone-800 text-white font-semibold px-6 py-3 rounded-full transition-colors text-sm"
          >
            <FlaticonIcon name="fi-rr-calendar" size={16} />
            Let's Talk About Your Project
          </a>
        </div>
      </div>
    </section>
  );
}
