

'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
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
  KeyRound,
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
import { mockStudents, mockTeachers, mockNotices, mockEvents, mockPasswordResetRequests } from '@/lib/mock-data';
import { SendNoticeDialog } from './send-notice-dialog';
import { useToast } from '@/hooks/use-toast';
import type { Notice, SendNoticeFormValues, PasswordResetRequest } from '@/lib/types';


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
  { title: 'Manage Users', href: '/admin/users', icon: <Users /> },
  { title: 'Manage Timetable', href: '#', icon: <BookOpen /> },
  { title: 'View Reports', href: '/admin/reports', icon: <BarChart3 /> },
];

export default function AdminDashboardPage() {
  const [isNoticeDialogOpen, setIsNoticeDialogOpen] = useState(false);
  const [notices, setNotices] = useState<Notice[]>(mockNotices);
  const [passwordRequests, setPasswordRequests] = useState<PasswordResetRequest[]>(mockPasswordResetRequests);
  const [clientLoaded, setClientLoaded] = useState(false);
  const { toast } = useToast();
  
  useEffect(() => {
    setClientLoaded(true);
  }, []);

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
  
  const handleRequestClick = (request: PasswordResetRequest) => {
    // Log the action
    console.log(`ADMIN ACTION: Viewed password reset request ID ${request.id} for user ${request.userName}. Logged for security.`);

    // Update status to 'Viewed' if it's 'Pending'
    if (request.status === 'Pending') {
      const updatedRequests = passwordRequests.map(r => 
        r.id === request.id ? { ...r, status: 'Viewed' } : r
      );
      setPasswordRequests(updatedRequests);
      
      // Also update the master mock data so the change persists across navigation
      const mockIndex = mockPasswordResetRequests.findIndex(r => r.id === request.id);
      if (mockIndex !== -1) {
        mockPasswordResetRequests[mockIndex].status = 'Viewed';
      }
    }
  };


  const statusColors: Record<PasswordResetRequest['status'], string> = {
    'Pending': 'bg-blue-500/80',
    'Viewed': 'bg-yellow-500/80',
    'Resolved': 'bg-green-500/80'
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

        <div className="grid gap-6 lg:grid-cols-2">
            <Card>
                <CardHeader>
                <CardTitle className="font-headline">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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

           <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                    <div>
                        <CardTitle className="font-headline flex items-center gap-2">
                            <KeyRound className="text-primary" />
                            Password Reset Requests
                        </CardTitle>
                        <CardDescription>Recent password requests from users.</CardDescription>
                    </div>
                     <Button variant="outline" size="sm" asChild><Link href="/admin/users">View All Users</Link></Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {passwordRequests.filter(r => r.status !== 'Resolved').slice(0, 3).map((request) => {
                  const userProfileLink = `/admin/users/${request.userId}`;
                  return (
                    <Link href={userProfileLink} key={request.id} onClick={() => handleRequestClick(request)} className="block rounded-lg border p-3 transition-colors hover:bg-muted/50">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{request.userName} ({request.userRole})</p>
                          <p className="text-sm text-muted-foreground">
                            Requested on {clientLoaded ? new Date(request.date).toLocaleDateString() : '...'}
                          </p>
                        </div>
                        <Badge className={statusColors[request.status]}>{request.status}</Badge>
                      </div>
                    </Link>
                  )
                })}
                {passwordRequests.filter(r => r.status !== 'Resolved').length === 0 && (
                    <div className="text-center p-4 text-muted-foreground">No pending password requests.</div>
                )}
              </CardContent>
            </Card>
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
