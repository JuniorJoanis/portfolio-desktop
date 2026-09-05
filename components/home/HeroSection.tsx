import { HERO, BIO } from '@/constants';
import { FlaticonIcon } from './ui';
import { useInView } from './hooks';
import { scrollToSection } from './utils';

export default function HeroSection() {
  const { ref, inView } = useInView();

  return (
    <section id="hero" className="relative min-h-screen flex items-center pt-20 pb-16">

      <div ref={ref} className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid lg:grid-cols-[1fr_320px] xl:grid-cols-[1fr_400px] gap-12 lg:gap-14 items-center">
          {/* Left: copy */}
          <div className="max-w-2xl">
            {/* Headline */}
            <h1 className={`text-4xl sm:text-5xl xl:text-6xl font-serif font-semibold tracking-tight text-stone-900 leading-[1.08] mb-6 transition-[opacity,transform] duration-700 delay-100 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
              {HERO.headline}
            </h1>

            {/* Subheadline */}
            <p className={`text-lg sm:text-xl text-stone-600 leading-relaxed mb-10 max-w-2xl transition-[opacity,transform] duration-700 delay-200 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
              {HERO.subheadline}
            </p>

            {/* CTAs */}
            <div className={`flex flex-col sm:flex-row items-start sm:items-center gap-4 transition-[opacity,transform] duration-700 delay-300 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
              <a
                href={HERO.ctaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-stone-900 hover:bg-stone-800 text-white font-semibold px-6 py-3.5 rounded-full transition-colors text-base"
              >
                <FlaticonIcon name="fi-rr-calendar" size={18} />
                {HERO.primaryCta}
              </a>
              <button
                onClick={() => scrollToSection('#services')}
                className="inline-flex items-center gap-2 text-stone-600 hover:text-stone-900 font-medium px-2 py-3 transition-colors text-base group"
              >
                {HERO.secondaryCta}
                <FlaticonIcon name="fi-rr-arrow-right" size={18} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>

          {/* Right: portrait */}
          <div
            className={`relative w-full max-w-[300px] sm:max-w-[340px] lg:max-w-none mx-auto lg:mx-0 transition-[opacity,transform] duration-1000 delay-[350ms] ${
              inView ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-6 scale-[0.97]'
            }`}
          >
            {/* Ambient glow */}
            <div
              aria-hidden="true"
              className="absolute -inset-8 bg-[radial-gradient(circle_at_50%_45%,rgba(168,162,158,0.16),transparent_70%)] blur-2xl"
            />

            {/* Offset frame */}
            <div
              aria-hidden="true"
              className="absolute inset-0 translate-x-3 translate-y-3 sm:translate-x-4 sm:translate-y-4 rounded-[2rem] border border-stone-300/70"
            />

            {/* Photo */}
            <div className="relative rounded-[2rem] overflow-hidden bg-stone-100 ring-1 ring-stone-900/[0.06] shadow-[0_28px_60px_-24px_rgba(28,25,23,0.35)]">
              <img
                src="/junior-joanis.jpg"
                alt={`${BIO.name}, ${BIO.shortBio.split('.')[0]}`}
                width={500}
                height={500}
                className="w-full aspect-square object-cover"
                decoding="async"
                fetchPriority="high"
              />
            </div>

            {/* Floating name card */}
            <div className="absolute -bottom-5 -left-3 sm:-left-5 bg-white/90 backdrop-blur-md border border-stone-200/80 rounded-2xl pl-4 pr-5 py-3 shadow-lg shadow-stone-900/5">
              <div className="flex items-center gap-3">
                <span className="relative flex h-2 w-2 flex-shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-stone-900 leading-tight">{BIO.name}</p>
                  <p className="text-xs text-stone-500 leading-tight mt-0.5">CTO &amp; Hands-on Engineer &middot; Amsterdam</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className={`mt-20 lg:mt-24 pt-8 border-t border-stone-200/80 flex flex-wrap gap-8 sm:gap-12 transition-[opacity,transform] duration-700 delay-[400ms] ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          {HERO.stats.map((stat) => (
            <div key={stat.label}>
              <div className="text-3xl sm:text-4xl font-semibold text-stone-900">{stat.value}</div>
              <div className="text-sm text-stone-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
