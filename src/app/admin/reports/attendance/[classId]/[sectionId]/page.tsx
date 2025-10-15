'use client';

import { useState, useEffect, Suspense, useMemo } from 'react';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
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
import { ArrowLeft, Edit } from 'lucide-react';
import { mockStudents, getStudentAttendanceForMonth } from '@/lib/mock-data';
import { Badge } from '@/components/ui/badge';
import { format, isSameDay, parseISO } from 'date-fns';
import { DailyAttendance, Student, AttendanceStatus } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

type StudentWithAttendance = Student & { attendanceStatus: AttendanceStatus };

function SectionAttendanceDetailContent() {
    const params = useParams();
    const searchParams = useSearchParams();
    const router = useRouter();
    const { toast } = useToast();
    
    const classId = params.classId as string;
    const sectionId = params.sectionId as string;
    const dateParam = searchParams.get('date');
    const selectedDate = dateParam ? parseISO(dateParam) : new Date();

    const [studentsWithAttendance, setStudentsWithAttendance] = useState<StudentWithAttendance[]>([]);

    const initialStudentsWithAttendance = useMemo(() => {
        const sectionStudents = mockStudents.filter(student => 
            student.class === classId && student.section === sectionId
        );

        return sectionStudents.map(student => {
            const monthAttendance = getStudentAttendanceForMonth(student.id, selectedDate);
            const dayAttendance = monthAttendance.find(att => isSameDay(new Date(att.date), selectedDate));
            
            return {
                ...student,
                attendanceStatus: dayAttendance?.status || 'Holiday',
            };
        });
    }, [selectedDate, classId, sectionId]);

    useEffect(() => {
        setStudentsWithAttendance(initialStudentsWithAttendance);
    }, [initialStudentsWithAttendance]);
  
    const statusColors: Record<AttendanceStatus, string> = {
        'Present': 'bg-green-600',
        'Absent': 'bg-red-600',
        'Holiday': 'bg-gray-500'
    };

    const handleStatusToggle = (studentId: string) => {
        setStudentsWithAttendance(prev => {
            return prev.map(student => {
                if (student.id === studentId) {
                    const newStatus = student.attendanceStatus === 'Present' ? 'Absent' : 'Present';
                    // Here you would typically update your backend. For now, we just toast.
                     toast({
                        title: `Attendance Updated for ${student.name}`,
                        description: `Marked as ${newStatus} for ${format(selectedDate, 'PPP')}.`,
                    });
                    return {...student, attendanceStatus: newStatus};
                }
                return student;
            })
        })
    };


  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
            <h1 className="font-headline text-3xl font-bold">Section Attendance</h1>
            <p className="text-muted-foreground">
                Showing attendance for Class {classId}-{sectionId} on {format(selectedDate, 'PPP')}
            </p>
        </div>
        <Button variant="outline" asChild>
          <Link href="/admin/reports/attendance">
            <ArrowLeft className="mr-2" />
            Back to Summary
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Student List</CardTitle>
          <CardDescription>
            Quickly toggle attendance status or click Edit for a detailed monthly view.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student Name</TableHead>
                <TableHead>Roll Number</TableHead>
                <TableHead>Current Status</TableHead>
                <TableHead>Quick Toggle (Present/Absent)</TableHead>
                <TableHead className="text-right">Detailed View</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {studentsWithAttendance.map((student) => (
                <TableRow key={student.id}>
                  <TableCell className="font-medium">{student.name}</TableCell>
                  <TableCell>{student.rollNumber}</TableCell>
                  <TableCell>
                    <Badge variant={student.attendanceStatus === 'Absent' ? 'destructive' : 'default'} className={cn(statusColors[student.attendanceStatus])}>
                      {student.attendanceStatus}
                    </Badge>
                  </TableCell>
                  <TableCell>
                     <div className="flex items-center space-x-2">
                        <Switch
                            id={`switch-${student.id}`}
                            checked={student.attendanceStatus === 'Present'}
                            onCheckedChange={() => handleStatusToggle(student.id)}
                            disabled={student.attendanceStatus === 'Holiday'}
                        />
                        <Label htmlFor={`switch-${student.id}`}>
                            {student.attendanceStatus === 'Present' ? 'Present' : 'Absent'}
                        </Label>
                    </div>
                  </TableCell>
                   <TableCell className="text-right">
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/admin/reports/attendance/${classId}/${sectionId}/${student.id}?date=${format(selectedDate, 'yyyy-MM-dd')}`}>
                        <Edit className="mr-2 h-4 w-4" />
                        Edit Calendar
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

export default function SectionAttendanceDetailPage() {
    return (
        <Suspense fallback={<div>Loading details...</div>}>
            <SectionAttendanceDetailContent />
        </Suspense>
    )
}
