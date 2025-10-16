
'use client';
import { DashboardLayout } from '@/components/dashboard-layout';
import { teacherNavLinks } from '@/lib/nav-links';

export default function TeacherLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardLayout navLinks={teacherNavLinks}>{children}</DashboardLayout>;
}
