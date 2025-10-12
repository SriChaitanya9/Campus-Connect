
'use client';

import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Bot, Printer } from 'lucide-react';
import { Suspense, useState, useEffect } from 'react';

const DetailItem = ({ label, value }: { label: string; value?: string | null }) => (
  <div className="flex justify-between items-baseline">
    <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
    <dd className="text-sm font-semibold text-foreground">{value || '-'}</dd>
  </div>
);

function ReceiptContent() {
    const searchParams = useSearchParams();
    const [formattedDate, setFormattedDate] = useState<string | null>(null);

    const studentName = searchParams.get('studentName');
    const studentClass = searchParams.get('studentClass');
    const amountPaid = searchParams.get('amount');
    const transactionDate = searchParams.get('date');
    const paymentId = searchParams.get('id');
    const paymentFor = searchParams.get('for');

    useEffect(() => {
        if (transactionDate) {
            setFormattedDate(new Date(transactionDate).toLocaleDateString());
        } else {
            setFormattedDate('N/A');
        }
    }, [transactionDate]);


    return (
         <div className="flex min-h-screen flex-col items-center justify-center bg-muted p-4 sm:p-8 print:bg-white print:p-0">
            <Card className="w-full max-w-2xl print:shadow-none print:border-none">
                <CardHeader className="flex-row items-center justify-between">
                    <div className="flex items-center gap-3">
                         <Bot className="h-10 w-10 text-primary" />
                        <div>
                            <CardTitle className="font-headline text-2xl">Payment Receipt</CardTitle>
                            <CardDescription>CampusConnect</CardDescription>
                        </div>
                    </div>
                     <div className="hidden print:block text-right">
                        <p className="font-semibold">Receipt #{paymentId}</p>
                        <p className="text-sm text-muted-foreground">Date: {formattedDate || '...'}</p>
                    </div>
                </CardHeader>
                <CardContent className="space-y-6">
                    <Separator />
                    <div className="space-y-3">
                        <h3 className="font-semibold">Payment Details</h3>
                        <div className="space-y-2">
                            <DetailItem label="Student Name" value={studentName} />
                            <DetailItem label="Class" value={studentClass} />
                            <DetailItem label="Date of Payment" value={formattedDate || '...'} />
                        </div>
                    </div>
                    <Separator />
                    <div className="space-y-2">
                        <div className="flex justify-between items-center">
                            <span className="font-medium">Payment For</span>
                            <span className="font-medium">Amount</span>
                        </div>
                        <Separator />
                        <div className="flex justify-between items-center py-2">
                            <span>{paymentFor}</span>
                            <span>₹{Number(amountPaid).toLocaleString()}</span>
                        </div>
                    </div>
                    <Separator />
                    <div className="flex justify-end">
                        <div className="w-full max-w-xs space-y-2">
                             <div className="flex justify-between font-semibold text-lg">
                                <span>Total Paid</span>
                                <span>₹{Number(amountPaid).toLocaleString()}</span>
                             </div>
                        </div>
                    </div>
                     <Separator />
                </CardContent>
                <CardFooter className="flex-col items-center gap-4 text-center">
                    <p className="text-sm text-muted-foreground">Thank you for your payment!</p>
                    <Button onClick={() => window.print()} className="w-full sm:w-auto print:hidden">
                        <Printer className="mr-2" />
                        Print Receipt
                    </Button>
                </CardFooter>
            </Card>
        </div>
    )
}

export default function ReceiptPage() {
  return (
    <Suspense fallback={<div>Loading receipt...</div>}>
      <ReceiptContent />
    </Suspense>
  );
}
