
'use client';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft, IndianRupee, FileDown, CheckCircle, Clock } from 'lucide-react';
import { useState, useEffect } from 'react';
import { getMockData, getFeeRecordForStudent } from '@/lib/mock-data';
import type { Student, FeeRecord, Payment } from '@/lib/types';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export default function StudentFeesPage() {
  const [currentUser, setCurrentUser] = useState<Student | null>(null);
  const [feeRecord, setFeeRecord] = useState<FeeRecord | null>(null);

  useEffect(() => {
    const data = getMockData();
    const loggedInUserStr = localStorage.getItem('loggedInUser');
    let student: Student | undefined;

    if (loggedInUserStr) {
      try {
        const { id } = JSON.parse(loggedInUserStr);
        student = data.students.find(s => s.id === id);
      } catch (e) {
        console.error("Failed to parse loggedInUser", e);
      }
    }
    
    if (!student) {
      student = data.students[0];
    }
    
    setCurrentUser(student);
    if (student) {
      setFeeRecord(getFeeRecordForStudent(student));
    }
  }, []);
  
  if (!currentUser || !feeRecord) {
    return <div>Loading fee details...</div>;
  }

  const isPaid = feeRecord.totalBalance <= 0;

  return (
    <div className="space-y-6">
       <div className="flex items-center justify-between">
        <h1 className="font-headline text-3xl font-bold">My Fee Details</h1>
         <Button variant="outline" asChild>
            <Link href="/student/dashboard">
              <ArrowLeft className="mr-2" />
              Back to Dashboard
            </Link>
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Payment History</CardTitle>
              <CardDescription>A record of all your past payments.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>For</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead className="text-right">Receipt</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {feeRecord.paymentHistory.map((payment) => {
                    const receiptUrl = `/admin/fees/receipt?studentName=${encodeURIComponent(currentUser.name)}&studentClass=${encodeURIComponent(`Class ${currentUser.class} - ${currentUser.section}`)}&amount=${payment.amount}&date=${encodeURIComponent(payment.date)}&id=${payment.id}&for=${encodeURIComponent(payment.for)}`;
                    return (
                        <TableRow key={payment.id}>
                            <TableCell>{new Date(payment.date).toLocaleDateString()}</TableCell>
                            <TableCell><Badge variant="outline">{payment.for}</Badge></TableCell>
                            <TableCell className="font-medium">₹{payment.amount.toLocaleString()}</TableCell>
                            <TableCell className="text-right">
                                <Button asChild variant="ghost" size="icon">
                                    <Link href={receiptUrl} target="_blank">
                                        <FileDown className="h-4 w-4" />
                                        <span className="sr-only">Download Receipt</span>
                                    </Link>
                                </Button>
                            </TableCell>
                        </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
              {feeRecord.paymentHistory.length === 0 && (
                <div className="p-8 text-center text-muted-foreground">
                    No payments have been recorded yet.
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="sticky top-4">
            <CardHeader>
              <CardTitle>Current Status</CardTitle>
              <div className="flex items-center gap-2 pt-2">
                {isPaid ? (
                  <CheckCircle className="h-6 w-6 text-green-500" />
                ) : (
                  <Clock className="h-6 w-6 text-yellow-500" />
                )}
                <p className="text-lg font-semibold">
                  {isPaid ? 'All Dues Cleared' : 'Pending Payment'}
                </p>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 rounded-lg border bg-muted/30 p-4">
                <p className="text-sm text-muted-foreground">Outstanding Balance</p>
                <p className="text-4xl font-bold">₹{feeRecord.totalBalance.toLocaleString()}</p>
              </div>

              <div className="space-y-3">
                <h4 className="font-medium">Fee Breakdown</h4>
                {feeRecord.feeBreakdown.map(head => (
                  <div key={head.name} className="flex justify-between items-center text-sm">
                    <p className="text-muted-foreground">{head.name}</p>
                    <p className="font-mono">₹{head.balance.toLocaleString()}</p>
                  </div>
                ))}
                <Separator />
                <div className="flex justify-between items-center font-semibold">
                  <p>Total Due</p>
                  <p className="font-mono">₹{feeRecord.totalBalance.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex-col gap-2">
                <Button className="w-full" disabled={isPaid}>Pay Now</Button>
                <p className="text-xs text-muted-foreground">Next due date: {new Date(feeRecord.dueDate).toLocaleDateString()}</p>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
