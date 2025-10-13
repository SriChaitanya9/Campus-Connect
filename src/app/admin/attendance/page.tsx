
'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, ArrowLeft, BarChart2, CalendarCheck, Copy, Send, UserCheck } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectGroup,
  SelectLabel,
} from '@/components/ui/select';
import { mockClasses, mockTeachers } from '@/lib/mock-data';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';

const attendanceFeatures = [
  {
    title: 'Attendance Reports',
    description: 'View and export daily, weekly, or monthly attendance data.',
    icon: <BarChart2 className="h-8 w-8 text-primary" />,
    href: '/admin/reports/attendance',
  },
];

export default function AttendanceManagementPage() {
  const [selectedClassAndSection, setSelectedClassAndSection] = useState('');
  const [generatedLink, setGeneratedLink] = useState('');
  const [classIncharge, setClassIncharge] = useState<typeof mockTeachers[0] | null>(null);
  const { toast } = useToast();

  const handleClassSelect = (value: string) => {
    setSelectedClassAndSection(value);
    setGeneratedLink(''); // Reset link when selection changes
    
    const [className, sectionName] = value.split('-');
    const classData = mockClasses.find(c => c.name === className);
    const sectionData = classData?.sections.find(s => s.name === sectionName);
    
    if (sectionData?.inchargeId) {
        const teacher = mockTeachers.find(t => t.id === sectionData.inchargeId);
        setClassIncharge(teacher || null);
    } else {
        setClassIncharge(null);
    }
  };

  const handleSendLink = () => {
    if (!selectedClassAndSection || !classIncharge) {
      toast({
        title: 'Error',
        description: 'Please select a class with an assigned incharge.',
        variant: 'destructive',
      });
      return;
    }
    const classId = selectedClassAndSection.split('-')[0].split(' ')[1];
    const link = `${window.location.origin}/attendance/${classId}`;
    setGeneratedLink(link);

    toast({
        title: 'Link Sent!',
        description: `Attendance link for ${selectedClassAndSection} sent to ${classIncharge.name}.`,
    });
  };
  
  const handleCopyLink = () => {
    if(!generatedLink) return;
    navigator.clipboard.writeText(generatedLink);
    toast({
      title: 'Copied!',
      description: 'Attendance link copied to clipboard.',
    });
  };


  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-headline text-3xl font-bold">Attendance Management</h1>
         <Button variant="outline" asChild>
            <Link href="/admin/academics">
              <ArrowLeft className="mr-2" />
              Back to Academics
            </Link>
        </Button>
      </div>
      <p className="text-muted-foreground">
        Monitor student attendance, view reports, or send manual attendance links in emergencies.
      </p>

      <div className="grid gap-6 md:grid-cols-2">
        {attendanceFeatures.map((feature) => (
          <Card key={feature.title}>
            <CardHeader className="flex-row items-start justify-between gap-4">
              <div className="space-y-1.5">
                <CardTitle>{feature.title}</CardTitle>
                <CardDescription>{feature.description}</CardDescription>
              </div>
              {feature.icon}
            </CardHeader>
            <CardContent>
              <Button asChild>
                <Link href={feature.href}>
                  <span>Go to Reports</span>
                  <ArrowRight className="ml-2" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}

        <Card>
            <CardHeader className="flex-row items-start justify-between gap-4">
              <div className="space-y-1.5">
                <CardTitle>Emergency Attendance Link</CardTitle>
                <CardDescription>Send a link to a teacher to mark attendance for their class.</CardDescription>
              </div>
              <CalendarCheck className="h-8 w-8 text-primary" />
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex items-center space-x-4">
                    <Select onValueChange={handleClassSelect} value={selectedClassAndSection}>
                        <SelectTrigger className="w-[280px]">
                            <SelectValue placeholder="Select a class & section" />
                        </SelectTrigger>
                        <SelectContent>
                            {mockClasses.map((c) => (
                                <SelectGroup key={c.name}>
                                <SelectLabel>{c.name}</SelectLabel>
                                {c.sections.map(s => (
                                    <SelectItem key={`${c.name}-${s.name}`} value={`${c.name}-${s.name}`}>
                                        Section {s.name}
                                    </SelectItem>
                                ))}
                                </SelectGroup>
                            ))}
                        </SelectContent>
                    </Select>
                    <Button onClick={handleSendLink} disabled={!classIncharge}>
                        <Send className="mr-2" />
                        Send Link
                    </Button>
                </div>
                 
                 {classIncharge && (
                    <Card className="bg-muted/50 p-4">
                        <div className="flex items-center gap-3">
                            <UserCheck className="h-5 w-5 text-muted-foreground" />
                            <div>
                                <p className="text-sm font-medium">Class Incharge: {classIncharge.name}</p>
                                <p className="text-xs text-muted-foreground">{classIncharge.email}</p>
                            </div>
                        </div>
                    </Card>
                 )}

                 {generatedLink && (
                    <Card className="bg-muted/50">
                    <CardContent className="p-4">
                        <p className="text-sm text-muted-foreground mb-2">
                            Backup link for teacher:
                        </p>
                        <div className="flex items-center space-x-2">
                        <pre className="flex-1 overflow-x-auto rounded-md bg-background p-2 font-code text-sm">
                            {generatedLink}
                        </pre>
                        <Button variant="outline" size="icon" onClick={handleCopyLink}>
                            <Copy className="h-4 w-4" />
                            <span className="sr-only">Copy link</span>
                        </Button>
                        </div>
                    </CardContent>
                    </Card>
                )}
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
