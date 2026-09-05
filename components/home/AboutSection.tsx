import { HERO, ABOUT } from '@/constants';
import { FlaticonIcon } from './ui';
import { useInView } from './hooks';

export default function AboutSection() {
  const { ref, inView } = useInView();

  return (
    <section id="about" data-scene="about" className="py-20 sm:py-28">
      <div ref={ref} className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
          {/* Left: About content */}
          <div className={`transition-[opacity,transform] duration-700 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
            <p className="text-sm font-semibold text-stone-500 uppercase tracking-wider mb-3">About</p>
            <h2 className="text-3xl sm:text-4xl font-serif font-semibold text-stone-900 tracking-tight mb-6">
              {ABOUT.headline}
            </h2>

            <div className="space-y-4 mb-8">
              {ABOUT.points.map((point, index) => (
                <div key={index} className="flex items-start gap-3">
                  <FlaticonIcon name="fi-rr-badge-check" size={20} className="text-emerald-600 mt-0.5 flex-shrink-0" />
                  <p className="text-stone-600 leading-relaxed">{point}</p>
                </div>
              ))}
            </div>

            <a
              href={HERO.ctaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-stone-900 hover:bg-stone-800 text-white font-semibold px-6 py-3 rounded-full transition-colors text-sm"
            >
              <FlaticonIcon name="fi-rr-calendar" size={16} />
              Work With Me
            </a>
          </div>

          {/* Right: Industries & companies */}
          <div className={`space-y-8 transition-[opacity,transform] duration-700 delay-300 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
            {/* Industries */}
            <div className="bg-white/85 rounded-2xl p-6 sm:p-8 border border-stone-200/80">
              <div className="flex items-center gap-2 mb-4">
                <FlaticonIcon name="fi-rr-bullseye" size={18} className="text-stone-700" />
                <h3 className="font-semibold text-stone-900">Industries</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {ABOUT.industries.map((industry) => (
                  <span key={industry} className="bg-stone-100 text-stone-700 text-sm font-medium px-3 py-1.5 rounded-lg border border-stone-200">
                    {industry}
                  </span>
                ))}
              </div>
            </div>

            {/* Types of companies */}
            <div className="bg-white/85 rounded-2xl p-6 sm:p-8 border border-stone-200/80">
              <div className="flex items-center gap-2 mb-4">
                <FlaticonIcon name="fi-rr-users" size={18} className="text-stone-700" />
                <h3 className="font-semibold text-stone-900">Who I Work With</h3>
              </div>
              <ul className="space-y-3">
                {ABOUT.companies.map((company) => (
                  <li key={company} className="flex items-center gap-2.5">
                    <FlaticonIcon name="fi-rr-angle-right" size={14} className="text-stone-500 flex-shrink-0" />
                    <span className="text-stone-600 text-sm">{company}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Credibility badges */}
            <div className="bg-white/85 rounded-2xl p-6 sm:p-8 border border-stone-200/80">
              <div className="flex items-center gap-2 mb-4">
                <FlaticonIcon name="fi-rr-shield" size={18} className="text-stone-700" />
                <h3 className="font-semibold text-stone-900">Track Record</h3>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-2xl font-semibold text-stone-900">100k+</div>
                  <div className="text-xs text-stone-400">Users on platforms I've built</div>
                </div>
                <div>
                  <div className="text-2xl font-semibold text-stone-900">12+</div>
                  <div className="text-xs text-stone-400">Years shipping products</div>
                </div>
                <div>
                  <div className="text-2xl font-semibold text-stone-900">10+</div>
                  <div className="text-xs text-stone-400">Engineers managed as CTO</div>
                </div>
                <div>
                  <div className="text-2xl font-semibold text-stone-900">99.9%</div>
                  <div className="text-xs text-stone-400">SLA on enterprise infra</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
