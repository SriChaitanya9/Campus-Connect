import {
  Archive,
  BookOpenCheck,
  ClipboardCheck,
  FileText,
  LayoutDashboard,
  PenSquare,
  School,
  Users,
} from 'lucide-react';

export const studentNavLinks = [
  { href: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/student/quizzes', label: 'Quizzes', icon: BookOpenCheck },
];

export const teacherNavLinks = [
  { href: '/teacher/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/teacher/attendance', label: 'Attendance', icon: ClipboardCheck },
  { href: '/teacher/notices', label: 'Notices', icon: FileText },
  { href: '/teacher/quizzes', label: 'Quizzes', icon: PenSquare },
];

export const adminNavLinks = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/users', label: 'Manage Users', icon: Users },
  { href: '/admin/archive', label: 'Archive', icon: Archive },
];
