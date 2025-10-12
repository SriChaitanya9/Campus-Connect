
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
import type { Student, FeeRecord } from '@/lib/types';
import { IndianRupee } from 'lucide-react';

interface RecordPaymentDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  student: Student | null;
  feeRecord: FeeRecord | null;
  onPaymentRecorded: (studentId: string, amount: number) => void;
}

export function RecordPaymentDialog({
  isOpen,
  onOpenChange,
  student,
  feeRecord,
  onPaymentRecorded,
}: RecordPaymentDialogProps) {
  const [amount, setAmount] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen && feeRecord) {
      setAmount(String(feeRecord.balance));
    }
    if(!isOpen) {
      setAmount('');
    }
  }, [isOpen, feeRecord]);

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

    onPaymentRecorded(student.id, paymentAmount);
    toast({
      title: 'Payment Recorded',
      description: `₹${paymentAmount} recorded for ${student.name}.`,
    });
    onOpenChange(false);
  };

  if (!student || !feeRecord) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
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
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" onClick={handleSubmit}>Confirm Payment</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
