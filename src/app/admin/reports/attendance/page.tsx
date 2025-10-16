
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { ArrowLeft, FileDown, Calendar as CalendarIcon, ArrowRight, ArrowUpDown, RotateCcw } from 'lucide-react';
import { getMockData, getStudentAttendanceForMonth } from '@/lib/mock-data';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format, isSameDay } from 'date-fns';
import type { Student, SchoolClass } from '@/lib/types';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';

type SectionSummary = {
  className: string;
  section: string;
  totalStudents: number;
  present: number;
  absent: number;
  holidays: number;
  attendancePercentage: number;
};

type SortKey = keyof Omit<SectionSummary, 'section' | 'holidays'>;
type SortDirection = 'asc' | 'desc';

export default function AttendanceReportPage() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [attendanceSummary, setAttendanceSummary] = useState<SectionSummary[]>([]);
  const [sortKey, setSortKey] = useState<SortKey>('className');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const { toast } = useToast();

  useEffect(() => {
    if (!date) return;

    const { classes: mockClasses, students: mockStudents } = getMockData();

    const summaries: SectionSummary[] = [];

    mockClasses.forEach(classInfo => {
      classInfo.sections.forEach(section => {
        const sectionStudents = mockStudents.filter(s => s.class === classInfo.name.split(' ')[1] && s.section === section.name);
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
          section: section.name,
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
  
  const sortedSummary = useMemo(() => {
    let sorted = [...attendanceSummary];
    sorted.sort((a, b) => {
        const valA = a[sortKey];
        const valB = b[sortKey];

        let comparison = 0;
        if (valA > valB) {
            comparison = 1;
        } else if (valA < valB) {
            comparison = -1;
        }
        
        return sortDirection === 'desc' ? comparison * -1 : comparison;
    });
    return sorted;
  }, [attendanceSummary, sortKey, sortDirection]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
        setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
        setSortKey(key);
        setSortDirection('asc');
    }
  };

  const handleReset = () => {
    setDate(new Date());
    setSortKey('className');
    setSortDirection('asc');
  };

  const handleExport = (format: 'csv' | 'pdf') => {
    toast({
      title: `Exporting as ${format.toUpperCase()}`,
      description: `A ${format.toUpperCase()} file with the attendance summary is being generated.`,
    });
    console.log(`Exporting as ${format}:`, sortedSummary);
  };

  const SortableHeader = ({ sortKey: key, children }: { sortKey: SortKey, children: React.ReactNode }) => (
    <TableHead>
      <Button variant="ghost" onClick={() => handleSort(key)} className="px-0">
        {children}
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    </TableHead>
  );


  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-headline text-3xl font-bold">Attendance Reports</h1>
        <Button variant="outline" asChild>
          <Link href="/admin/academics">
            <ArrowLeft className="mr-2" />
            Back to Academics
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

            <div className="ml-auto flex items-center gap-2">
              <Button variant="ghost" onClick={handleReset}>
                <RotateCcw className="mr-2" />
                Reset
              </Button>
               <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline">
                    <FileDown className="mr-2" />
                    Export Summary
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={() => handleExport('csv')}>Export as CSV</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleExport('pdf')}>Export as PDF</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <SortableHeader sortKey="className">Class</SortableHeader>
                <TableHead>Section</TableHead>
                <SortableHeader sortKey="totalStudents">Total Students</SortableHeader>
                <SortableHeader sortKey="present">Present</SortableHeader>
                <SortableHeader sortKey="absent">Absent</SortableHeader>
                <SortableHeader sortKey="attendancePercentage">Attendance %</SortableHeader>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedSummary.map((summary) => (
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
