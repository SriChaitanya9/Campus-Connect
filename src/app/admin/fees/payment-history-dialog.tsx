'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import type { Student, FeeRecord, Payment } from '@/lib/types';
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
import { FileDown, Undo2 } from 'lucide-react';

interface PaymentHistoryDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  student: Student | null;
  feeRecord: FeeRecord | null;
  onPaymentReverted: (studentId: string, payment: Payment) => void;
  isHostelFeeEnabled: boolean;
  isBusFeeEnabled: boolean;
}

export function PaymentHistoryDialog({
  isOpen,
  onOpenChange,
  student,
  feeRecord,
  onPaymentReverted,
  isHostelFeeEnabled,
  isBusFeeEnabled,
}: PaymentHistoryDialogProps) {
  
  if (!student || !feeRecord) return null;

  const handleRevert = (payment: Payment) => {
    onPaymentReverted(student.id, payment);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Payment History for {student.name}</DialogTitle>
          <DialogDescription>
            A detailed record of all payments made. You can download receipts or revert incorrect transactions.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Transaction ID</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>For</TableHead>
                        <TableHead>Method</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {feeRecord.paymentHistory.map(payment => {
                       const receiptUrl = `/admin/fees/receipt?studentName=${encodeURIComponent(student.name)}&studentClass=${encodeURIComponent(`Class ${student.class} - ${student.section}`)}&amount=${payment.amount}&date=${encodeURIComponent(payment.date)}&id=${payment.id}&for=${encodeURIComponent(payment.for)}`;
                       
                       const isModuleDisabled = (payment.for === 'Hostel Fee' && !isHostelFeeEnabled) || (payment.for === 'Bus Fee' && !isBusFeeEnabled);

                       return (
                        <TableRow key={payment.id}>
                            <TableCell className="font-mono text-xs">{payment.id}</TableCell>
                            <TableCell>{new Date(payment.date).toLocaleDateString()}</TableCell>
                            <TableCell>
                                <div className="flex items-center gap-2">
                                  <Badge>{payment.for}</Badge>
                                  {isModuleDisabled && <Badge variant="outline">Disabled</Badge>}
                                </div>
                            </TableCell>
                            <TableCell><Badge variant="outline">{payment.method}</Badge></TableCell>
                            <TableCell className="text-right font-medium">₹{payment.amount.toLocaleString()}</TableCell>
                            <TableCell className="text-right">
                               <div className="flex gap-2 justify-end">
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive-foreground hover:bg-destructive/90">
                                      <Undo2 className="h-4 w-4" />
                                      <span className="sr-only">Revert Transaction</span>
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>Are you sure you want to revert this transaction?</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        This will permanently delete the payment of <span className="font-semibold text-foreground">₹{payment.amount.toLocaleString()}</span> for {payment.for} made on {new Date(payment.date).toLocaleDateString()}. This action cannot be undone.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                                      <AlertDialogAction onClick={() => handleRevert(payment)}>Confirm Revert</AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>

                                <Button variant="outline" size="sm" asChild>
                                  <Link href={receiptUrl} target="_blank">
                                    <FileDown className="mr-2 h-4 w-4" />
                                    PDF
                                  </Link>
                                </Button>
                               </div>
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
