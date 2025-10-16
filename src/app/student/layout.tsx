
'use client';
import { DashboardLayout } from '@/components/dashboard-layout';
import { studentNavLinks } from '@/lib/nav-links';

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardLayout navLinks={studentNavLinks}>{children}</DashboardLayout>;
}
