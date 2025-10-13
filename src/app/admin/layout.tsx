
'use client';
import { DashboardLayout } from '@/components/dashboard-layout';
import {
  LayoutDashboard,
  Users,
  Archive,
  Book,
  Megaphone,
  BarChart3,
  Receipt,
  CreditCard,
  Calendar,
} from 'lucide-react';

const adminNavLinks = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/academics', label: 'Academics', icon: Book },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/events', label: 'Events', icon: Calendar },
  { href: '/admin/fees', label: 'Fees', icon: Receipt },
  { href: '/admin/communication', label: 'Communication', icon: Megaphone },
  { href: '/admin/reports', label: 'Reports', icon: BarChart3 },
  { href: '/admin/archive', label: 'Archive', icon: Archive },
  { href: '/admin/billing', label: 'Billing', icon: CreditCard },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardLayout navLinks={adminNavLinks}>{children}</DashboardLayout>;
}
