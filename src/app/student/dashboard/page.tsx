
'use client';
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

import { Badge } from '@/components/ui/badge';
import { getMockData, getFeeRecordForStudent } from '@/lib/mock-data';
import { TimetableWidget } from './timetable-widget';
import { useState, useEffect } from 'react';
import type { Notice, AcademicRecord, Student, FeeRecord } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { IndianRupee } from 'lucide-react';
import Link from 'next/link';


export default function StudentDashboardPage() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [academicHistory, setAcademicHistory] = useState<AcademicRecord[]>([]);
  const [currentUser, setCurrentUser] = useState<Student | null>(null);
  const [feeRecord, setFeeRecord] = useState<FeeRecord | null>(null);
  
  useEffect(() => {
    const data = getMockData();
    const loggedInUser = localStorage.getItem('loggedInUser');
    let student: Student | undefined;
    if (loggedInUser) {
      const { id } = JSON.parse(loggedInUser);
      student = data.students.find(s => s.id === id);
    } else {
      // Fallback for direct navigation
      student = data.students[0];
    }
    
    setCurrentUser(student || null);
    if (student) {
        setFeeRecord(getFeeRecordForStudent(student));
        setAcademicHistory(student.academicHistory || []);
    }

    setNotices(data.notices);
  }, []);

  if (!currentUser) {
    return <div>Loading dashboard...</div>;
  }

  return (
    <div className="space-y-6">
      <h1 className="font-headline text-3xl font-bold">Welcome, {currentUser.firstName}!</h1>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Today's Schedule</CardTitle>
            <CardDescription>Your classes for today.</CardDescription>
          </CardHeader>
          <CardContent>
            <TimetableWidget />
          </CardContent>
        </Card>
         <div className="space-y-6">
            {feeRecord && (
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle>Fee Status</CardTitle>
                        <Badge variant={feeRecord.totalBalance > 0 ? (feeRecord.status === 'Overdue' ? 'destructive' : 'secondary') : 'default'} className={feeRecord.totalBalance <=0 ? 'bg-green-600' : ''}>
                            {feeRecord.totalBalance > 0 ? feeRecord.status : 'Paid'}
                        </Badge>
                    </div>
                    <CardDescription>Your current fee balance and due date.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-baseline justify-center gap-2">
                        <IndianRupee className="h-8 w-8" />
                        <p className="text-5xl font-bold tracking-tight">{feeRecord.totalBalance.toLocaleString()}</p>
                    </div>
                    <div className="text-center text-sm text-muted-foreground">
                        Next due date: {new Date(feeRecord.dueDate).toLocaleDateString()}
                    </div>
                     <Button className="w-full" asChild>
                        <Link href="/student/fees">View Details & Pay</Link>
                    </Button>
                </CardContent>
            </Card>
            )}
             <Card>
              <CardHeader>
                <CardTitle>Notices</CardTitle>
                <CardDescription>Recent announcements.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {notices.map((notice) => (
                  <div key={notice.id} className="space-y-1">
                    <p className="font-medium">{notice.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {notice.content.substring(0, 50)}...
                    </p>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{notice.author}</span>
                      <span>{notice.date}</span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
         </div>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Academic History</CardTitle>
          <CardDescription>Your performance in previous assessments.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Assessment</TableHead>
                <TableHead>Grade</TableHead>
                <TableHead>Attendance</TableHead>
                <TableHead>Overall Score</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {academicHistory.map((record) => (
                <TableRow key={`${record.assessment}-${record.grade}`}>
                  <TableCell className="font-medium">{record.assessment}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{record.grade}</Badge>
                  </TableCell>
                  <TableCell>{record.attendance}%</TableCell>
                  <TableCell>
                    {(
                      record.marks.reduce((acc, m) => acc + m.score, 0) /
                      record.marks.length
                    ).toFixed(2)}
                    %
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
