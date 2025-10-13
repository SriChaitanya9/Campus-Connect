import {
  Archive,
  BookOpen,
  BookOpenCheck,
  ClipboardCheck,
  FileText,
  LayoutDashboard,
  Megaphone,
  PenSquare,
  School,
  Users,
  BarChart3,
  Calendar,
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
