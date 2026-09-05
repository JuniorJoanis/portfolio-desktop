import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { HERO, NAV_LINKS } from '@/constants';
import { FlaticonIcon } from './ui';
import { scrollToSection } from './utils';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300 ${
      scrolled
        ? 'bg-white/85 backdrop-blur-md border-b border-stone-200/70'
        : 'bg-transparent'
    }`}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo */}
          <button
            onClick={() => scrollToSection('#hero')}
            className="text-lg font-semibold tracking-tight text-stone-900 hover:text-stone-700 transition-colors"
          >
            JJ<span className="text-stone-400">.</span>
          </button>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((link) => (
              <button
                key={link.href}
                onClick={() => scrollToSection(link.href)}
                className="text-sm font-medium text-stone-500 hover:text-stone-900 transition-colors"
              >
                {link.label}
              </button>
            ))}
            <Link
              to="/blog"
              className="text-sm font-medium text-stone-500 hover:text-stone-900 transition-colors"
            >
              Blog
            </Link>
          </div>

          {/* CTA */}
          <div className="flex items-center gap-3">
            <a
              href={HERO.ctaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-stone-900 hover:bg-stone-800 text-white font-medium px-4 py-2.5 rounded-full transition-colors text-sm"
            >
              <FlaticonIcon name="fi-rr-calendar" size={16} />
              <span className="hidden sm:inline">Book a Call</span>
              <span className="sm:hidden">Book</span>
            </a>

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 text-stone-500 hover:text-stone-900 rounded-lg hover:bg-stone-100 transition-colors"
              aria-label="Toggle menu"
            >
              {mobileOpen ? (
                <FlaticonIcon name="fi-rr-xmark" size={22} />
              ) : (
                <FlaticonIcon name="fi-rr-bars-staggered" size={22} />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-stone-200">
          <div className="px-4 py-4 space-y-1">
            {NAV_LINKS.map((link) => (
              <button
                key={link.href}
                onClick={() => { scrollToSection(link.href); setMobileOpen(false); }}
                className="block w-full text-left px-4 py-3 text-sm font-medium text-stone-600 hover:text-stone-900 hover:bg-stone-50 rounded-lg transition-colors"
              >
                {link.label}
              </button>
            ))}
            <div className="pt-3 flex items-center gap-3 px-4">
              <Link to="/blog" className="text-sm text-stone-500 hover:text-stone-900 flex items-center gap-1">
                <FlaticonIcon name="fi-rr-book-open-reader" size={14} /> Blog
              </Link>
              <Link to="/desktop" className="text-sm text-stone-500 hover:text-stone-900 flex items-center gap-1">
                <FlaticonIcon name="fi-rr-monitor" size={14} /> Desktop
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
