

'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  ArrowRight,
  Users,
  CalendarCheck,
  CalendarPlus,
  BarChart3,
  Megaphone,
  BookOpen,
  Paperclip,
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import { mockStudents, mockTeachers, mockNotices, mockEvents } from '@/lib/mock-data';
import { SendNoticeDialog } from './send-notice-dialog';
import { useToast } from '@/hooks/use-toast';
import type { Notice, SendNoticeFormValues } from '@/lib/types';


const stats = [
  {
    title: 'Total Students',
    value: mockStudents.length,
    icon: <Users className="h-6 w-6 text-primary" />,
    description: 'Currently enrolled',
    href: '/admin/users'
  },
  {
    title: 'Total Teachers',
    value: mockTeachers.length,
    icon: <Users className="h-6 w-6 text-primary" />,
    description: 'On staff',
    href: '/admin/users'
  },
  {
    title: "Today's Attendance",
    value: '94%',
    icon: <CalendarCheck className="h-6 w-6 text-green-500" />,
    description: 'Across all classes',
    href: '/admin/reports/attendance'
  },
  {
    title: 'Upcoming Events',
    value: mockEvents.filter(e => new Date(e.date) > new Date()).length,
    icon: <CalendarPlus className="h-6 w-6 text-yellow-500" />,
    description: 'In the next 30 days',
    href: '/admin/events'
  },
];

const quickLinks = [
  { title: 'Manage Timetable', href: '#', icon: <BookOpen /> },
  { title: 'View Reports', href: '/admin/reports', icon: <BarChart3 /> },
];

const studentPerformance = [
    { name: 'Grade 6', performance: 82 },
    { name: 'Grade 7', performance: 88 },
    { name: 'Grade 8', performance: 76 },
    { name: 'Grade 9', performance: 91 },
    { name: 'Grade 10', performance: 85 },
]

export default function AdminDashboardPage() {
  const [isNoticeDialogOpen, setIsNoticeDialogOpen] = useState(false);
  const [notices, setNotices] = useState<Notice[]>(mockNotices);
  const { toast } = useToast();

  const handleNoticeSubmit = (values: SendNoticeFormValues) => {
    const attachmentName = values.attachment instanceof File 
        ? values.attachment.name 
        : undefined;

    const newNotice: Notice = {
      id: `N${Date.now()}`,
      title: 'Notice: ' + values.noticeDescription.substring(0, 20) + '...',
      content: values.noticeDescription,
      author: 'Principal Davis', // Assuming the principal is sending
      date: new Date().toLocaleDateString('en-CA'),
      attachment: attachmentName,
    };
    setNotices(prev => [newNotice, ...prev]);

    const recipients = Object.entries(values.recipients)
      .filter(([, checked]) => checked)
      .map(([key]) => key)
      .join(', ');

    toast({
      title: 'Notice Sent!',
      description: `Your notice has been sent to: ${recipients}.`,
    });
  };

  return (
    <>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <h1 className="font-headline text-3xl font-bold">Admin Dashboard</h1>
          <Button onClick={() => setIsNoticeDialogOpen(true)}>
            <Megaphone className="mr-2" />
            Send Notice
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => {
            const cardContent = (
              <Card className="h-full transition-colors hover:bg-muted/50">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                  {stat.icon}
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <p className="text-xs text-muted-foreground">{stat.description}</p>
                </CardContent>
              </Card>
            );

            if (stat.href) {
              return (
                <Link href={stat.href} key={stat.title}>
                  {cardContent}
                </Link>
              );
            }

            return <div key={stat.title}>{cardContent}</div>;
          })}
        </div>

        <div className="grid gap-6 lg:grid-cols-5">
          <Card className="lg:col-span-3">
            <CardHeader>
              <CardTitle className="font-headline">Overall Student Performance</CardTitle>
              <CardDescription>
                Average performance across different grades.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={studentPerformance}>
                  <XAxis
                    dataKey="name"
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `${value}%`}
                  />
                  <Tooltip
                    cursor={{ fill: 'hsl(var(--accent))', opacity: 0.1 }}
                    contentStyle={{
                      background: 'hsl(var(--background))',
                      borderColor: 'hsl(var(--border))',
                    }}
                  />
                  <Bar dataKey="performance" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <div className="lg:col-span-2 space-y-6">
              <Card>
                  <CardHeader>
                  <CardTitle className="font-headline">Quick Actions</CardTitle>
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
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Recent Announcements</CardTitle>
            <CardDescription>Latest communications sent to staff and students.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Author</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Attachment</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {notices.slice(0,3).map((notice) => (
                  <TableRow key={notice.id}>
                    <TableCell className="font-medium">{notice.title}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{notice.author}</Badge>
                    </TableCell>
                    <TableCell>{new Date(notice.date).toLocaleDateString()}</TableCell>
                    <TableCell>
                        {notice.attachment ? (
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Paperclip className="h-4 w-4" />
                                <span className="truncate max-w-[150px]">{notice.attachment}</span>
                            </div>
                        ) : (
                            <span className="text-sm text-muted-foreground">-</span>
                        )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" asChild>
                        <Link href="/admin/communication">View</Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
      <SendNoticeDialog 
        isOpen={isNoticeDialogOpen}
        onOpenChange={setIsNoticeDialogOpen}
        onSubmit={handleNoticeSubmit}
      />
    </>
  );
}
