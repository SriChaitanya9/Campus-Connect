
'use client';
import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { getMockData, getStudentAttendanceForMonth } from '@/lib/mock-data';
import { useToast } from '@/hooks/use-toast';
import type { Student, Teacher, SchoolClass } from '@/lib/types';
import Image from 'next/image';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectGroup,
  SelectLabel,
} from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Calendar as CalendarIcon } from 'lucide-react';
import { format, isSameDay } from 'date-fns';
import { cn } from '@/lib/utils';

type AttendanceState = Record<string, 'Present' | 'Absent' | 'Holiday'>;

export default function MarkAttendancePage() {
  const { toast } = useToast();
  const [currentUser, setCurrentUser] = useState<Teacher | null>(null);
  const [assignedClasses, setAssignedClasses] = useState<SchoolClass[]>([]);
  const [selectedClassAndSection, setSelectedClassAndSection] = useState('');
  const [students, setStudents] = useState<Student[]>([]);
  const [attendance, setAttendance] = useState<AttendanceState>({});
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());

  useEffect(() => {
    const data = getMockData();
    const loggedInUser = localStorage.getItem('loggedInUser');
    let teacher: Teacher | null = null;
    
    if (loggedInUser) {
      const { id } = JSON.parse(loggedInUser);
      teacher = data.teachers.find((t: Teacher) => t.id === id) || data.teachers[0];
    } else {
      teacher = data.teachers[0];
    }
    
    setCurrentUser(teacher);

    if (teacher) {
        const teacherClasses = data.classes.filter((c: SchoolClass) => 
            teacher.assignedClasses.includes(`${c.name}-${c.sections[0].name}`) ||
            c.sections.some(s => s.inchargeId === teacher?.id)
        );
        setAssignedClasses(teacherClasses);
    }
  }, []);

  useEffect(() => {
    if (selectedClassAndSection && selectedDate) {
      const [className, section] = selectedClassAndSection.split('-');
      const classNum = className.split(' ')[1];
      const data = getMockData();
      const classStudents = data.students.filter(
        (s: Student) => s.class === classNum && s.section === section
      );
      setStudents(classStudents);
      
      const initialAttendance: AttendanceState = {};
      classStudents.forEach(student => {
        const monthAttendance = getStudentAttendanceForMonth(student.id, selectedDate);
        const dayAttendance = monthAttendance.find(att => isSameDay(new Date(att.date), selectedDate));
        initialAttendance[student.id] = dayAttendance?.status || 'Present';
      });
      setAttendance(initialAttendance);

    } else {
      setStudents([]);
      setAttendance({});
    }
  }, [selectedClassAndSection, selectedDate]);


  const handleToggle = (studentId: string) => {
    setAttendance((prev) => {
        const currentStatus = prev[studentId];
        const newStatus = currentStatus === 'Present' ? 'Absent' : 'Present';
        return { ...prev, [studentId]: newStatus };
    });
  };

  const handleSubmit = () => {
    if (students.length === 0) {
        toast({
            variant: 'destructive',
            title: 'No Students Selected',
            description: 'Please select a class to submit attendance.',
        });
        return;
    }
    const presentCount = Object.values(attendance).filter(status => status === 'Present').length;
    const absentCount = students.length - presentCount;

    // Here you would save the data. We'll just show a toast for now.
    console.log('Submitted Attendance:', attendance);
    
    toast({
      title: 'Attendance Submitted!',
      description: `For ${selectedClassAndSection} on ${format(selectedDate!, 'PPP')}: ${presentCount} present, ${absentCount} absent.`,
    });
  };

  if (!currentUser) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <h1 className="font-headline text-3xl font-bold">Mark Attendance</h1>
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">
            Select Class and Date
          </CardTitle>
          <CardDescription>
            Choose a class and a date to view and mark attendance. By default, all students are marked as present.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <div className="flex flex-wrap items-center gap-4 mb-6">
                <Select onValueChange={setSelectedClassAndSection} value={selectedClassAndSection}>
                    <SelectTrigger className="w-[280px]">
                        <SelectValue placeholder="Select your class & section" />
                    </SelectTrigger>
                    <SelectContent>
                        {assignedClasses.map((c) => (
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

                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={'outline'}
                      className={cn(
                        'w-[280px] justify-start text-left font-normal',
                        !selectedDate && 'text-muted-foreground'
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {selectedDate ? format(selectedDate, 'PPP') : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={setSelectedDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
            </div>
          
            {students.length > 0 ? (
                <Table>
                    <TableHeader>
                    <TableRow>
                        <TableHead>Student</TableHead>
                        <TableHead className="text-right w-[200px]">Status (Present/Absent)</TableHead>
                    </TableRow>
                    </TableHeader>
                    <TableBody>
                    {students.map((student) => (
                        <TableRow key={student.id}>
                        <TableCell className="flex items-center gap-3">
                            <Image
                            src={student.avatar}
                            alt={student.name}
                            width={40}
                            height={40}
                            className="rounded-full"
                            data-ai-hint="person portrait"
                            />
                            <span className="font-medium">{student.name}</span>
                        </TableCell>
                        <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                            <Label htmlFor={`attendance-${student.id}`} className="text-muted-foreground">
                                {attendance[student.id] === 'Present' ? 'Present' : 'Absent'}
                            </Label>
                            <Switch
                                id={`attendance-${student.id}`}
                                checked={attendance[student.id] === 'Present'}
                                onCheckedChange={() => handleToggle(student.id)}
                                disabled={attendance[student.id] === 'Holiday'}
                            />
                            </div>
                        </TableCell>
                        </TableRow>
                    ))}
                    </TableBody>
                </Table>
            ) : (
                <div className="text-center p-8 text-muted-foreground">
                    Please select a class and section to see the student list.
                </div>
            )}
        </CardContent>
        {students.length > 0 && (
            <CardFooter>
            <Button className="w-full" onClick={handleSubmit}>
                Submit Attendance
            </Button>
            </CardFooter>
        )}
      </Card>
    </div>
  );
}
