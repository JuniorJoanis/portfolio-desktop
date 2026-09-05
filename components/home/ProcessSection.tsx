import { PROCESS_STEPS } from '@/constants';
import { useInView } from './hooks';

export default function ProcessSection() {
  const { ref, inView } = useInView();

  return (
    <section data-scene="process" className="py-20 sm:py-28">
      <div ref={ref} className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className={`text-center max-w-2xl mx-auto mb-16 transition-[opacity,transform] duration-700 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
          <p className="text-sm font-semibold text-stone-500 uppercase tracking-wider mb-3">How It Works</p>
          <h2 className="text-3xl sm:text-4xl font-serif font-semibold text-stone-900 tracking-tight mb-4">
            Simple Process. Real Results.
          </h2>
          <p className="text-lg text-stone-600 leading-relaxed">
            No bureaucracy. No 47-page proposals. Just clear steps from first call to working product.
          </p>
        </div>

        {/* Process steps */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {PROCESS_STEPS.map((step, index) => (
            <div
              key={step.id}
              className={`relative text-center transition-[opacity,transform] duration-700 ${
                inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
              }`}
              style={{ transitionDelay: inView ? `${index * 150 + 200}ms` : '0ms' }}
            >
              {/* Step number */}
              <div className="w-14 h-14 bg-stone-900 text-white rounded-2xl flex items-center justify-center text-xl font-semibold mx-auto mb-5">
                {step.id}
              </div>

              {/* Connector line (hidden on last item and mobile) */}
              {index < PROCESS_STEPS.length - 1 && (
                <div className="hidden lg:block absolute top-7 left-[calc(50%+28px)] w-[calc(100%-56px)] h-[2px] bg-stone-200" />
              )}

              <h3 className="text-lg font-semibold text-stone-900 mb-2">{step.title}</h3>
              <p className="text-sm text-stone-600 leading-relaxed">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
