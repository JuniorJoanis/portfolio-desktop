import { Link } from 'react-router-dom';
import { CASE_STUDIES } from '@/constants';
import { FlaticonIcon } from './ui';
import { useInView } from './hooks';
import { getRelatedBlogPost } from './utils';

export default function CaseStudiesSection() {
  const { ref, inView } = useInView();

  return (
    <section id="case-studies" data-scene="cases" className="py-20 sm:py-28">
      <div ref={ref} className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className={`max-w-2xl mb-16 transition-[opacity,transform] duration-700 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
          <p className="text-sm font-semibold text-stone-500 uppercase tracking-wider mb-3">Case Studies</p>
          <h2 className="text-3xl sm:text-4xl font-serif font-semibold text-stone-900 tracking-tight mb-4">
            Results, Not Promises
          </h2>
          <p className="text-lg text-stone-600 leading-relaxed">
            Real outcomes from real engagements. Here's what happens when you bring a senior operator into the build.
          </p>
        </div>

        {/* Case study cards */}
        <div className="grid lg:grid-cols-2 gap-6">
          {CASE_STUDIES.map((cs, index) => {
            const relatedPost = getRelatedBlogPost(cs.tags);
            const fallbackTag = cs.tags[0] || 'Insights';
            const blogLink = relatedPost ? `/blog/${relatedPost.slug}` : `/blog?tag=${encodeURIComponent(fallbackTag)}`;
            const blogLabel = relatedPost ? `Read: ${relatedPost.title}` : `Explore ${fallbackTag} insights`;

            return (
            <Link
              key={cs.id}
              to={blogLink}
              className={`group block bg-white/85 rounded-2xl p-6 sm:p-8 border border-stone-200/80 hover:border-stone-400 hover:shadow-lg transition-[opacity,transform,border-color,box-shadow] duration-500 ${
                inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
              }`}
              style={{ transitionDelay: inView ? `${index * 100 + 200}ms` : '0ms' }}
            >
              {/* Tags */}
              <div className="flex flex-wrap gap-1.5 mb-4">
                {cs.tags.map((tag) => (
                  <span key={tag} className="text-xs font-medium bg-stone-100 text-stone-600 px-2.5 py-1 rounded-md">
                    {tag}
                  </span>
                ))}
              </div>

              <h3 className="text-xl font-semibold text-stone-900 mb-2">{cs.title}</h3>
              <p className="text-sm text-stone-400 font-medium mb-3">{cs.client}</p>

              <div className="space-y-3 mb-5">
                <div>
                  <p className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-1">Challenge</p>
                  <p className="text-sm text-stone-600 leading-relaxed">{cs.challenge}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-1">Outcome</p>
                  <p className="text-sm text-stone-700 leading-relaxed">{cs.outcome}</p>
                </div>
              </div>

              {/* Metrics */}
              <div className="bg-stone-50 rounded-xl p-4">
                <p className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-2">Key Results</p>
                <ul className="space-y-1.5">
                  {cs.metrics.map((metric, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <FlaticonIcon name="fi-rr-arrow-up-right" size={14} className="text-emerald-600 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-stone-700 font-medium">{metric}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-4 flex items-start gap-2 text-sm font-medium text-stone-600 group-hover:text-stone-900 transition-colors">
                <FlaticonIcon name="fi-rr-book-open-reader" size={14} className="mt-0.5 flex-shrink-0" />
                <span className="leading-snug text-left">{blogLabel}</span>
                <FlaticonIcon name="fi-rr-arrow-right" size={14} className="mt-0.5 flex-shrink-0 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-[opacity,transform]" />
              </div>
            </Link>
          );
          })}
        </div>
      </div>
    </section>
  );
}
