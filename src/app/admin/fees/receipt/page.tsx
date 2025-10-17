

'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Bot, FileDown } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from '@/components/ui/table';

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
        }
    }, [transactionDate]);
    
    const amount = Number(amountPaid);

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
                     <div className="text-right">
                        <p className="font-semibold">Receipt #{paymentId}</p>
                        <p className="text-sm text-muted-foreground">Date: {formattedDate || '...'}</p>
                    </div>
                </CardHeader>
                <CardContent className="space-y-6">
                    <Separator />
                    <div className="space-y-2">
                        <h3 className="font-semibold">Billed To</h3>
                         <Table>
                            <TableBody>
                                <TableRow>
                                    <TableHead className="w-1/3">Student Name</TableHead>
                                    <TableCell className="font-semibold">{studentName}</TableCell>
                                </TableRow>
                                <TableRow>
                                    <TableHead>Class</TableHead>
                                    <TableCell>{studentClass}</TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </div>
                    <Separator />
                     <div>
                        <h3 className="font-semibold mb-2">Payment Details</h3>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Description</TableHead>
                                    <TableHead className="text-right">Amount Paid</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                <TableRow>
                                    <TableCell>{`Payment for ${paymentFor}`}</TableCell>
                                    <TableCell className="text-right font-mono">₹{amount.toLocaleString()}</TableCell>
                                </TableRow>
                            </TableBody>
                            <TableFooter>
                                <TableRow>
                                    <TableCell className="font-semibold text-right">Total Paid</TableCell>
                                    <TableCell className="font-semibold text-right font-mono text-lg">₹{amount.toLocaleString()}</TableCell>
                                </TableRow>
                            </TableFooter>
                        </Table>
                    </div>
                </CardContent>
                <CardFooter className="flex-col items-center gap-4 text-center">
                    <p className="text-sm text-muted-foreground">Thank you for your payment!</p>
                    <Button onClick={() => window.print()} className="w-full sm:w-auto print:hidden">
                        <FileDown className="mr-2" />
                        Download PDF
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
