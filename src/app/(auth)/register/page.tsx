/**
 * Register Page
 * 
 * Neo-Brutalist styled registration form.
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { register } from '@/modules/auth'; 
import Link from 'next/link';

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const result = await register({ name, email, password });
      
      if (result.success) {
        router.push('/dashboard');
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
    <div className="space-y-8">
       {/* Header */}
       <div className="text-center space-y-2">
        <h1 className="text-4xl font-bold font-sora text-foreground">
          Join <span className="text-primary">PersonalOS</span>
        </h1>
        <p className="text-muted-foreground font-sans">
          Create your account today
        </p>
      </div>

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

        {/* Name Field */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-foreground uppercase tracking-wide">
            Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full px-4 py-3 bg-background border-3 border-foreground focus:bg-neon-yellow/10 focus:outline-none transition-all"
          />
        </div>

        {/* Email Field */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-foreground uppercase tracking-wide">
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-4 py-3 bg-background border-3 border-foreground focus:bg-neon-yellow/10 focus:outline-none transition-all"
          />
        </div>

        {/* Password Field */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-foreground uppercase tracking-wide">
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full px-4 py-3 bg-background border-3 border-foreground focus:bg-neon-yellow/10 focus:outline-none transition-all"
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-4 px-6 bg-primary text-primary-foreground font-bold uppercase tracking-wider border-3 border-foreground shadow-brutal hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none active:translate-x-[4px] active:translate-y-[4px] transition-all disabled:opacity-50"
        >
          {isLoading ? 'Creating Account...' : 'Sign Up'}
        </button>
      </form>
      
      <p className="text-center text-sm text-muted-foreground">
        Already have an account? <Link href="/login" className="underline hover:text-primary">Sign in</Link>
      </p>
    </div>
  );
}
