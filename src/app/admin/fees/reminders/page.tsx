
'use client';

import { useState, useMemo } from 'react';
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
import { BellRing, ArrowLeft, Send, Calendar as CalendarIcon, X } from 'lucide-react';
import { mockStudents, getFeeRecordForStudent } from '@/lib/mock-data';
import { Badge } from '@/components/ui/badge';
import type { Student, FeeRecord } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format, isBefore, isEqual } from 'date-fns';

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
  const [filterDate, setFilterDate] = useState<Date | undefined>(undefined);
  
  const studentsWithOutstandingFees = useMemo((): StudentWithFees[] => {
    let outstanding = mockStudents
      .map(student => {
        const feeRecord = getFeeRecordForStudent(student);
        const status = getFeeStatus(feeRecord);
        return { student, feeRecord: {...feeRecord, status} };
      })
      .filter(({ feeRecord }) => feeRecord.totalBalance > 0);

    if (filterDate) {
        outstanding = outstanding.filter(({ feeRecord }) => {
            const dueDate = new Date(feeRecord.dueDate + 'T00:00:00');
            return isBefore(dueDate, filterDate) || isEqual(dueDate, filterDate);
        });
    }

    return outstanding.sort((a, b) => a.feeRecord.dueDate.localeCompare(b.feeRecord.dueDate));
  }, [filterDate]);

  const handleSendReminder = (student: Student) => {
    toast({
      title: 'Reminder Sent!',
      description: `A fee reminder has been sent to ${student.name}.`,
    });
  };

  const handleSendAllFilteredReminders = () => {
    if (studentsWithOutstandingFees.length === 0) {
        toast({
            variant: 'destructive',
            title: 'No Reminders to Send',
            description: 'No students match the current filter.',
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
  
  const handleClearFilter = () => {
    setFilterDate(undefined);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
            <h1 className="font-headline text-3xl font-bold">Outstanding Dues & Reminders</h1>
            <p className="text-muted-foreground">View students with pending payments and send reminders.</p>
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
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <CardTitle>Students with Outstanding Fees</CardTitle>
                    <CardDescription>
                        A total of {studentsWithOutstandingFees.length} students match the current filter.
                    </CardDescription>
                </div>
                 <div className="flex flex-wrap items-center gap-2">
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button variant="outline" className="w-[280px] justify-start text-left font-normal">
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {filterDate ? `Due on or before ${format(filterDate, 'PPP')}` : <span>Filter by due date</span>}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                            <Calendar mode="single" selected={filterDate} onSelect={setFilterDate} initialFocus />
                        </PopoverContent>
                    </Popover>

                    {filterDate && (
                        <Button variant="ghost" size="icon" onClick={handleClearFilter}>
                            <X className="h-4 w-4" />
                            <span className="sr-only">Clear filter</span>
                        </Button>
                    )}

                    <Button onClick={handleSendAllFilteredReminders} disabled={studentsWithOutstandingFees.length === 0}>
                        <Send className="mr-2" />
                        Send Reminder to Filtered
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
              {filterDate 
                ? 'No students found for the selected due date.'
                : 'No outstanding dues. All payments are up to date!'
              }
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
