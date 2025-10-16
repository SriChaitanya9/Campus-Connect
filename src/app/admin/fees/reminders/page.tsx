
'use client';

import { useState, useMemo, useEffect } from 'react';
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
import { BellRing, ArrowLeft, Send, CalendarPlus } from 'lucide-react';
import { getMockData, getFeeRecordForStudent } from '@/lib/mock-data';
import { Badge } from '@/components/ui/badge';
import type { Student, FeeRecord } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { ScheduleReminderDialog } from './schedule-reminder-dialog';
import { format } from 'date-fns';

const getFeeStatus = (record: Omit<FeeRecord, 'status'>): FeeRecord['status'] => {
  if (record.totalBalance <= 0) {
    return 'Paid';
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dueDate = new Date(record.dueDate);
  dueDate.setHours(0, 0, 0, 0);

  if (dueDate < today) {
    return 'Overdue';
  }
  return 'Pending';
};

type StudentWithFees = {
    student: Student;
    feeRecord: FeeRecord;
}

export default function FeeRemindersPage() {
  const { toast } = useToast();
  const [isScheduleDialogOpen, setIsScheduleDialogOpen] = useState(false);
  
  const studentsWithOutstandingFees = useMemo((): StudentWithFees[] => {
    return getMockData().students
      .map((student: Student) => {
        const feeRecord = getFeeRecordForStudent(student);
        const status = getFeeStatus(feeRecord);
        return { student, feeRecord: {...feeRecord, status} };
      })
      .filter(({ feeRecord }: { feeRecord: FeeRecord }) => feeRecord.totalBalance > 0)
      .sort((a: StudentWithFees, b: StudentWithFees) => a.feeRecord.dueDate.localeCompare(b.feeRecord.dueDate));
  }, []);

  const handleSendReminder = (student: Student) => {
    toast({
      title: 'Reminder Sent!',
      description: `A fee reminder has been sent to ${student.name}.`,
    });
  };

  const handleSendAllReminders = () => {
    if (studentsWithOutstandingFees.length === 0) {
        toast({
            variant: 'destructive',
            title: 'No Reminders to Send',
            description: 'All students have paid their dues.',
        });
        return;
    }
    studentsWithOutstandingFees.forEach(item => {
        console.log(`Sending reminder to ${item.student.name}`);
    });
    toast({
      title: 'All Reminders Sent!',
      description: `Fee reminders have been sent to ${studentsWithOutstandingFees.length} students.`,
    });
  };

  const handleScheduleReminders = (scheduleDate: Date, daysBefore: number) => {
    toast({
      title: 'Reminders Scheduled!',
      description: `Reminders will be sent on ${format(scheduleDate, 'PPP')} for dues within ${daysBefore} days.`,
    });
    setIsScheduleDialogOpen(false);
  };

  return (
    <>
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
            <h1 className="font-headline text-3xl font-bold">Outstanding Dues & Reminders</h1>
            <p className="text-muted-foreground">View students with pending payments and send or schedule reminders.</p>
        </div>
        <Button variant="outline" asChild>
          <Link href="/admin/fees">
            <ArrowLeft className="mr-2" />
            Back to Fees Management
          </Link>
        </Button>
      </div>
      
      <Card>
        <CardHeader>
            <div className="flex items-center justify-between">
                <div>
                    <CardTitle>Students with Outstanding Fees</CardTitle>
                    <CardDescription>
                        A total of {studentsWithOutstandingFees.length} students have outstanding payments.
                    </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" onClick={() => setIsScheduleDialogOpen(true)}>
                        <CalendarPlus className="mr-2" />
                        Schedule Reminders
                    </Button>
                    <Button onClick={handleSendAllReminders}>
                        <Send className="mr-2" />
                        Send Reminder to All
                    </Button>
                </div>
            </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student Name</TableHead>
                <TableHead>Class & Section</TableHead>
                <TableHead>Outstanding Balance</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {studentsWithOutstandingFees.map(({ student, feeRecord }) => (
                <TableRow key={student.id}>
                  <TableCell className="font-medium">{student.name}</TableCell>
                  <TableCell>Class {student.class} - {student.section}</TableCell>
                  <TableCell>₹{feeRecord.totalBalance.toLocaleString()}</TableCell>
                  <TableCell>{new Date(feeRecord.dueDate + 'T00:00:00').toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        feeRecord.status === 'Overdue' ? 'destructive' : 'secondary'
                      }
                    >
                      {feeRecord.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="outline" size="sm" onClick={() => handleSendReminder(student)}>
                      <BellRing className="mr-2 h-4 w-4" />
                      Send Reminder
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {studentsWithOutstandingFees.length === 0 && (
            <div className="p-8 text-center text-muted-foreground">
              No outstanding dues. All payments are up to date!
            </div>
          )}
        </CardContent>
      </Card>
    </div>
    <ScheduleReminderDialog
      isOpen={isScheduleDialogOpen}
      onOpenChange={setIsScheduleDialogOpen}
      onSchedule={handleScheduleReminders}
    />
    </>
  );
}

    