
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
import type { DailyAttendance, AttendanceStatus, Student } from '@/lib/types';
import { Badge } from '@/components/ui/badge';

const attendanceStatusMap: Record<AttendanceStatus, { color: string; label: string }> = {
  Present: { color: 'bg-green-500/80 text-white', label: 'Present' },
  Absent: { color: 'bg-red-500/80 text-white', label: 'Absent' },
  Holiday: { color: 'bg-gray-500/50 text-white', label: 'Holiday' },
};

function StudentAttendanceContent() {
  const searchParams = useSearchParams();
  const [student, setStudent] = useState<Student | undefined>();
  
  const dateFromParams = searchParams.get('date');
  const initialDate = dateFromParams ? parseISO(dateFromParams) : new Date();

  const [currentMonth, setCurrentMonth] = useState(startOfMonth(initialDate));
  const [attendanceData, setAttendanceData] = useState<DailyAttendance[]>([]);
  const [holidays, setHolidays] = useState<Set<string>>(new Set());

  useEffect(() => {
    const data = getMockData();
    const loggedInUser = localStorage.getItem('loggedInUser');
    let currentStudent: Student | undefined;

    if (loggedInUser) {
        try {
            const { id } = JSON.parse(loggedInUser);
            currentStudent = data.students.find(s => s.id === id);
        } catch (e) { console.error(e) }
    }
    if (!currentStudent) {
        currentStudent = data.students[0];
    }
    setStudent(currentStudent);
    setHolidays(new Set(data.events.filter(e => e.type === 'Holiday').map(e => format(parseISO(e.date), 'yyyy-MM-dd'))));
  }, []);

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

  if (!student) {
    return <div>Loading attendance...</div>;
  }

  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
            <h1 className="font-headline text-3xl font-bold">My Attendance</h1>
            <p className="text-muted-foreground">Your monthly attendance record.</p>
        </div>
        <Button variant="outline" asChild>
          <Link href="/student/dashboard">
            <ArrowLeft className="mr-2" />
            Back to Dashboard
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
                <div
                    key={day.toString()}
                    className={cn(
                        'relative h-24 rounded-md border p-2 text-left',
                        !isSameMonth(day, currentMonth) && 'text-muted-foreground/50',
                        isToday(day) && 'border-primary',
                        statusInfo.color
                    )}
                    >
                    <time dateTime={format(day, 'yyyy-MM-dd')} className="font-semibold">
                        {format(day, 'd')}
                    </time>
                    <p className="mt-1 text-xs">{statusInfo.label}</p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}


export default function StudentAttendancePage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <StudentAttendanceContent />
        </Suspense>
    )
}
