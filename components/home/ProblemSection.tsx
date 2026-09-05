import { PAIN_POINTS } from '@/constants';
import { FlaticonIcon, iconClassMap } from './ui';
import { useInView } from './hooks';

export default function ProblemSection() {
  const { ref, inView } = useInView();

  return (
    <section data-scene="problem" className="py-20 sm:py-28">
      <div ref={ref} className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className={`max-w-2xl mb-16 transition-[opacity,transform] duration-700 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
          <p className="text-sm font-semibold text-stone-500 uppercase tracking-wider mb-3">The Problem</p>
          <h2 className="text-3xl sm:text-4xl font-serif font-semibold text-stone-900 tracking-tight mb-4">
            Sound Familiar?
          </h2>
          <p className="text-lg text-stone-600 leading-relaxed">
            If you're a founder or CTO dealing with any of these, you're losing momentum and burning expensive time.
          </p>
        </div>

        {/* Pain points grid */}
        <div className="grid md:grid-cols-2 gap-6">
          {PAIN_POINTS.map((pain, index) => {
            const iconClass = iconClassMap[pain.icon] || 'fi-rr-file';
            return (
              <div
                key={pain.id}
                className={`bg-white/85 rounded-2xl p-6 sm:p-8 border border-stone-200/80 hover:border-stone-300/80 hover:shadow-md transition-[opacity,transform,border-color,box-shadow] duration-500 ${
                  inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
                }`}
                style={{ transitionDelay: inView ? `${index * 100 + 200}ms` : '0ms' }}
              >
                <div className="w-12 h-12 bg-stone-100 rounded-xl flex items-center justify-center mb-4">
                  <FlaticonIcon name={iconClass} size={22} className="text-stone-600" />
                </div>
                <h3 className="text-lg font-semibold text-stone-900 mb-2">{pain.title}</h3>
                <p className="text-stone-600 leading-relaxed">{pain.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
