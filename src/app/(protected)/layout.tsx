import { redirect } from 'next/navigation';
import { getCurrentSession } from '@/lib/security/session';
import { DashboardLayout } from '@/components/layout/dashboard-layout'
import type { ReactNode } from 'react';

interface ProtectedLayoutProps {
  children: ReactNode;
}

export default async function ProtectedLayout({ children }: ProtectedLayoutProps) {
  const session = await getCurrentSession();
  
  if (!session) {
    redirect('/login');
  }
  
  return (
    <DashboardLayout>
      {children}
    </DashboardLayout>
  );
}
