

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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Filter, FileDown, Printer } from 'lucide-react';
import { mockStudents, mockFeeRecords as defaultFeeRecords } from '@/lib/mock-data';
import { Badge } from '@/components/ui/badge';
import type { Student, FeeRecord } from '@/lib/types';
import { RecordPaymentDialog } from '../record-payment-dialog';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

type FeeStatus = 'Paid' | 'Pending' | 'Overdue';

const getFeeStatus = (record: FeeRecord): FeeStatus => {
  if (record.balance <= 0) {
    return 'Paid';
  }
  // Check if today's date has passed the due date.
  // We compare just the date part, ignoring time.
  const today = new Date();
  today.setHours(0, 0, 0, 0); 
  const dueDate = new Date(record.dueDate);
  dueDate.setHours(0, 0, 0, 0);

  if (dueDate < today) {
    return 'Overdue';
  }
  return 'Pending';
};


export default function FeeCollectionPage() {
  const [feeRecords, setFeeRecords] = useState(defaultFeeRecords.map(r => ({...r, status: getFeeStatus(r)})));
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<{ student: Student; feeRecord: FeeRecord } | null>(null);
  const { toast } = useToast();

  const getFeeRecord = (studentId: string): FeeRecord | undefined => {
    return feeRecords.find(record => record.studentId === studentId);
  };
  
  const filteredStudentsWithFees = useMemo(() => {
    return mockStudents
      .map(student => {
        const feeRecord = getFeeRecord(student.id);
        if (!feeRecord) return null;
        
        return { student, feeRecord };
      })
      .filter((item): item is { student: Student, feeRecord: FeeRecord & { status: FeeStatus } } => 
        item !== null
      )
      .filter(({ student, feeRecord }) => {
        const searchMatch = student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            student.rollNumber.toLowerCase().includes(searchQuery.toLowerCase());
        const statusMatch = statusFilter === 'all' || feeRecord.status.toLowerCase() === statusFilter.toLowerCase();
        return searchMatch && statusMatch;
      });
  }, [searchQuery, statusFilter, feeRecords]);

  const handleOpenPaymentDialog = (student: Student) => {
    const feeRecord = getFeeRecord(student.id);
    if(feeRecord && feeRecord.balance > 0) {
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
          const updatedRecord = {
            ...record,
            paid: newPaid,
            balance: newBalance,
          };
          // Recalculate status immediately
          return {
            ...updatedRecord,
            status: getFeeStatus(updatedRecord)
          };
        }
        return record;
      })
    );
  };
  
  const handleExport = (format: 'csv' | 'pdf') => {
    toast({
      title: `Exporting as ${format.toUpperCase()}`,
      description: `A ${format.toUpperCase()} file with the filtered fee records is being generated.`,
    });
    console.log(`Exporting as ${format}:`, filteredStudentsWithFees);
  };

  return (
    <>
    <div className="space-y-6">
      <h1 className="font-headline text-3xl font-bold">Fee Collection</h1>
      
      <Card>
        <CardHeader>
          <CardTitle>Student Fee Status</CardTitle>
          <CardDescription>
            View student fee details, filter by status, and record payments.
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
             <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">
                  <Filter className="mr-2" />
                  Filter
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Filter by Status</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuRadioGroup value={statusFilter} onValueChange={setStatusFilter}>
                  <DropdownMenuRadioItem value="all">All</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="Paid">Paid</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="Pending">Pending</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="Overdue">Overdue</DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">
                  <FileDown className="mr-2" />
                  Export
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => handleExport('csv')}>Export as CSV</DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleExport('pdf')}>Export as PDF</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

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
                <TableHead>Due Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStudentsWithFees.map(({ student, feeRecord }) => (
                  <TableRow key={student.id}>
                    <TableCell>{student.rollNumber}</TableCell>
                    <TableCell className="font-medium">{student.name}</TableCell>
                    <TableCell>Class {student.class} - {student.section}</TableCell>
                    <TableCell>₹{feeRecord.totalFees.toLocaleString()}</TableCell>
                    <TableCell>₹{feeRecord.paid.toLocaleString()}</TableCell>
                    <TableCell>₹{feeRecord.balance.toLocaleString()}</TableCell>
                    <TableCell>{new Date(feeRecord.dueDate).toLocaleDateString()}</TableCell>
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
                       {feeRecord.status === 'Paid' ? (
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/admin/fees/receipt?studentName=${encodeURIComponent(student.name)}&studentClass=${encodeURIComponent(`Class ${student.class} - ${student.section}`)}&amount=${feeRecord.paid}&date=${encodeURIComponent(new Date(feeRecord.dueDate).toLocaleDateString())}&id=${`TRX${student.id.slice(-4)}`}`} target="_blank">
                            <Printer className="mr-2 h-4 w-4" />
                            Print
                          </Link>
                        </Button>
                      ) : (
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleOpenPaymentDialog(student)}
                        >
                          Record Payment
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
              ))}
            </TableBody>
          </Table>
          {filteredStudentsWithFees.length === 0 && (
            <div className="p-8 text-center text-muted-foreground">
              No students found for the selected criteria.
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
