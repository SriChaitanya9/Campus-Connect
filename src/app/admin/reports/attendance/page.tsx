
'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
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
import { ArrowLeft, FileDown, Calendar as CalendarIcon, ArrowRight } from 'lucide-react';
import { mockClasses, mockStudents, getStudentAttendanceForMonth } from '@/lib/mock-data';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format, isSameDay } from 'date-fns';
import { DailyAttendance, Student, AttendanceStatus } from '@/lib/types';
import { Progress } from '@/components/ui/progress';

type SectionSummary = {
  className: string;
  section: string;
  totalStudents: number;
  present: number;
  absent: number;
  holidays: number;
  attendancePercentage: number;
};

export default function AttendanceReportPage() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [attendanceSummary, setAttendanceSummary] = useState<SectionSummary[]>([]);

  useEffect(() => {
    if (!date) return;

    const summaries: SectionSummary[] = [];

    mockClasses.forEach(classInfo => {
      classInfo.sections.forEach(section => {
        const sectionStudents = mockStudents.filter(s => s.class === classInfo.name.split(' ')[1] && s.section === section);
        if (sectionStudents.length === 0) return;

        let present = 0;
        let absent = 0;
        let holidays = 0;

        sectionStudents.forEach(student => {
          const monthAttendance = getStudentAttendanceForMonth(student.id, date);
          const dayAttendance = monthAttendance.find(att => isSameDay(new Date(att.date), date!));
          const status = dayAttendance?.status || 'Holiday';
          
          if (status === 'Present') present++;
          else if (status === 'Absent') absent++;
          else if (status === 'Holiday') holidays++;
        });

        const totalSchoolDays = present + absent;
        const attendancePercentage = totalSchoolDays > 0 ? Math.round((present / totalSchoolDays) * 100) : 100;

        summaries.push({
          className: classInfo.name,
          section: section,
          totalStudents: sectionStudents.length,
          present,
          absent,
          holidays,
          attendancePercentage,
        });
      });
    });

    setAttendanceSummary(summaries);
    
  }, [date]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-headline text-3xl font-bold">Attendance Reports</h1>
        <Button variant="outline" asChild>
          <Link href="/admin/reports">
            <ArrowLeft className="mr-2" />
            Back to Reports
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Daily Attendance Summary</CardTitle>
          <CardDescription>
            View attendance summary for all classes on a selected date.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-6 flex items-center gap-4">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-[280px] justify-start text-left font-normal">
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date ? format(date, 'PPP') : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar mode="single" selected={date} onSelect={setDate} initialFocus />
              </PopoverContent>
            </Popover>

            <Button variant="outline" className="ml-auto">
              <FileDown className="mr-2" />
              Export Summary
            </Button>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Class</TableHead>
                <TableHead>Section</TableHead>
                <TableHead>Total Students</TableHead>
                <TableHead>Present</TableHead>
                <TableHead>Absent</TableHead>
                <TableHead>Attendance %</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {attendanceSummary.map((summary) => (
                <TableRow key={`${summary.className}-${summary.section}`}>
                  <TableCell className="font-medium">{summary.className}</TableCell>
                  <TableCell>Section {summary.section}</TableCell>
                  <TableCell>{summary.totalStudents}</TableCell>
                  <TableCell className="text-green-500 font-medium">{summary.present}</TableCell>
                  <TableCell className="text-red-500 font-medium">{summary.absent}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                        <Progress value={summary.attendancePercentage} className="w-20" />
                        <span>{summary.attendancePercentage}%</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/admin/reports/attendance/${summary.className.split(' ')[1]}/${summary.section}?date=${date ? format(date, 'yyyy-MM-dd') : ''}`}>
                        View Details
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
