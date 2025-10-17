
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
  Receipt,
  CreditCard,
  CalendarClock,
  ShieldAlert,
  ShieldQuestion,
} from 'lucide-react';

export const studentNavLinks = [
  { href: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/student/attendance', label: 'Attendance', icon: ClipboardCheck },
  { href: '/student/fees', label: 'Fees', icon: Receipt },
  { href: '/student/issues', label: 'Issues', icon: ShieldQuestion },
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
  { href: '/admin/academics', label: 'Academics', icon: BookOpen },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/timetable', label: 'Timetable', icon: CalendarClock },
  { href: '/admin/events', label: 'Events', icon: Calendar },
  { href: '/admin/fees', label: 'Fees', icon: Receipt },
  { href: '/admin/communication', label: 'Communication', icon: Megaphone },
  { href: '/admin/reports', label: 'Reports', icon: BarChart3 },
  { href: '/admin/issues', label: 'Issue Tracker', icon: ShieldAlert },
  { href: '/admin/archive', label: 'Archive', icon: Archive },
  { href: '/admin/billing', label: 'Billing', icon: CreditCard },
];
