import { TESTIMONIALS } from '@/constants';
import { FlaticonIcon } from './ui';
import { useInView } from './hooks';

export default function TestimonialsSection() {
  const { ref, inView } = useInView();

  return (
    <section data-scene="testimonials" className="py-20 sm:py-28">
      <div ref={ref} className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className={`text-center max-w-2xl mx-auto mb-16 transition-[opacity,transform] duration-700 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
          <p className="text-sm font-semibold text-stone-500 uppercase tracking-wider mb-3">Testimonials</p>
          <h2 className="text-3xl sm:text-4xl font-serif font-semibold text-stone-900 tracking-tight mb-4">
            What Clients Say
          </h2>
        </div>

        {/* Testimonial cards */}
        <div className="grid lg:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t, index) => (
            <div
              key={t.id}
              className={`bg-white/85 rounded-2xl p-6 sm:p-8 border border-stone-200/80 transition-[opacity,transform] duration-700 ${
                inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
              }`}
              style={{ transitionDelay: inView ? `${index * 150 + 200}ms` : '0ms' }}
            >
              <FlaticonIcon name="fi-rr-quote-right" size={24} className="text-stone-400 mb-4" />
              <p className="text-stone-600 leading-relaxed mb-6 text-[15px]">{t.quote}</p>
              <div className="border-t border-stone-200 pt-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-stone-100 rounded-full flex items-center justify-center">
                    <span className="text-sm font-semibold text-stone-700">
                      {t.author.split(' ').map(w => w[0]).join('')}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-stone-900">{t.role}</p>
                    <p className="text-xs text-stone-500">{t.company}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
