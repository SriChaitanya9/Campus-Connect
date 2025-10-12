import Link from 'next/link';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, Users, Archive, FileText } from 'lucide-react';
import { mockStudents, mockTeachers } from '@/lib/mock-data';

const stats = [
  {
    title: 'Total Students',
    value: mockStudents.length,
    icon: <Users className="h-6 w-6 text-primary" />,
  },
  {
    title: 'Total Teachers',
    value: mockTeachers.length,
    icon: <Users className="h-6 w-6 text-primary" />,
  },
  {
    title: 'Classes',
    value: 4,
    icon: <FileText className="h-6 w-6 text-primary" />,
  },
];

const quickLinks = [
  { title: 'Manage Users', href: '/admin/users', icon: <Users /> },
  { title: 'View Archives', href: '/admin/archive', icon: <Archive /> },
  { title: 'Broadcast Announcement', href: '#', icon: <FileText /> },
];

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <h1 className="font-headline text-3xl font-bold">Admin Dashboard</h1>

      <div className="grid gap-6 md:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              {stat.icon}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Quick Actions</CardTitle>
          <CardDescription>
            Perform common administrative tasks quickly.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {quickLinks.map((link) => (
            <Link href={link.href} key={link.title} passHref>
              <Button variant="outline" className="w-full justify-start h-12 text-base">
                {link.icon}
                <span>{link.title}</span>
                <ArrowRight className="ml-auto" />
              </Button>
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
