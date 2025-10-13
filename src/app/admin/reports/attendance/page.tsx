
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
import { ArrowLeft, FileDown, Calendar as CalendarIcon, Edit } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { mockClasses, mockStudents, getStudentAttendanceForMonth } from '@/lib/mock-data';
import { Badge } from '@/components/ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format, isSameDay } from 'date-fns';
import { DailyAttendance, Student, AttendanceStatus } from '@/lib/types';
import { cn } from '@/lib/utils';

type StudentWithAttendance = Student & { attendanceStatus: AttendanceStatus };

export default function AttendanceReportPage() {
  const [filteredClass, setFilteredClass] = useState('all');
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [studentsWithAttendance, setStudentsWithAttendance] = useState<StudentWithAttendance[]>([]);

  useEffect(() => {
    if (!date) return;

    const allStudentsAttendance: StudentWithAttendance[] = mockStudents.map(student => {
      const monthAttendance = getStudentAttendanceForMonth(student.id, date);
      const dayAttendance = monthAttendance.find(att => isSameDay(new Date(att.date), date!));
      
      return {
        ...student,
        attendanceStatus: dayAttendance?.status || 'Holiday',
      };
    });
    
    setStudentsWithAttendance(allStudentsAttendance);
    
  }, [date]);
  
  const filteredData = studentsWithAttendance.filter(student => 
    filteredClass === 'all' || `Class ${student.class}` === filteredClass
  );
  
  const statusColors: Record<AttendanceStatus, string> = {
    'Present': 'bg-green-600',
    'Absent': 'bg-red-600',
    'Holiday': 'bg-gray-500'
  };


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
          <CardTitle>Class Attendance Summary</CardTitle>
          <CardDescription>
            View attendance status for students. Filter by class or date.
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

            <Select value={filteredClass} onValueChange={setFilteredClass}>
                <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="Filter by class..." />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">All Classes</SelectItem>
                    {mockClasses.map(c => <SelectItem key={c.name} value={c.name}>{c.name}</SelectItem>)}
                </SelectContent>
            </Select>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="ml-auto">
                  <FileDown className="mr-2" />
                  Export
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem>Export as CSV</DropdownMenuItem>
                <DropdownMenuItem>Export as PDF</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student Name</TableHead>
                <TableHead>Class</TableHead>
                <TableHead>Status for selected date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData.map((student) => (
                <TableRow key={student.id}>
                  <TableCell className="font-medium">{student.name}</TableCell>
                  <TableCell>Class {student.class}-{student.section}</TableCell>
                  <TableCell>
                    <Badge variant={student.attendanceStatus === 'Absent' ? 'destructive' : 'default'} className={cn(statusColors[student.attendanceStatus])}>
                      {student.attendanceStatus}
                    </Badge>
                  </TableCell>
                   <TableCell className="text-right">
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/admin/reports/attendance/${student.id}`}>
                        <Edit className="mr-2 h-4 w-4" />
                        Edit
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
