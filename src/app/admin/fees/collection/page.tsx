
'use client';

import { useState, useMemo } from 'react';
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
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { mockStudents, mockFeeRecords as defaultFeeRecords } from '@/lib/mock-data';
import { Badge } from '@/components/ui/badge';
import type { Student, FeeRecord } from '@/lib/types';
import { RecordPaymentDialog } from '../record-payment-dialog';
import { cn } from '@/lib/utils';

export default function FeeCollectionPage() {
  const [feeRecords, setFeeRecords] = useState(defaultFeeRecords);
  const [searchQuery, setSearchQuery] = useState('');
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<{ student: Student; feeRecord: FeeRecord } | null>(null);

  const filteredStudents = useMemo(() => {
    return mockStudents.filter(student =>
      student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.rollNumber.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  const getFeeRecord = (studentId: string): FeeRecord | undefined => {
    return feeRecords.find(record => record.studentId === studentId);
  };
  
  const handleOpenPaymentDialog = (student: Student) => {
    const feeRecord = getFeeRecord(student.id);
    if(feeRecord && feeRecord.status !== 'Paid') {
      setSelectedStudent({ student, feeRecord });
      setIsPaymentDialogOpen(true);
    }
  };

  const handlePaymentRecorded = (studentId: string, amount: number) => {
    setFeeRecords(prevRecords => 
      prevRecords.map(record => {
        if (record.studentId === studentId) {
          const newPaid = record.paid + amount;
          const newBalance = record.totalFees - newPaid;
          return {
            ...record,
            paid: newPaid,
            balance: newBalance,
            status: newBalance <= 0 ? 'Paid' : 'Pending',
          };
        }
        return record;
      })
    );
  };

  return (
    <>
    <div className="space-y-6">
      <h1 className="font-headline text-3xl font-bold">Fee Collection</h1>
      
      <Card>
        <CardHeader>
          <CardTitle>Student Fee Status</CardTitle>
          <CardDescription>
            View student fee details and record payments.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-6 flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by student name or roll number..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Roll No.</TableHead>
                <TableHead>Student Name</TableHead>
                <TableHead>Class</TableHead>
                <TableHead>Total Fees</TableHead>
                <TableHead>Amount Paid</TableHead>
                <TableHead>Balance</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStudents.map((student) => {
                const feeRecord = getFeeRecord(student.id);
                if (!feeRecord) return null;

                return (
                  <TableRow key={student.id}>
                    <TableCell>{student.rollNumber}</TableCell>
                    <TableCell className="font-medium">{student.name}</TableCell>
                    <TableCell>Class {student.class} - {student.section}</TableCell>
                    <TableCell>₹{feeRecord.totalFees.toLocaleString()}</TableCell>
                    <TableCell>₹{feeRecord.paid.toLocaleString()}</TableCell>
                    <TableCell>₹{feeRecord.balance.toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          feeRecord.status === 'Paid' ? 'default' :
                          feeRecord.status === 'Overdue' ? 'destructive' :
                          'secondary'
                        }
                        className={cn(feeRecord.status === 'Paid' && 'bg-green-600/80')}
                      >
                        {feeRecord.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button 
                        variant="outline" 
                        size="sm"
                        disabled={feeRecord.status === 'Paid'}
                        onClick={() => handleOpenPaymentDialog(student)}
                      >
                        Record Payment
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          {filteredStudents.length === 0 && (
            <div className="p-8 text-center text-muted-foreground">
              No students found.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
     {selectedStudent && (
        <RecordPaymentDialog
          isOpen={isPaymentDialogOpen}
          onOpenChange={setIsPaymentDialogOpen}
          student={selectedStudent.student}
          feeRecord={selectedStudent.feeRecord}
          onPaymentRecorded={handlePaymentRecorded}
        />
      )}
    </>
  );
}
