/**
 * Login Page
 * 
 * Neo-Brutalist styled login form with:
 * - Hard borders
 * - Neon focus states
 * - Tactile button interactions
 */

'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

import Link from 'next/link';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') ?? '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const result = await login({ email, password });
      
      if (result.success) {
        router.push(redirect);
        router.refresh();
      } else {
        setError(result.error);
      }
    } catch {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form 
      onSubmit={handleSubmit}
      className="space-y-6 p-8 bg-card border-3 border-foreground shadow-brutal"
    >
      {/* Error Message */}
      {error && (
        <div className="p-4 bg-destructive/10 border-3 border-destructive text-destructive text-sm font-medium">
          {error}
        </div>
      )}

      {/* Email Field */}
      <div className="space-y-2">
        <label 
          htmlFor="email"
          className="block text-sm font-semibold text-foreground uppercase tracking-wide"
        >
          Email
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
          placeholder="you@example.com"
          disabled={isLoading}
          className="w-full px-4 py-3 bg-background border-3 border-foreground text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-neon-yellow/10 focus:outline-none focus:ring-0 transition-all duration-75 disabled:opacity-50"
        />
      </div>

      {/* Password Field */}
      <div className="space-y-2">
        <label 
          htmlFor="password"
          className="block text-sm font-semibold text-foreground uppercase tracking-wide"
        >
          Password
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="current-password"
          placeholder="••••••••"
          disabled={isLoading}
          className="w-full px-4 py-3 bg-background border-3 border-foreground text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-neon-yellow/10 focus:outline-none focus:ring-0 transition-all duration-75 disabled:opacity-50"
        />
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isLoading}
        className="w-full py-4 px-6 bg-primary text-primary-foreground font-bold uppercase tracking-wider border-3 border-foreground shadow-brutal hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none active:translate-x-[4px] active:translate-y-[4px] transition-all duration-75 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-x-0 disabled:hover:translate-y-0 disabled:hover:shadow-brutal"
      >
        {isLoading ? 'Signing in...' : 'Sign In'}
      </button>
    </form>
  );
}

function LoginFormFallback() {
  return (
    <div className="space-y-6 p-8 bg-card border-3 border-foreground shadow-brutal animate-pulse">
      <div className="h-12 bg-muted rounded" />
      <div className="h-12 bg-muted rounded" />
      <div className="h-12 bg-muted rounded" />
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-bold font-sora text-foreground">
          Personal<span className="text-primary">OS</span>
        </h1>
        <p className="text-muted-foreground font-sans">
          Sign in to access your workspace
        </p>
      </div>

      {/* Login Form with Suspense for useSearchParams */}
      <Suspense fallback={<LoginFormFallback />}>
        <LoginForm />
      </Suspense>

      {/* Sign Up Link */}
      <p className="text-center text-sm text-foreground font-medium">
        Don't have an account? <Link href="/register" className="underline hover:text-primary transition-colors">Sign up</Link>
      </p>

      {/* Footer */}
      <p className="text-center text-sm text-muted-foreground">
        Secure login with session-based authentication
      </p>
    </div>
  );
}
