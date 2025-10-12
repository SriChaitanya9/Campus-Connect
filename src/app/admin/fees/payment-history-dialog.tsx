
'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import type { Student, FeeRecord } from '@/lib/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Printer } from 'lucide-react';

interface PaymentHistoryDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  student: Student | null;
  feeRecord: FeeRecord | null;
}

export function PaymentHistoryDialog({
  isOpen,
  onOpenChange,
  student,
  feeRecord,
}: PaymentHistoryDialogProps) {
  
  if (!student || !feeRecord) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Payment History for {student.name}</DialogTitle>
          <DialogDescription>
            A detailed record of all payments made.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Transaction ID</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Method</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {feeRecord.paymentHistory.map(payment => {
                       const receiptUrl = `/admin/fees/receipt?studentName=${encodeURIComponent(student.name)}&studentClass=${encodeURIComponent(`Class ${student.class} - ${student.section}`)}&amount=${payment.amount}&date=${encodeURIComponent(payment.date)}&id=${payment.id}`;
                      
                       return (
                        <TableRow key={payment.id}>
                            <TableCell className="font-mono text-xs">{payment.id}</TableCell>
                            <TableCell>{new Date(payment.date).toLocaleDateString()}</TableCell>
                            <TableCell><Badge variant="outline">{payment.method}</Badge></TableCell>
                            <TableCell className="text-right font-medium">₹{payment.amount.toLocaleString()}</TableCell>
                            <TableCell className="text-right">
                                <Button variant="outline" size="sm" asChild>
                                  <Link href={receiptUrl} target="_blank">
                                    <Printer className="mr-2 h-4 w-4" />
                                    Print
                                  </Link>
                                </Button>
                            </TableCell>
                        </TableRow>
                       )
                    })}
                </TableBody>
            </Table>
            {feeRecord.paymentHistory.length === 0 && (
                <div className="text-center p-8 text-muted-foreground">
                    No payment history found.
                </div>
            )}
        </div>
        <DialogFooter>
          <Button type="button" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
