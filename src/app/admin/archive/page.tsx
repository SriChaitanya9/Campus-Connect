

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
import { getMockData } from '@/lib/mock-data';
import { ArrowLeft } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Student } from '@/lib/types';


export default function ArchivePage() {
  const [archivedStudents, setArchivedStudents] = useState<{ student: Student, graduationYear: number, finalGrade: string }[]>([]);

  useEffect(() => {
    const { students } = getMockData();
    const archived = students.slice(0, 2).map(s => ({
      student: s,
      graduationYear: 2023,
      finalGrade: 'A+'
    }));
    setArchivedStudents(archived);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-headline text-3xl font-bold">Historical Data Archive</h1>
         <Button variant="outline" asChild>
            <Link href="/admin/dashboard">
              <ArrowLeft className="mr-2" />
              Back to Dashboard
            </Link>
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Archived Students</CardTitle>
          <CardDescription>
            Records of students who have completed their 10th grade.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Graduation Year</TableHead>
                <TableHead>Final Grade</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {archivedStudents.map(({ student, graduationYear, finalGrade }) => (
                <TableRow key={student.id}>
                  <TableCell>{student.id}</TableCell>
                  <TableCell className="font-medium">{student.name}</TableCell>
                  <TableCell>{graduationYear}</TableCell>
                  <TableCell>{finalGrade}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="outline" size="sm">
                      View Full Record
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
