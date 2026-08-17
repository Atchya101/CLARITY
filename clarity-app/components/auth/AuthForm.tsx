'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Eye, EyeOff, Check, X } from 'lucide-react';

type AuthMode = 'login' | 'signup';

interface AuthFormProps {
  redirectTo?: string;
}

/**
 * AuthForm Component
 *
 * Login/Signup toggle with Supabase Auth email/password.
 * Includes error messages, loading states, and accessible form controls.
 */
export default function AuthForm({ redirectTo }: AuthFormProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const supabase = createClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      if (mode === 'signup') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName },
            emailRedirectTo: `${window.location.origin}/api/auth/callback`,
          },
        });

        if (signUpError) throw signUpError;

        if (data.session) {
          // Instead of auto-login, sign them out, switch to login tab, and show a success message
          await supabase.auth.signOut();
          setSuccess('Account created successfully! Please sign in with your new credentials.');
          setMode('login');
        } else {
          setSuccess('Check your email for a confirmation link to complete your registration.');
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (signInError) throw signInError;

        // Redirect after login
        window.location.href = redirectTo || '/upload';
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'An unexpected error occurred.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-form">
      <div className="auth-form__tabs" role="tablist">
        <button
          role="tab"
          aria-selected={mode === 'login'}
          className={`auth-form__tab ${mode === 'login' ? 'auth-form__tab--active' : ''}`}
          onClick={() => { setMode('login'); setError(null); setSuccess(null); }}
        >
          Sign in
        </button>
        <button
          role="tab"
          aria-selected={mode === 'signup'}
          className={`auth-form__tab ${mode === 'signup' ? 'auth-form__tab--active' : ''}`}
          onClick={() => { setMode('signup'); setError(null); setSuccess(null); }}
        >
          Create account
        </button>
      </div>

      <form onSubmit={handleSubmit} className="auth-form__form">
        {mode === 'signup' && (
          <div className="auth-form__field">
            <label htmlFor="fullName" className="auth-form__label">
              Full name
            </label>
            <input
              id="fullName"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="auth-form__input"
              placeholder="Your name"
              autoComplete="name"
            />
          </div>
        )}

        <div className="auth-form__field">
          <label htmlFor="email" className="auth-form__label">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="auth-form__input"
            placeholder="you@example.com"
            required
            autoComplete="email"
          />
        </div>

        <div className="auth-form__field">
          <label htmlFor="password" className="auth-form__label">
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="auth-form__input pr-10"
              style={{ paddingRight: '2.5rem' }}
              placeholder="••••••••"
              required
              minLength={6}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          
          {mode === 'signup' && password.length > 0 && (
            (() => {
              const hasLowercase = /[a-z]/.test(password);
              const hasUppercase = /[A-Z]/.test(password);
              const hasNumber = /[0-9]/.test(password);
              const hasSpecial = /[^A-Za-z0-9]/.test(password);
              const isFullyVerified = hasLowercase && hasUppercase && hasNumber && hasSpecial && password.length >= 6;

              if (isFullyVerified) {
                return (
                  <div className="mt-2 text-sm p-3 flex items-center gap-2 text-green-700 bg-green-50 rounded-md border border-green-200">
                    <Check size={16} className="text-green-600" />
                    <span className="font-medium">Password is strong and verified!</span>
                  </div>
                );
              }

              return (
                <div className="mt-2 text-sm p-3 rounded-md bg-red-50 border border-red-100">
                  <p className="mb-2 font-medium text-red-800">Password should contain at least one character of each:</p>
                  <ul className="space-y-1">
                    <li className="flex items-center gap-2 text-xs">
                      {hasLowercase ? <Check size={14} className="text-green-600" /> : <X size={14} className="text-red-500" />}
                      <span className={hasLowercase ? 'text-green-700' : 'text-red-700'}>abcdefghijklmnopqrstuvwxyz</span>
                    </li>
                    <li className="flex items-center gap-2 text-xs">
                      {hasUppercase ? <Check size={14} className="text-green-600" /> : <X size={14} className="text-red-500" />}
                      <span className={hasUppercase ? 'text-green-700' : 'text-red-700'}>ABCDEFGHIJKLMNOPQRSTUVWXYZ</span>
                    </li>
                    <li className="flex items-center gap-2 text-xs">
                      {hasNumber ? <Check size={14} className="text-green-600" /> : <X size={14} className="text-red-500" />}
                      <span className={hasNumber ? 'text-green-700' : 'text-red-700'}>0123456789</span>
                    </li>
                    <li className="flex items-center gap-2 text-xs">
                      {hasSpecial ? <Check size={14} className="text-green-600" /> : <X size={14} className="text-red-500" />}
                      <span className={hasSpecial ? 'text-green-700' : 'text-red-700'}>!@#$%^&*()_+~=&#123;&#125;[]:;"'|&lt;&gt;,.?/</span>
                    </li>
                  </ul>
                </div>
              );
            })()
          )}
        </div>

        {error && (
          <div className="auth-form__error" role="alert">
            {error}
          </div>
        )}

        {success && (
          <div className="auth-form__success" role="status">
            {success}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="auth-form__submit"
        >
          {loading ? (
            <span className="auth-form__loading">
              <span className="auth-form__loading-spinner" aria-hidden="true" />
              {mode === 'login' ? 'Signing in…' : 'Creating account…'}
            </span>
          ) : (
            mode === 'login' ? 'Sign in' : 'Create account'
          )}
        </button>
      </form>
    </div>
  );
}
