import { SOCIAL_PROOF_LOGOS } from '@/constants';
import { useInView } from './hooks';

export default function SocialProofSection() {
  const { ref, inView } = useInView();

  return (
    <section data-scene="proof" className="py-10 sm:py-12">
      <div ref={ref} className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className={`text-center transition-[opacity,transform] duration-700 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <p className="text-xs sm:text-sm font-semibold text-stone-400 uppercase tracking-[0.25em] mb-6">
            Helping Teams Win Enterprise Clients Like
          </p>
          <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10">
            {SOCIAL_PROOF_LOGOS.map((logo) => (
              <div key={logo.name} className="group flex items-center justify-center h-12 sm:h-14">
                <img
                  src={logo.logoUrl}
                  alt={`${logo.name} logo`}
                  className="h-8 sm:h-10 md:h-12 w-auto max-w-[120px] sm:max-w-[160px] object-contain grayscale opacity-70 transition-[filter,opacity] duration-300 group-hover:grayscale-0 group-hover:opacity-100"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
