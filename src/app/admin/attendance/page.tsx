
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, ArrowLeft, BarChart2, CalendarCheck, Copy, Send, UserCheck, ChevronsUpDown } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectGroup,
  SelectLabel,
} from '@/components/ui/select';
import { getMockData } from '@/lib/mock-data';
import { useToast } from '@/hooks/use-toast';
import type { Teacher, SchoolClass } from '@/lib/types';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { cn } from '@/lib/utils';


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
  const [classIncharge, setClassIncharge] = useState<Teacher | null>(null);
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);
  const [isTeacherPopoverOpen, setIsTeacherPopoverOpen] = useState(false);
  const [mockClasses, setMockClasses] = useState<SchoolClass[]>([]);
  const [mockTeachers, setMockTeachers] = useState<Teacher[]>([]);

  useEffect(() => {
    const data = getMockData();
    setMockClasses(data.classes);
    setMockTeachers(data.teachers);
  }, []);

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
        setSelectedTeacher(teacher || null); // Default to the class incharge
    } else {
        setClassIncharge(null);
        setSelectedTeacher(null);
    }
  };

  const handleSendLink = () => {
    if (!selectedClassAndSection || !selectedTeacher) {
      toast({
        title: 'Error',
        description: 'Please select a class and a teacher.',
        variant: 'destructive',
      });
      return;
    }
    const classId = selectedClassAndSection.split('-')[0].split(' ')[1];
    const link = `${window.location.origin}/attendance/${classId}`;
    setGeneratedLink(link);

    toast({
        title: 'Link Sent!',
        description: `Attendance link for ${selectedClassAndSection} sent to ${selectedTeacher.name}.`,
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
                <div className="flex flex-wrap items-end gap-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Class & Section</label>
                        <Select onValueChange={handleClassSelect} value={selectedClassAndSection}>
                            <SelectTrigger className="w-[240px]">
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
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">Send to Teacher</label>
                        <Popover open={isTeacherPopoverOpen} onOpenChange={setIsTeacherPopoverOpen}>
                            <PopoverTrigger asChild>
                                <Button
                                variant="outline"
                                role="combobox"
                                aria-expanded={isTeacherPopoverOpen}
                                className="w-[240px] justify-between"
                                disabled={!selectedClassAndSection}
                                >
                                {selectedTeacher ? selectedTeacher.name : "Select a teacher..."}
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-[240px] p-0">
                                <Command>
                                <CommandInput placeholder="Search teacher..." />
                                <CommandList>
                                    <CommandEmpty>No teacher found.</CommandEmpty>
                                    <CommandGroup>
                                    {mockTeachers.map((teacher) => (
                                        <CommandItem
                                        key={teacher.id}
                                        value={teacher.name}
                                        onSelect={() => {
                                            setSelectedTeacher(teacher);
                                            setIsTeacherPopoverOpen(false);
                                        }}
                                        >
                                        <UserCheck
                                            className={cn(
                                            "mr-2 h-4 w-4",
                                            selectedTeacher?.id === teacher.id ? "opacity-100" : "opacity-0"
                                            )}
                                        />
                                        {teacher.name}
                                        </CommandItem>
                                    ))}
                                    </CommandGroup>
                                </CommandList>
                                </Command>
                            </PopoverContent>
                        </Popover>
                    </div>

                    <Button onClick={handleSendLink} disabled={!selectedTeacher}>
                        <Send className="mr-2" />
                        Send Link
                    </Button>
                </div>
                 
                 {classIncharge && (
                    <Card className="bg-muted/50 p-3">
                        <div className="flex items-center gap-3">
                            <UserCheck className="h-5 w-5 text-muted-foreground" />
                            <div>
                                <p className="text-sm font-medium">Default Incharge: {classIncharge.name}</p>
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
