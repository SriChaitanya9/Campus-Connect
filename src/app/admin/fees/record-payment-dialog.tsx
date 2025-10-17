'use client';

import { useState, useEffect, useMemo } from 'react';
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
import type { Student, FeeRecord, Payment, FeeHead } from '@/lib/types';
import { IndianRupee, CheckCircle, FileDown } from 'lucide-react';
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
  isHostelFeeEnabled: boolean;
  isBusFeeEnabled: boolean;
}

export function RecordPaymentDialog({
  isOpen,
  onOpenChange,
  student,
  feeRecord,
  onPaymentRecorded,
  isHostelFeeEnabled,
  isBusFeeEnabled,
}: RecordPaymentDialogProps) {
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<Payment['method']>('Cash');
  const [paymentFor, setPaymentFor] = useState<FeeHead['name'] | ''>('');
  const [paymentSuccessful, setPaymentSuccessful] = useState(false);
  const [lastPayment, setLastPayment] = useState<Payment | null>(null);
  const { toast } = useToast();

  const outstandingFeeHeads = useMemo(() => {
    if (!feeRecord || !student) return [];
    return feeRecord.feeBreakdown.filter(f => {
        if (f.balance <= 0) return false;
        if (f.name === 'Tuition') return true;
        if (f.name === 'Hostel Fee' && isHostelFeeEnabled && student.fees.isHostelOpted) return true;
        if (f.name === 'Bus Fee' && isBusFeeEnabled && student.fees.isBusOpted) return true;
        return false;
    });
  }, [feeRecord, student, isHostelFeeEnabled, isBusFeeEnabled]);


  useEffect(() => {
    if (isOpen && !paymentSuccessful) {
      // Reset state when dialog opens
      setPaymentMethod('Cash');
      if (outstandingFeeHeads.length > 0) {
        const firstOutstanding = outstandingFeeHeads[0];
        setPaymentFor(firstOutstanding.name);
        setAmount(String(firstOutstanding.balance));
      } else {
        setPaymentFor('');
        setAmount(String(feeRecord?.totalBalance || ''));
      }
    }
  }, [isOpen, feeRecord, paymentSuccessful, outstandingFeeHeads]);
  
  useEffect(() => {
    // When the selected fee type changes, update the amount to its balance
    if (paymentFor) {
      const selectedFee = outstandingFeeHeads.find(f => f.name === paymentFor);
      if (selectedFee) {
        setAmount(String(selectedFee.balance));
      }
    }
  }, [paymentFor, feeRecord, outstandingFeeHeads]);

  const resetAndClose = () => {
    onOpenChange(false);
    // Delay resetting state to avoid flash of content change
    setTimeout(() => {
        setPaymentSuccessful(false);
        setLastPayment(null);
        setAmount('');
        setPaymentFor('');
    }, 300);
  }

  const handleSubmit = () => {
    if (!student || !feeRecord || !paymentFor) return;
    
    const selectedFee = outstandingFeeHeads.find(f => f.name === paymentFor);
    if (!selectedFee) {
      toast({
        variant: 'destructive',
        title: 'Invalid Fee Category',
        description: `This student does not have an outstanding balance for ${paymentFor}.`,
      });
      return;
    }

    const paymentAmount = parseFloat(amount);
    if (isNaN(paymentAmount) || paymentAmount <= 0 || paymentAmount > selectedFee.balance) {
      toast({
        variant: 'destructive',
        title: 'Invalid Amount',
        description: `Please enter a valid amount for ${selectedFee.name}, up to ₹${selectedFee.balance.toLocaleString()}.`,
      });
      return;
    }
    
    const paymentDetails: Payment = {
      amount: paymentAmount,
      date: new Date().toISOString(),
      id: `TRX${Date.now()}`,
      method: paymentMethod,
      for: paymentFor,
    }

    onPaymentRecorded(student.id, paymentDetails);
    setLastPayment(paymentDetails);
    setPaymentSuccessful(true);
    
    toast({
      title: 'Payment Recorded',
      description: `₹${paymentAmount} recorded for ${student.name} towards ${paymentFor}.`,
    });
  };

  if (!student || !feeRecord) return null;

  const receiptUrl = lastPayment ? `/admin/fees/receipt?studentName=${encodeURIComponent(student.name)}&studentClass=${encodeURIComponent(`Class ${student.class} - ${student.section}`)}&amount=${lastPayment.amount}&date=${encodeURIComponent(lastPayment.date)}&id=${lastPayment.id}&for=${encodeURIComponent(lastPayment.for)}` : '';

  return (
    <Dialog open={isOpen} onOpenChange={resetAndClose}>
      <DialogContent>
        {!paymentSuccessful ? (
          <>
            <DialogHeader>
              <DialogTitle>Record Payment for {student.name}</DialogTitle>
              <DialogDescription>
                Total Due: ₹{feeRecord.totalBalance.toLocaleString()}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
               <div className="space-y-2">
                <Label htmlFor="payment-for">Payment For</Label>
                <Select onValueChange={(value: FeeHead['name']) => setPaymentFor(value)} value={paymentFor}>
                  <SelectTrigger id="payment-for" disabled={outstandingFeeHeads.length === 0}>
                    <SelectValue placeholder="Select fee type" />
                  </SelectTrigger>
                  <SelectContent>
                    {outstandingFeeHeads.map(head => (
                      <SelectItem key={head.name} value={head.name}>{head.name} (Balance: ₹{head.balance.toLocaleString()})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                 {outstandingFeeHeads.length === 0 && feeRecord.totalBalance > 0 && <p className="text-xs text-muted-foreground">All individual fee heads settled. This payment will go against the total balance.</p>}
                 {feeRecord.totalBalance <= 0 && <p className="text-xs text-green-500">All dues are cleared.</p>}
              </div>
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
                    disabled={!paymentFor}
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
              <Button type="button" onClick={handleSubmit} disabled={!paymentFor || outstandingFeeHeads.length === 0}>Confirm Payment</Button>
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
                    A payment of ₹{lastPayment?.amount.toLocaleString()} for {student.name} towards {lastPayment?.for} has been recorded.
                </DialogDescription>
            </DialogHeader>
             <div className="py-4">
                <p className="text-sm text-muted-foreground">
                    You can now download a PDF receipt for this transaction.
                </p>
             </div>
            <DialogFooter className="sm:justify-between">
                <Button type="button" variant="ghost" onClick={resetAndClose}>
                  Close
                </Button>
                <Button asChild>
                    <Link href={receiptUrl} target="_blank">
                        <FileDown className="mr-2" />
                        Download PDF
                    </Link>
                </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
