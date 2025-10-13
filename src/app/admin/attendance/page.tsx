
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
import { ArrowRight, ArrowLeft, BarChart2, CalendarCheck, Copy } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { mockClasses } from '@/lib/mock-data';
import { useToast } from '@/hooks/use-toast';

const attendanceFeatures = [
  {
    title: 'Attendance Reports',
    description: 'View and export daily, weekly, or monthly attendance data.',
    icon: <BarChart2 className="h-8 w-8 text-primary" />,
    href: '/admin/reports/attendance',
  },
];

export default function AttendanceManagementPage() {
  const [selectedClass, setSelectedClass] = useState('');
  const [generatedLink, setGeneratedLink] = useState('');
  const { toast } = useToast();

  const handleGenerateLink = () => {
    if (!selectedClass) {
      toast({
        title: 'Error',
        description: 'Please select a class first.',
        variant: 'destructive',
      });
      return;
    }
    // The class name from mock data is "Class X", we want "X".
    const classId = mockClasses.find(c => c.name === selectedClass)?.name.split(' ')[1];
     if (!classId) {
        toast({
            title: 'Error',
            description: 'Could not generate link for the selected class.',
            variant: 'destructive',
        });
        return;
    }
    const link = `${window.location.origin}/attendance/${classId}`;
    setGeneratedLink(link);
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
        Monitor and manage student attendance across the school.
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
                <CardTitle>Mark Attendance</CardTitle>
                <CardDescription>Generate a link for a teacher to mark attendance for a specific class.</CardDescription>
              </div>
              <CalendarCheck className="h-8 w-8 text-primary" />
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex items-center space-x-4">
                    <Select onValueChange={setSelectedClass} value={selectedClass}>
                    <SelectTrigger className="w-[280px]">
                        <SelectValue placeholder="Select a class" />
                    </SelectTrigger>
                    <SelectContent>
                        {mockClasses.map((c) => (
                          <SelectItem key={c.name} value={c.name}>
                            {c.name}
                          </SelectItem>
                        ))}
                    </SelectContent>
                    </Select>
                    <Button onClick={handleGenerateLink}>Generate Link</Button>
                </div>
                 {generatedLink && (
                    <Card className="bg-muted/50">
                    <CardContent className="p-4">
                        <p className="text-sm text-muted-foreground mb-2">
                            Share this link with the respective teacher:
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
