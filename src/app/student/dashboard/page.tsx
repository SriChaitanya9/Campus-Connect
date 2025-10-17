
'use client';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { getMockData } from '@/lib/mock-data';
import { TimetableWidget } from './timetable-widget';
import { useState, useEffect } from 'react';
import type { Notice, Student } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { ArrowRight, IndianRupee, ClipboardCheck, ShieldPlus } from 'lucide-react';
import Link from 'next/link';

export default function StudentDashboardPage() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [currentUser, setCurrentUser] = useState<Student | null>(null);
  
  useEffect(() => {
    const data = getMockData();
    const loggedInUser = localStorage.getItem('loggedInUser');
    let student: Student | undefined;
    if (loggedInUser) {
      try {
        const { id } = JSON.parse(loggedInUser);
        student = data.students.find(s => s.id === id);
      } catch (e) {
        console.error("Failed to parse loggedInUser", e);
      }
    }
    
    // Fallback for direct navigation or parsing errors
    if (!student) {
      student = data.students[0];
      localStorage.setItem('loggedInUser', JSON.stringify({ role: 'student', id: student.id }));
    }
    
    setCurrentUser(student || null);
    setNotices(data.notices);
  }, []);

  if (!currentUser) {
    return <div>Loading dashboard...</div>;
  }
  
  const quickAccessLinks = [
      { title: "View Attendance", href: "/student/attendance", icon: <ClipboardCheck className="h-6 w-6 text-primary" /> },
      { title: "Report an Issue", href: "/student/issues", icon: <ShieldPlus className="h-6 w-6 text-primary" /> },
      { title: "Pay Fees", href: "/student/fees", icon: <IndianRupee className="h-6 w-6 text-primary" /> }
  ]

  return (
    <div className="space-y-6">
      <h1 className="font-headline text-3xl font-bold">Welcome, {currentUser.firstName}!</h1>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Today's Schedule</CardTitle>
            <CardDescription>Your classes for today.</CardDescription>
          </CardHeader>
          <CardContent>
            <TimetableWidget />
          </CardContent>
        </Card>
         <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Quick Access</CardTitle>
                    <CardDescription>Jump to important sections.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                    {quickAccessLinks.map(link => (
                        <Button key={link.href} asChild variant="outline" className="w-full justify-start h-14 text-base">
                            <Link href={link.href}>
                                {link.icon}
                                <span className="ml-4">{link.title}</span>
                                <ArrowRight className="ml-auto h-5 w-5"/>
                            </Link>
                        </Button>
                    ))}
                </CardContent>
            </Card>
             <Card>
              <CardHeader>
                <CardTitle>Notices</CardTitle>
                <CardDescription>Recent announcements.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {notices.slice(0,2).map((notice) => (
                  <div key={notice.id} className="space-y-1">
                    <p className="font-medium">{notice.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {notice.content.substring(0, 50)}...
                    </p>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{notice.author}</span>
                      <span>{new Date(notice.date).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
         </div>
      </div>
    </div>
  );
}
