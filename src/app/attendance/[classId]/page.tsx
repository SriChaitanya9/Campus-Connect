'use client';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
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
import { getMockData } from '@/lib/mock-data';
import { useToast } from '@/hooks/use-toast';
import { useState, useEffect } from 'react';
import type { Student } from '@/lib/types';
import Image from 'next/image';

type AttendanceState = Record<string, boolean>;

export default function MarkAttendancePage({
  params,
}: {
  params: { classId: string };
}) {
  const { toast } = useToast();
  const [students, setStudents] = useState<Student[]>([]);
  const [attendance, setAttendance] = useState<AttendanceState>({});

  useEffect(() => {
    const data = getMockData();
    const classStudents = data.students.filter(
      (s) => s.class === params.classId
    );
    setStudents(classStudents);
    const initialAttendance = classStudents.reduce((acc, student) => {
      acc[student.id] = true; // Default to present
      return acc;
    }, {} as AttendanceState);
    setAttendance(initialAttendance);
  }, [params.classId]);

  const handleToggle = (studentId: string) => {
    setAttendance((prev) => ({ ...prev, [studentId]: !prev[studentId] }));
  };

  const handleSubmit = () => {
    const presentCount = Object.values(attendance).filter(Boolean).length;
    const absentCount = students.length - presentCount;

    toast({
      title: 'Attendance Submitted',
      description: `Class ${params.classId}: ${presentCount} present, ${absentCount} absent.`,
    });
    // Here you would typically save the attendance data to your backend
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">
            Attendance for Class {params.classId}
          </CardTitle>
          <CardDescription>
            Toggle the switch to mark a student as absent. By default, all are present.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead className="text-right">Status (Present/Absent)</TableHead>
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
                        {attendance[student.id] ? 'Present' : 'Absent'}
                      </Label>
                      <Switch
                        id={`attendance-${student.id}`}
                        checked={attendance[student.id]}
                        onCheckedChange={() => handleToggle(student.id)}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
        <CardFooter>
          <Button className="w-full" onClick={handleSubmit}>
            Submit Attendance
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
