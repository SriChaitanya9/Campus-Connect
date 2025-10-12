'use client';
import { DashboardLayout } from '@/components/dashboard-layout';
import { LayoutDashboard, Users, Archive } from 'lucide-react';

const adminNavLinks = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/users', label: 'Manage Users', icon: Users },
  { href: '/admin/archive', label: 'Archive', icon: Archive },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardLayout navLinks={adminNavLinks}>{children}</DashboardLayout>;
}
