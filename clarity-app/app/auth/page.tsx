import type { Metadata } from 'next';
import AuthForm from '@/components/auth/AuthForm';

export const metadata: Metadata = {
  description: 'Sign in or create an account to start using Clarity.',
};

export default function AuthPage({
  searchParams,
}: {
  searchParams: { redirect?: string; error?: string };
}) {
  return (
    <main className="auth-page">
      <div className="auth-page__inner">
        <div className="auth-page__header">
          <h1 className="auth-page__title font-display">Welcome to Clarity</h1>
          <p className="auth-page__subtitle">
            Sign in to upload reports, view results, and explore diet guidance.
          </p>
        </div>

        {searchParams.error && (
          <div className="auth-page__error" role="alert">
            {searchParams.error === 'auth_callback_error'
              ? 'There was a problem confirming your email. Please try again.'
              : 'An authentication error occurred.'}
          </div>
        )}

        <AuthForm redirectTo={searchParams.redirect} />
      </div>
    </main>
  );
}
