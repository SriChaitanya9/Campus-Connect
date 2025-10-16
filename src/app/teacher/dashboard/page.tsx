

'use client';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, ClipboardCheck, FileText, PenSquare, Users } from 'lucide-react';
import { getMockData } from '@/lib/mock-data';
import { Badge } from '@/components/ui/badge';
import { TimetableWidget } from './timetable-widget';
import { useState, useEffect } from 'react';
import type { SchoolClass, Notice, Teacher } from '@/lib/types';


const quickLinks = [
  { title: 'Mark Attendance', href: '/teacher/attendance', icon: <ClipboardCheck /> },
  { title: 'Send a Notice', href: '/teacher/notices', icon: <FileText /> },
  { title: 'Create a Quiz', href: '/teacher/quizzes', icon: <PenSquare /> },
];

export default function TeacherDashboardPage() {
  const [mockClasses, setMockClasses] = useState<SchoolClass[]>([]);
  const [mockNotices, setMockNotices] = useState<Notice[]>([]);
  const [currentUser, setCurrentUser] = useState<Teacher | null>(null);


  useEffect(() => {
    const data = getMockData();
    const loggedInUser = localStorage.getItem('loggedInUser');
    if (loggedInUser) {
      const { id } = JSON.parse(loggedInUser);
      const teacher = data.teachers.find(t => t.id === id);
      setCurrentUser(teacher || null);
    } else {
      // Fallback for direct navigation
      setCurrentUser(data.teachers[0]);
    }
    setMockClasses(data.classes);
    setMockNotices(data.notices);
  }, []);

  if (!currentUser) {
    return <div>Loading dashboard...</div>;
  }

  return (
    <div className="space-y-6">
      <h1 className="font-headline text-3xl font-bold">Welcome, {currentUser.name}!</h1>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Today's Schedule</CardTitle>
            <CardDescription>Your upcoming classes for today.</CardDescription>
          </CardHeader>
          <CardContent>
            <TimetableWidget />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>
              Common tasks at your fingertips.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4">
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

       <div className="grid gap-6 md:grid-cols-2">
         <Card>
            <CardHeader>
                <CardTitle>My Classes</CardTitle>
                <CardDescription>Classes you are assigned to.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
                {currentUser.assignedClasses.map((className) => (
                <Badge key={className} variant="secondary" className="text-sm">
                    {className}
                </Badge>
                ))}
            </CardContent>
            </Card>

            <Card>
            <CardHeader>
                <CardTitle>Recent Communications</CardTitle>
                <CardDescription>Your latest notices and announcements.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {mockNotices.slice(0, 2).map((notice) => (
                <div key={notice.id} className="space-y-1 rounded-lg border p-3">
                    <p className="font-medium">{notice.title}</p>
                    <p className="text-sm text-muted-foreground">{notice.content}</p>
                    <div className="flex items-center justify-between pt-2 text-xs text-muted-foreground">
                    <span>By: {notice.author}</span>
                    <span>Date: {notice.date}</span>
                    </div>
                </div>
                ))}
            </CardContent>
            </Card>
       </div>

    </div>
  );
}

    
