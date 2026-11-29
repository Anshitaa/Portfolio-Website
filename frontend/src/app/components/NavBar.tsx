'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

const navLinks = [
  { href: '#work', label: 'Projects' },
  { href: '#skills', label: 'Skills' },
  { href: '#experience', label: 'Experience' },
  { href: '#research', label: 'Research' },
  { href: '#contact', label: 'Contact' },
];

export default function NavBar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [current, setCurrent] = useState<string | null>(null);

  // Highlight the section currently on screen
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
      let found: string | null = null;
      for (const l of navLinks) {
        const el = document.querySelector(l.href);
        if (el && el.getBoundingClientRect().top - 120 <= 0) found = l.href;
      }
      setCurrent(found);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the mobile menu when the viewport grows to desktop
  useEffect(() => {
    const onResize = () => { if (window.innerWidth >= 768) setIsMenuOpen(false); };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 bg-white/90 backdrop-blur-md transition-colors ${
        scrolled ? 'border-b border-gray-200' : 'border-b border-transparent'
      }`}
    >
      <div className="mx-auto w-full max-w-[1480px] px-5 sm:px-8 lg:px-12 py-3.5 flex items-center justify-between gap-4">
        <a href="#top" className="text-base font-bold tracking-tight hover:text-violet-700">
          Anshita <span className="text-violet-700">Bhardwaj</span>
        </a>

        <nav className="hidden md:flex items-center gap-1 text-[15px]">
          {navLinks.map(link => (
            <a key={link.href} href={link.href}
              aria-current={current === link.href ? 'location' : undefined}
              className={`rounded-full px-4 py-2 font-semibold transition-colors
                ${current === link.href ? 'bg-violet-50 text-violet-800' : 'text-gray-700 hover:bg-gray-100'}`}>
              {link.label}
            </a>
          ))}
          <Link href="/systems"
            className="ml-2 rounded-full border border-violet-200 px-4 py-2 font-semibold text-violet-800 hover:bg-violet-50">
            How my projects work
          </Link>
          <a href="/resume.pdf" target="_blank" rel="noopener noreferrer"
            className="ml-1 rounded-full bg-violet-700 px-5 py-2 text-sm font-semibold text-white hover:bg-violet-800">
            Resume
          </a>
        </nav>

        <button
          onClick={() => setIsMenuOpen(o => !o)}
          aria-label="Toggle menu"
          aria-expanded={isMenuOpen}
          className="md:hidden p-2 -mr-2 rounded-md text-gray-600 hover:bg-gray-100"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d={isMenuOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'} />
          </svg>
        </button>
      </div>

      {isMenuOpen && (
        <nav className="md:hidden border-t border-gray-100 px-4 pb-3 pt-2 flex flex-col">
          {navLinks.map(link => (
            <a key={link.href} href={link.href} onClick={() => setIsMenuOpen(false)}
              className="py-2.5 text-base font-medium text-gray-700 hover:text-violet-700">
              {link.label}
            </a>
          ))}
          <Link href="/systems" onClick={() => setIsMenuOpen(false)}
            className="py-2.5 text-base font-semibold text-violet-800">
            How my projects work
          </Link>
          <a href="/resume.pdf" target="_blank" rel="noopener noreferrer"
            className="py-2.5 text-base font-semibold text-violet-700">
            Resume
          </a>
        </nav>
      )}
    </header>
  );
}
