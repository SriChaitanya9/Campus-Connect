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
import { Search, Filter, FileDown, Printer, History, ArrowUpDown } from 'lucide-react';
import { mockStudents, mockFeeRecords as defaultFeeRecords } from '@/lib/mock-data';
import { Badge } from '@/components/ui/badge';
import type { Student, FeeRecord, Payment, FeeHead } from '@/lib/types';
import { RecordPaymentDialog } from '../record-payment-dialog';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { PaymentHistoryDialog } from '../payment-history-dialog';

type FeeStatus = 'Paid' | 'Pending' | 'Overdue';
type SortKey = 'name' | 'balance' | 'status' | null;
type SortDirection = 'asc' | 'desc';

const getFeeStatus = (record: Omit<FeeRecord, 'status'>, today: Date): FeeStatus => {
  if (record.totalBalance <= 0) {
    return 'Paid';
  }
  const dueDate = new Date(record.dueDate);
  dueDate.setHours(0, 0, 0, 0);

  if (dueDate < today) {
    return 'Overdue';
  }
  return 'Pending';
};


export default function FeeCollectionPage() {
  const [feeRecords, setFeeRecords] = useState<FeeRecord[]>(defaultFeeRecords);
  const [processedFeeRecords, setProcessedFeeRecords] = useState<FeeRecord[]>([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
  const [isHistoryDialogOpen, setIsHistoryDialogOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<{ student: Student; feeRecord: FeeRecord } | null>(null);
  const [sortKey, setSortKey] = useState<SortKey>('status');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  
  const [isHostelFeeEnabled, setIsHostelFeeEnabled] = useState(true);
  const [isBusFeeEnabled, setIsBusFeeEnabled] = useState(false);

  const { toast } = useToast();
  
  useEffect(() => {
    const savedSettings = localStorage.getItem('feeSettings');
    if (savedSettings) {
      const { isHostelFeeEnabled, isBusFeeEnabled } = JSON.parse(savedSettings);
      setIsHostelFeeEnabled(isHostelFeeEnabled);
      setIsBusFeeEnabled(isBusFeeEnabled);
    }
  }, []);

  useEffect(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    setProcessedFeeRecords(
      feeRecords.map(r => ({ ...r, status: getFeeStatus(r, today) }))
    );
  }, [feeRecords]);


  const getFeeRecord = (studentId: string): FeeRecord | undefined => {
    return processedFeeRecords.find(record => record.studentId === studentId);
  };
  
  const sortedAndFilteredStudentsWithFees = useMemo(() => {
    let filtered = mockStudents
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

    if (sortKey) {
      const statusOrder: Record<FeeStatus, number> = { 'Overdue': 0, 'Pending': 1, 'Paid': 2 };

      filtered.sort((a, b) => {
        let compareA, compareB;
        switch (sortKey) {
          case 'name':
            compareA = a.student.name;
            compareB = b.student.name;
            break;
          case 'balance':
            compareA = a.feeRecord.totalBalance;
            compareB = b.feeRecord.totalBalance;
            break;
          case 'status':
            compareA = statusOrder[a.feeRecord.status];
            compareB = statusOrder[b.feeRecord.status];
            break;
          default:
            return 0;
        }

        if (compareA < compareB) {
          return sortDirection === 'asc' ? -1 : 1;
        }
        if (compareA > compareB) {
          return sortDirection === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }

    return filtered;
  }, [searchQuery, statusFilter, processedFeeRecords, sortKey, sortDirection]);

  const handleOpenPaymentDialog = (student: Student) => {
    const feeRecord = getFeeRecord(student.id);
    if(feeRecord && feeRecord.totalBalance > 0) {
      setSelectedStudent({ student, feeRecord });
      setIsPaymentDialogOpen(true);
    }
  };
  
  const handleOpenHistoryDialog = (student: Student) => {
    const feeRecord = getFeeRecord(student.id);
    if(feeRecord) {
      setSelectedStudent({ student, feeRecord });
      setIsHistoryDialogOpen(true);
    }
  }

  const handlePaymentRecorded = (studentId: string, payment: Payment) => {
    setFeeRecords(prevRecords => 
      prevRecords.map(record => {
        if (record.studentId === studentId) {
          const newBreakdown = record.feeBreakdown.map(head => {
            if (head.name === payment.for) {
              const newPaid = head.paid + payment.amount;
              return { ...head, paid: newPaid, balance: head.total - newPaid };
            }
            return head;
          });
          
          const newTotalPaid = newBreakdown.reduce((acc, head) => acc + head.paid, 0);
          const newTotalBalance = record.totalFees - newTotalPaid;

          const updatedRecord = {
            ...record,
            feeBreakdown: newBreakdown,
            totalPaid: newTotalPaid,
            totalBalance: newTotalBalance,
            paymentHistory: [...record.paymentHistory, payment],
          };
          const today = new Date();
          today.setHours(0,0,0,0);
          return {
            ...updatedRecord,
            status: getFeeStatus(updatedRecord, today)
          };
        }
        return record;
      })
    );
  };
  
  const handlePaymentReverted = (studentId: string, payment: Payment) => {
    setFeeRecords(prevRecords =>
      prevRecords.map(record => {
        if (record.studentId === studentId) {
            const newBreakdown = record.feeBreakdown.map(head => {
                if (head.name === payment.for) {
                    const newPaid = head.paid - payment.amount;
                    return { ...head, paid: newPaid, balance: head.total - newPaid };
                }
                return head;
            });
            const newTotalPaid = newBreakdown.reduce((acc, head) => acc + head.paid, 0);
            const newTotalBalance = record.totalFees - newTotalPaid;
            
            const updatedRecord = {
                ...record,
                feeBreakdown: newBreakdown,
                totalPaid: newTotalPaid,
                totalBalance: newTotalBalance,
                paymentHistory: record.paymentHistory.filter(p => p.id !== payment.id),
            };
            const today = new Date();
            today.setHours(0,0,0,0);
            return {
                ...updatedRecord,
                status: getFeeStatus(updatedRecord, today),
            };
        }
        return record;
      })
    );

    if (selectedStudent?.student.id === studentId) {
       const feeRecord = feeRecords.find(r => r.studentId === studentId);
       if (feeRecord) {
            const newBreakdown = feeRecord.feeBreakdown.map(head => {
                if (head.name === payment.for) {
                    const newPaid = head.paid - payment.amount;
                    return { ...head, paid: newPaid, balance: head.total - newPaid };
                }
                return head;
            });
            const newTotalPaid = newBreakdown.reduce((acc, head) => acc + head.paid, 0);
            const newTotalBalance = feeRecord.totalFees - newTotalPaid;
            
            const updatedFeeRecord = {
                ...feeRecord,
                feeBreakdown: newBreakdown,
                totalPaid: newTotalPaid,
                totalBalance: newTotalBalance,
                paymentHistory: feeRecord.paymentHistory.filter(p => p.id !== payment.id),
            };
            const today = new Date();
            today.setHours(0,0,0,0);
            setSelectedStudent({
                student: selectedStudent.student,
                feeRecord: {
                    ...updatedFeeRecord,
                    status: getFeeStatus(updatedFeeRecord, today)
                }
            })
       }
    }


    toast({
      title: 'Payment Reverted',
      description: `Transaction ${payment.id} has been reverted.`,
    });
  };

  const handleExport = (format: 'csv' | 'pdf') => {
    toast({
      title: `Exporting as ${format.toUpperCase()}`,
      description: `A ${format.toUpperCase()} file with the filtered fee records is being generated.`,
    });
    console.log(`Exporting as ${format}:`, sortedAndFilteredStudentsWithFees);
  };

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDirection('asc');
    }
  };
  
  const SortableHeader = ({ sortKey: key, children }: { sortKey: SortKey, children: React.ReactNode }) => (
    <TableHead onClick={() => handleSort(key)}>
      <Button variant="ghost" className="pl-0">
        {children}
        {sortKey === key && <ArrowUpDown className="ml-2 h-4 w-4" />}
      </Button>
    </TableHead>
  );

  return (
    <>
    <div className="space-y-6">
      <h1 className="font-headline text-3xl font-bold">Fee Collection</h1>
      
      <Card>
        <CardHeader>
          <CardTitle>Student Fee Status</CardTitle>
          <CardDescription>
            View student fee details, sort by columns, filter by status, and record payments.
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
                <SortableHeader sortKey="name">Student Name</SortableHeader>
                <TableHead>Tuition</TableHead>
                {isHostelFeeEnabled && <TableHead>Hostel</TableHead>}
                {isBusFeeEnabled && <TableHead>Bus</TableHead>}
                <SortableHeader sortKey="balance">Total Balance</SortableHeader>
                <TableHead>Due Date</TableHead>
                <SortableHeader sortKey="status">Status</SortableHeader>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedAndFilteredStudentsWithFees.map(({ student, feeRecord }) => {
                  const lastPayment = feeRecord.paymentHistory[feeRecord.paymentHistory.length - 1];
                  const receiptUrl = lastPayment ? `/admin/fees/receipt?studentName=${encodeURIComponent(student.name)}&studentClass=${encodeURIComponent(`Class ${student.class} - ${student.section}`)}&amount=${lastPayment.amount}&date=${lastPayment.date}&id=${lastPayment.id}&for=${encodeURIComponent(lastPayment.for)}` : '';
                  const findBalance = (name: FeeHead['name']) => feeRecord.feeBreakdown.find(f => f.name === name)?.balance ?? '-';

                  return (
                    <TableRow key={student.id}>
                      <TableCell>{student.rollNumber}</TableCell>
                      <TableCell className="font-medium">{student.name}</TableCell>
                      <TableCell>₹{findBalance('Tuition').toLocaleString()}</TableCell>
                      {isHostelFeeEnabled && <TableCell>{feeRecord.feeBreakdown.some(f => f.name === 'Hostel Fee') ? `₹${findBalance('Hostel Fee').toLocaleString()}` : '-'}</TableCell>}
                      {isBusFeeEnabled && <TableCell>{feeRecord.feeBreakdown.some(f => f.name === 'Bus Fee') ? `₹${findBalance('Bus Fee').toLocaleString()}` : '-'}</TableCell>}
                      <TableCell>₹{feeRecord.totalBalance.toLocaleString()}</TableCell>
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
                        <div className="flex gap-2 justify-end">
                          <Button variant="ghost" size="icon" onClick={() => handleOpenHistoryDialog(student)}>
                            <History className="h-4 w-4" />
                            <span className="sr-only">View Payment History</span>
                          </Button>
                          {feeRecord.status === 'Paid' && lastPayment ? (
                            <Button variant="outline" size="sm" asChild>
                              <Link href={receiptUrl} target="_blank">
                                <Printer className="mr-2 h-4 w-4" />
                                Print
                              </Link>
                            </Button>
                          ) : (
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleOpenPaymentDialog(student)}
                              disabled={feeRecord.totalBalance <= 0}
                            >
                              Record Payment
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  )
              })}
            </TableBody>
          </Table>
          {sortedAndFilteredStudentsWithFees.length === 0 && (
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
          isHostelFeeEnabled={isHostelFeeEnabled}
          isBusFeeEnabled={isBusFeeEnabled}
        />
      )}
      {selectedStudent && (
        <PaymentHistoryDialog
          isOpen={isHistoryDialogOpen}
          onOpenChange={setIsHistoryDialogOpen}
          student={selectedStudent.student}
          feeRecord={selectedStudent.feeRecord}
          onPaymentReverted={handlePaymentReverted}
          isHostelFeeEnabled={isHostelFeeEnabled}
          isBusFeeEnabled={isBusFeeEnabled}
        />
      )}
    </>
  );
}
