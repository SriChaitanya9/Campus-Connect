
'use client';

import Link from 'next/link';
import { useState, useEffect, useMemo } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  ArrowRight,
  Users,
  CalendarCheck,
  CalendarPlus,
  BarChart3,
  Megaphone,
  BookOpen,
  Paperclip,
  ShieldAlert,
  PlusCircle,
  Receipt,
  Calendar,
  X,
  Edit,
  CalendarClock,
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
import { getMockData, saveMockData } from '@/lib/mock-data';
import { SendNoticeDialog } from './send-notice-dialog';
import { useToast } from '@/hooks/use-toast';
import type { Notice, SendNoticeFormValues, ReportedIssue, SchoolEvent, Student, Teacher } from '@/lib/types';


export default function AdminDashboardPage() {
  const [isNoticeDialogOpen, setIsNoticeDialogOpen] = useState(false);
  
  const [students, setStudents] = useState<Student[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [events, setEvents] = useState<SchoolEvent[]>([]);
  const [issues, setIssues] = useState<ReportedIssue[]>([]);

  const [clientLoaded, setClientLoaded] = useState(false);
  
  const [quickLinks, setQuickLinks] = useState<{ title: string; href: string; icon: JSX.Element; }[]>([]);
  const [isManageMode, setIsManageMode] = useState(false);

  const { toast } = useToast();
  
  useEffect(() => {
    const data = getMockData();
    setStudents(data.students);
    setTeachers(data.teachers);
    setNotices(data.notices);
    setEvents(data.events);
    setIssues(data.reportedIssues);
    
    const savedQuickLinks = localStorage.getItem('adminQuickLinks');
    if (savedQuickLinks) {
        try {
            const parsedLinks = JSON.parse(savedQuickLinks);
            // We need to map the stored hrefs back to the full link objects with icons
            const fullLinks = parsedLinks.map((href: string) => allPossibleLinks.find(l => l.href === href)).filter(Boolean);
            setQuickLinks(fullLinks);
        } catch {
            setQuickLinks(initialQuickLinks);
        }
    } else {
        setQuickLinks(initialQuickLinks);
    }
    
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
    const updatedNotices = [newNotice, ...notices];
    setNotices(updatedNotices);
    saveMockData({ notices: updatedNotices });

    const recipients = Object.entries(values.recipients)
      .filter(([, checked]) => checked)
      .map(([key]) => key)
      .join(', ');

    toast({
      title: 'Notice Sent!',
      description: `Your notice has been sent to: ${recipients}.`,
    });
  };

  const statusColors: Record<ReportedIssue['status'], string> = {
    'New': 'bg-blue-500/80',
    'In Progress': 'bg-yellow-500/80',
    'Resolved': 'bg-green-500/80'
  };
  
  const allPossibleLinks = [
    { title: 'Academics', href: '/admin/academics', icon: <BookOpen /> },
    { title: 'Manage Users', href: '/admin/users', icon: <Users /> },
    { title: 'Manage Timetable', href: '/admin/timetable', icon: <CalendarClock /> },
    { title: 'Events', href: '/admin/events', icon: <Calendar /> },
    { title: 'Fees', href: '/admin/fees', icon: <Receipt /> },
    { title: 'Communication', href: '/admin/communication', icon: <Megaphone /> },
    { title: 'View Reports', href: '/admin/reports', icon: <BarChart3 /> },
    { title: 'Issue Tracker', href: '/admin/issues', icon: <ShieldAlert /> },
  ];
  
  const initialQuickLinks = allPossibleLinks.slice(0, 4);
  
  const addableLinks = useMemo(() => {
    const existingHrefs = new Set(quickLinks.map(link => link.href));
    return allPossibleLinks.filter(link => !existingHrefs.has(link.href));
  }, [quickLinks]);

  const updateQuickLinks = (newLinks: { title: string; href: string; icon: JSX.Element; }[]) => {
    setQuickLinks(newLinks);
    localStorage.setItem('adminQuickLinks', JSON.stringify(newLinks.map(l => l.href)));
  }

  const handleAddQuickLink = (linkToAdd: { title: string; href: string; icon: JSX.Element; }) => {
    if (quickLinks.length >= 6) {
        toast({
            variant: "destructive",
            title: "Limit Reached",
            description: "You can add a maximum of 6 quick actions."
        });
        return;
    }
    updateQuickLinks([...quickLinks, linkToAdd]);
    toast({
      title: "Quick Action Added",
      description: `"${linkToAdd.title}" was added to your quick actions.`
    });
  };

  const handleRemoveQuickLink = (hrefToRemove: string) => {
    const linkToRemove = quickLinks.find(link => link.href === hrefToRemove);
    updateQuickLinks(quickLinks.filter(link => link.href !== hrefToRemove));
    if (linkToRemove) {
      toast({
        variant: "destructive",
        title: "Quick Action Removed",
        description: `"${linkToRemove.title}" was removed from your quick actions.`
      });
    }
  };

  const stats = [
    {
      title: 'Total Students',
      value: students.length,
      icon: <Users className="h-6 w-6 text-primary" />,
      description: 'Currently enrolled',
      href: '/admin/users'
    },
    {
      title: 'Total Teachers',
      value: teachers.length,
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
      value: events.filter(e => new Date(e.date) > new Date()).length,
      icon: <CalendarPlus className="h-6 w-6 text-yellow-500" />,
      description: 'In the next 30 days',
      href: '/admin/events'
    },
  ];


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
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="font-headline">Quick Actions</CardTitle>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => setIsManageMode(!isManageMode)}>
                      <Edit className="mr-2 h-4 w-4" />
                      {isManageMode ? 'Done' : 'Manage'}
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" disabled={quickLinks.length >= 6}>
                          <PlusCircle className="h-5 w-5" />
                          <span className="sr-only">Add Quick Action</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        {addableLinks.length > 0 ? (
                          addableLinks.map(link => (
                            <DropdownMenuItem key={link.href} onClick={() => handleAddQuickLink(link)}>
                              {link.icon}
                              <span className="ml-2">{link.title}</span>
                            </DropdownMenuItem>
                          ))
                        ) : (
                          <DropdownMenuItem disabled>No more actions to add</DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>
                <CardContent className="grid gap-4 grid-cols-[repeat(auto-fit,minmax(200px,1fr))]">
                {quickLinks.map((link) => (
                    <div key={link.href} className="relative group">
                      <Link href={link.href} passHref>
                        <Button variant="outline" className="w-full justify-start text-base h-auto min-h-[48px] py-2 px-4 whitespace-normal">
                            <div className="flex items-start text-left gap-3">
                              <div className="mt-1">{link.icon}</div>
                              <span>{link.title}</span>
                            </div>
                        </Button>
                      </Link>
                      {isManageMode && (
                        <Button 
                          variant="destructive" 
                          size="icon" 
                          className="absolute top-1 right-1 h-6 w-6"
                          onClick={() => handleRemoveQuickLink(link.href)}
                        >
                          <X className="h-4 w-4" />
                          <span className="sr-only">Remove {link.title}</span>
                        </Button>
                      )}
                    </div>
                ))}
                </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                    <div>
                        <CardTitle className="font-headline flex items-center gap-2">
                            <ShieldAlert className="text-primary" />
                            Issue Tracker
                        </CardTitle>
                        <CardDescription>Recent issues reported by students & teachers.</CardDescription>
                    </div>
                     <Button variant="outline" size="sm" asChild>
                       <Link href="/admin/issues">View All</Link>
                     </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {issues.slice(0, 3).map((issue) => (
                  <Link key={issue.id} href={`/admin/issues/${issue.id}`} className="block">
                    <div className="rounded-lg border p-3 transition-colors hover:bg-muted/50">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{issue.title}</p>
                          <p className="text-sm text-muted-foreground">
                            Reported by {issue.reporter} on {clientLoaded ? new Date(issue.date).toLocaleDateString() : '...'}
                          </p>
                        </div>
                        <Badge className={statusColors[issue.status]}>{issue.status}</Badge>
                      </div>
                    </div>
                  </Link>
                ))}
                {issues.length === 0 && (
                    <div className="text-center p-4 text-muted-foreground">No open issues. Great job!</div>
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
