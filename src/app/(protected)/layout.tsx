/**
 * Protected Layout
 * 
 * Wraps all protected pages with session verification.
 * Redirects unauthenticated users to login page.
 */

import { redirect } from 'next/navigation';
import { getCurrentSession } from '@/lib/security/session';
import type { ReactNode } from 'react';

interface ProtectedLayoutProps {
  children: ReactNode;
}

export default async function ProtectedLayout({ children }: ProtectedLayoutProps) {
  const session = await getCurrentSession();
  
  if (!session) {
    redirect('/login');
  }
  
  return <>{children}</>;
}
