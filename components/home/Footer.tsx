import { Link } from 'react-router-dom';
import { FlaticonIcon } from './ui';
import { getSocialUrl } from './utils';

export default function Footer() {
  return (
    <footer className="py-10 border-t border-stone-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Company info */}
          <div className="text-center md:text-left">
            <p className="text-sm font-semibold text-stone-900">Joanis Innovative Ventures B.V.</p>
            <p className="text-xs text-stone-400 mt-1">Amsterdam, Netherlands &middot; VAT NL866400485B01</p>
          </div>

          {/* Footer links */}
          <div className="flex items-center gap-4 text-sm text-stone-400">
            <Link to="/blog" className="hover:text-stone-900 transition-colors flex items-center gap-1.5">
              <FlaticonIcon name="fi-rr-book-open-reader" size={14} /> Blog
            </Link>
            <span className="text-stone-200">&middot;</span>
            <Link to="/desktop" className="hover:text-stone-900 transition-colors flex items-center gap-1.5">
              <FlaticonIcon name="fi-rr-monitor" size={14} /> Interactive Portfolio
            </Link>
            <span className="text-stone-200">&middot;</span>
            <a href={getSocialUrl('LinkedIn')} target="_blank" rel="noopener noreferrer" className="hover:text-stone-900 transition-colors">
              LinkedIn
            </a>
            <span className="text-stone-200">&middot;</span>
            <a href={getSocialUrl('GitHub')} target="_blank" rel="noopener noreferrer" className="hover:text-stone-900 transition-colors">
              GitHub
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
