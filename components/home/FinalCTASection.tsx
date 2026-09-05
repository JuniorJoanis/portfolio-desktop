import { HERO } from '@/constants';
import { FlaticonIcon } from './ui';
import { useInView } from './hooks';
import { getSocialUrl } from './utils';

export default function FinalCTASection() {
  const { ref, inView } = useInView();

  return (
    <section id="contact" data-scene="cta" className="py-20 sm:py-28">
      <div ref={ref} className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className={`transition-[opacity,transform] duration-700 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
          <div className="w-16 h-16 bg-stone-900 rounded-2xl flex items-center justify-center mx-auto mb-8">
            <FlaticonIcon name="fi-rr-bolt" size={28} className="text-white" />
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-semibold text-stone-900 tracking-tight mb-6">
            Ready to Stop Firefighting<br className="hidden sm:block" /> and Start Shipping?
          </h2>

          <p className="text-lg sm:text-xl text-stone-600 leading-relaxed mb-10 max-w-2xl mx-auto">
            Book a free 30-minute discovery call. I'll learn about your business, your pain points, and tell you honestly whether I can help and how.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
            <a
              href={HERO.ctaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-stone-900 hover:bg-stone-800 text-white font-semibold px-8 py-4 rounded-full transition-colors text-lg"
            >
              <FlaticonIcon name="fi-rr-calendar" size={20} />
              Book a Discovery Call
            </a>
            <a
              href={getSocialUrl('Email')}
              className="inline-flex items-center gap-2 text-stone-600 hover:text-stone-900 font-medium px-4 py-3 transition-colors text-base"
            >
              <FlaticonIcon name="fi-rr-envelope" size={18} />
              Or send me an email
            </a>
          </div>

          {/* Social links */}
          <div className="flex items-center justify-center gap-4">
            <a href={getSocialUrl('LinkedIn')} target="_blank" rel="noopener noreferrer" className="p-3 text-stone-400 hover:text-stone-900 hover:bg-stone-100 rounded-full transition-colors" aria-label="LinkedIn">
              <FlaticonIcon name="fi-brands-linkedin" size={20} />
            </a>
            <a href={getSocialUrl('GitHub')} target="_blank" rel="noopener noreferrer" className="p-3 text-stone-400 hover:text-stone-900 hover:bg-stone-100 rounded-full transition-colors" aria-label="GitHub">
              <FlaticonIcon name="fi-brands-github" size={20} />
            </a>
            <a href={getSocialUrl('Email')} className="p-3 text-stone-400 hover:text-stone-900 hover:bg-stone-100 rounded-full transition-colors" aria-label="Email">
              <FlaticonIcon name="fi-rr-envelope" size={20} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
