
'use client';
import { DashboardLayout } from '@/components/dashboard-layout';
import { adminNavLinks } from '@/lib/nav-links';


export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardLayout navLinks={adminNavLinks}>{children}</DashboardLayout>;
}
