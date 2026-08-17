'use client';

import Link from 'next/link';
import { Activity } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { User } from '@supabase/supabase-js';

/**
 * Header Component
 *
 * Navigation with auth state awareness.
 * Shows login/signup when unauthenticated, upload/logout when authenticated.
 */
export default function Header() {
  const [user, setUser] = useState<User | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    };
    getUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = '/';
  };

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link href="/" className="site-header__logo font-display flex items-center gap-2" aria-label="Clarity — Home">
          <Activity className="h-6 w-6 text-[var(--primary)]" />
          <span>Clarity</span>
        </Link>

        {/* Desktop nav */}
        <nav className="site-header__nav" aria-label="Main navigation">
          <Link href="/" className="site-header__link">Home</Link>
          {user ? (
            <>
              <Link href="/profile" className="site-header__link">Profile</Link>
              <Link href="/upload" className="site-header__link">Upload</Link>
              <button onClick={handleLogout} className="site-header__link site-header__link--button">
                Sign out
              </button>
            </>
          ) : (
            <Link href="/auth" className="site-header__cta">Sign in</Link>
          )}
        </nav>

        {/* Mobile menu toggle */}
        <button
          className="site-header__menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-expanded={menuOpen}
          aria-label="Toggle navigation menu"
        >
          <span className="site-header__menu-bar" />
          <span className="site-header__menu-bar" />
          <span className="site-header__menu-bar" />
        </button>
      </div>

      {/* Mobile nav */}
      {menuOpen && (
        <nav className="site-header__mobile-nav" aria-label="Mobile navigation">
          <Link href="/" className="site-header__mobile-link" onClick={() => setMenuOpen(false)}>Home</Link>
          {user ? (
            <>
              <Link href="/profile" className="site-header__mobile-link" onClick={() => setMenuOpen(false)}>Profile</Link>
              <Link href="/upload" className="site-header__mobile-link" onClick={() => setMenuOpen(false)}>Upload</Link>
              <button onClick={handleLogout} className="site-header__mobile-link">Sign out</button>
            </>
          ) : (
            <Link href="/auth" className="site-header__mobile-link" onClick={() => setMenuOpen(false)}>Sign in</Link>
          )}
        </nav>
      )}
    </header>
  );
}
