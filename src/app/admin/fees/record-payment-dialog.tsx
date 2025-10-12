'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import type { Student, FeeRecord, Payment } from '@/lib/types';
import { IndianRupee, CheckCircle, Printer } from 'lucide-react';
import Link from 'next/link';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface RecordPaymentDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  student: Student | null;
  feeRecord: FeeRecord | null;
  onPaymentRecorded: (studentId: string, payment: Payment) => void;
}

export function RecordPaymentDialog({
  isOpen,
  onOpenChange,
  student,
  feeRecord,
  onPaymentRecorded,
}: RecordPaymentDialogProps) {
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<Payment['method']>('Cash');
  const [paymentSuccessful, setPaymentSuccessful] = useState(false);
  const [lastPayment, setLastPayment] = useState<Payment | null>(null);
  const { toast } = useToast();

  const resetAndClose = () => {
    onOpenChange(false);
    setTimeout(() => {
        setPaymentSuccessful(false);
        setAmount('');
        setLastPayment(null);
        setPaymentMethod('Cash');
    }, 300);
  }

  useEffect(() => {
    if (isOpen && !paymentSuccessful && feeRecord) {
      setAmount(String(feeRecord.balance));
    }
  }, [isOpen, feeRecord, paymentSuccessful]);

  const handleSubmit = () => {
    if (!student || !feeRecord) return;
    
    const paymentAmount = parseFloat(amount);
    if (isNaN(paymentAmount) || paymentAmount <= 0 || paymentAmount > feeRecord.balance) {
      toast({
        variant: 'destructive',
        title: 'Invalid Amount',
        description: `Please enter a valid amount between 1 and ${feeRecord.balance}.`,
      });
      return;
    }
    
    const paymentDetails: Payment = {
      amount: paymentAmount,
      date: new Date().toISOString(),
      id: `TRX${Date.now()}`,
      method: paymentMethod,
    }

    onPaymentRecorded(student.id, paymentDetails);
    setLastPayment(paymentDetails);
    setPaymentSuccessful(true);
    
    toast({
      title: 'Payment Recorded',
      description: `₹${paymentAmount} recorded for ${student.name}.`,
    });
  };

  if (!student || !feeRecord) return null;

  const receiptUrl = lastPayment ? `/admin/fees/receipt?studentName=${encodeURIComponent(student.name)}&studentClass=${encodeURIComponent(`Class ${student.class} - ${student.section}`)}&amount=${lastPayment.amount}&date=${encodeURIComponent(new Date(lastPayment.date).toLocaleDateString())}&id=${lastPayment.id}` : '';

  return (
    <Dialog open={isOpen} onOpenChange={resetAndClose}>
      <DialogContent>
        {!paymentSuccessful ? (
          <>
            <DialogHeader>
              <DialogTitle>Record Payment for {student.name}</DialogTitle>
              <DialogDescription>
                Total Due: ₹{feeRecord.balance.toLocaleString()}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="payment-amount">Payment Amount</Label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="payment-amount"
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Enter amount being paid"
                    className="pl-9"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="payment-method">Payment Method</Label>
                <Select onValueChange={(value: Payment['method']) => setPaymentMethod(value)} defaultValue={paymentMethod}>
                  <SelectTrigger id="payment-method">
                    <SelectValue placeholder="Select method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Cash">Cash</SelectItem>
                    <SelectItem value="Card">Card</SelectItem>
                    <SelectItem value="Online">Online</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={resetAndClose}>
                Cancel
              </Button>
              <Button type="button" onClick={handleSubmit}>Confirm Payment</Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                    <CheckCircle className="h-6 w-6 text-green-500" />
                    <span>Payment Recorded Successfully</span>
                </DialogTitle>
                <DialogDescription>
                    A payment of ₹{lastPayment?.amount.toLocaleString()} for {student.name} has been recorded.
                </DialogDescription>
            </DialogHeader>
             <div className="py-4">
                <p className="text-sm text-muted-foreground">
                    You can now print a receipt for this transaction.
                </p>
             </div>
            <DialogFooter className="sm:justify-between">
                <Button type="button" variant="ghost" onClick={resetAndClose}>
                  Close
                </Button>
                <Button asChild>
                    <Link href={receiptUrl} target="_blank">
                        <Printer className="mr-2" />
                        Print Receipt
                    </Link>
                </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}