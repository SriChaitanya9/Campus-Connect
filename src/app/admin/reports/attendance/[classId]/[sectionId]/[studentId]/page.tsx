
'use client';

import { useState, useMemo, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  format,
  startOfMonth,
  addMonths,
  subMonths,
  eachDayOfInterval,
  getDay,
  isSameMonth,
  isToday,
  isSameDay,
  parseISO,
} from 'date-fns';
import { cn } from '@/lib/utils';
import { getMockData, getStudentAttendanceForMonth } from '@/lib/mock-data';
import type { DailyAttendance, AttendanceStatus, SchoolEvent, Student } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

const attendanceStatusMap: Record<AttendanceStatus, { color: string; label: string }> = {
  Present: { color: 'bg-green-500/80 text-white', label: 'Present' },
  Absent: { color: 'bg-red-500/80 text-white', label: 'Absent' },
  Holiday: { color: 'bg-gray-500/50 text-white', label: 'Holiday' },
};

const attendanceOptions: AttendanceStatus[] = ['Present', 'Absent'];

function StudentAttendanceDetailContent() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const studentId = params.studentId as string;
  const classId = params.classId as string;
  const sectionId = params.sectionId as string;

  const [student, setStudent] = useState<Student | undefined>();
  
  const dateFromParams = searchParams.get('date');
  const initialDate = dateFromParams ? parseISO(dateFromParams) : new Date();

  const [currentMonth, setCurrentMonth] = useState(startOfMonth(initialDate));
  const [attendanceData, setAttendanceData] = useState<DailyAttendance[]>([]);
  const [openPopoverDate, setOpenPopoverDate] = useState<Date | null>(null);
  
  const [holidays, setHolidays] = useState<Set<string>>(new Set());

  useEffect(() => {
    const data = getMockData();
    setStudent(data.students.find(s => s.id === studentId));
    setHolidays(new Set(data.events.filter(e => e.type === 'Holiday').map(e => format(parseISO(e.date), 'yyyy-MM-dd'))));
  }, [studentId]);

  useEffect(() => {
    if (student) {
      setAttendanceData(getStudentAttendanceForMonth(student.id, currentMonth));
    }
  }, [student, currentMonth]);
  
  const daysInMonth = useMemo(() => {
    const start = startOfMonth(currentMonth);
    const end = new Date(start.getFullYear(), start.getMonth() + 1, 0);
    return eachDayOfInterval({ start, end });
  }, [currentMonth]);

  const firstDayOfMonth = getDay(startOfMonth(currentMonth));

  const handleStatusChange = (dateToUpdate: Date, newStatus: AttendanceStatus) => {
    const dateString = format(dateToUpdate, 'yyyy-MM-dd');
    
    setAttendanceData(prevData => {
        const newData = [...prevData];
        const dayIndex = newData.findIndex(d => d.date === dateString);
        
        if (dayIndex !== -1) {
            newData[dayIndex] = { ...newData[dayIndex], status: newStatus };
        } else {
            newData.push({ date: dateString, status: newStatus });
        }

        toast({
          title: `Attendance Updated for ${student?.name}`,
          description: `${format(dateToUpdate, 'PPP')} marked as ${newStatus}.`,
        });

        // In a real app, you would save this change to your backend.
        // For this demo, we can simulate saving it if needed.

        return newData;
    });
    setOpenPopoverDate(null); // Close popover after selection
  };

  if (!student) {
    return <div>Student not found</div>;
  }

  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
            <h1 className="font-headline text-3xl font-bold">Attendance Details</h1>
            <p className="text-muted-foreground">Editing attendance for {student.name}</p>
        </div>
        <Button variant="outline" asChild>
          <Link href={`/admin/reports/attendance/${classId}/${sectionId}?date=${format(initialDate, 'yyyy-MM-dd')}`}>
            <ArrowLeft className="mr-2" />
            Back to Section Report
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
                <Button variant="outline" size="icon" onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}>
                    <ChevronLeft />
                </Button>
                <CardTitle className="text-2xl font-semibold">{format(currentMonth, 'MMMM yyyy')}</CardTitle>
                 <Button variant="outline" size="icon" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}>
                    <ChevronRight />
                </Button>
            </div>
             <div className="flex items-center gap-2">
                {Object.entries(attendanceStatusMap).map(([status, {color, label}]) => (
                    <Badge key={status} className={cn("pointer-events-none", color)}>{label}</Badge>
                ))}
            </div>
          </div>
          <CardDescription>Click on a date to change its attendance status. Holidays are disabled.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-1">
            {weekdays.map(day => (
              <div key={day} className="text-center font-semibold text-muted-foreground">{day}</div>
            ))}
            
            {Array.from({ length: firstDayOfMonth }).map((_, i) => (
              <div key={`empty-${i}`} />
            ))}

            {daysInMonth.map((day) => {
              const dateString = format(day, 'yyyy-MM-dd');
              const isHoliday = holidays.has(dateString);
              const dayAttendance = attendanceData.find(d => isSameDay(new Date(d.date), day));
              const status = isHoliday ? 'Holiday' : (dayAttendance?.status || 'Present');
              const statusInfo = attendanceStatusMap[status];

              return (
                <Popover key={day.toString()} open={openPopoverDate ? isSameDay(openPopoverDate, day) : false} onOpenChange={(isOpen) => setOpenPopoverDate(isOpen ? day : null)}>
                    <PopoverTrigger asChild>
                         <button
                            disabled={isHoliday}
                            className={cn(
                                'relative h-24 rounded-md border p-2 text-left transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
                                !isHoliday && 'hover:bg-accent/50',
                                !isSameMonth(day, currentMonth) && 'text-muted-foreground/50',
                                isToday(day) && 'border-primary',
                                statusInfo.color,
                                isHoliday && 'cursor-not-allowed'
                            )}
                            >
                            <time dateTime={format(day, 'yyyy-MM-dd')} className="font-semibold">
                                {format(day, 'd')}
                            </time>
                            <p className="mt-1 text-xs">{statusInfo.label}</p>
                        </button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-1">
                        <div className="flex flex-col gap-1">
                            {attendanceOptions.map(option => (
                                <Button
                                    key={option}
                                    variant="ghost"
                                    size="sm"
                                    className="justify-start"
                                    onClick={() => handleStatusChange(day, option)}
                                >
                                    {option}
                                </Button>
                            ))}
                        </div>
                    </PopoverContent>
                </Popover>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}


export default function StudentAttendanceDetailPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <StudentAttendanceDetailContent />
        </Suspense>
    )
}
