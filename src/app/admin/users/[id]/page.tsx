
'use client';

import { useParams, useRouter } from 'next/navigation';
import { getMockData, saveMockData, getFeeRecordForStudent } from '@/lib/mock-data';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { Printer, ArrowLeft, Camera, Wallet, Bus, BedDouble, IndianRupee, History, KeyRound } from 'lucide-react';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import type { Student, FeeRecord } from '@/lib/types';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { PaymentHistoryDialog } from '../../fees/payment-history-dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import Link from 'next/link';


const DetailItem = ({ label, value }: { label: string; value?: string | null }) => (
  <div className="grid grid-cols-2 items-center">
    <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
    <dd className="text-sm">{value || '-'}</dd>
  </div>
);

const FeeEditableItem = ({ label, value, onChange, isModuleEnabled, isOptedIn, onOptInChange, icon }: { label:string; value: string | number; onChange: (value: string) => void; isModuleEnabled: boolean; isOptedIn?: boolean; onOptInChange?: (checked: boolean) => void; icon: React.ReactNode }) => (
    <div className={cn("flex items-center justify-between rounded-lg border p-3", !isModuleEnabled && "opacity-50")}>
        <div className="flex items-center gap-3">
             <div className="text-muted-foreground">{icon}</div>
             <Label htmlFor={`fee-${label.toLowerCase()}`} className="font-medium">{label}</Label>
        </div>
        <div className="flex items-center gap-4">
            <div className="relative">
                <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                    id={`fee-${label.toLowerCase()}`}
                    type="number"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    className="w-32 pl-8 font-mono"
                    disabled={!isModuleEnabled || (onOptInChange !== undefined && isOptedIn === false)}
                />
            </div>
            {onOptInChange && (
                <Switch
                    checked={isOptedIn}
                    onCheckedChange={onOptInChange}
                    disabled={!isModuleEnabled}
                />
            )}
        </div>
    </div>
);


export default function StudentProfilePage() {
  const { id } = useParams();
  const router = useRouter();
  const { toast } = useToast();

  const [student, setStudent] = useState<Student | undefined>(() => getMockData().students.find((s) => s.id === id));
  const [feeRecord, setFeeRecord] = useState<FeeRecord | undefined>(undefined);
  const [editableFees, setEditableFees] = useState({
    tuition: '',
    hostel: '',
    bus: ''
  });
  
  const [isHostelFeeEnabled, setIsHostelFeeEnabled] = useState(true);
  const [isBusFeeEnabled, setIsBusFeeEnabled] = useState(false);
  const [isHistoryDialogOpen, setIsHistoryDialogOpen] = useState(false);

  useEffect(() => {
    const savedSettings = localStorage.getItem('feeSettings');
    if (savedSettings) {
      try {
        const { isHostelFeeEnabled: hostel, isBusFeeEnabled: bus } = JSON.parse(savedSettings);
        setIsHostelFeeEnabled(hostel);
        setIsBusFeeEnabled(bus);
      } catch(e) { console.error(e); }
    }

    const currentStudentData = getMockData().students.find((s) => s.id === id);
    if (!currentStudentData) {
        // If student not found, maybe show a toast and redirect
        toast({
            variant: 'destructive',
            title: 'Student not found',
            description: 'The student you are looking for does not exist.',
        });
        router.push('/admin/users');
    } else {
        setStudent(currentStudentData);
    }
  }, [id, router, toast]);


  useEffect(() => {
    if (student) {
      const record = getFeeRecordForStudent(student);
      setFeeRecord(record);
      setEditableFees({
          tuition: String(student.fees.tuition),
          hostel: String(student.fees.hostel),
          bus: String(student.fees.bus)
      });
    } else {
        setFeeRecord(undefined);
    }
  }, [student]);
  
  const handleSaveFeeChanges = (updatedFees: Student['fees']) => {
    if (!student) return;
  
    const currentData = getMockData();
    const studentIndex = currentData.students.findIndex((s: Student) => s.id === student.id);
    if (studentIndex !== -1) {
        const updatedStudentData = { ...currentData.students[studentIndex], fees: updatedFees };
        currentData.students[studentIndex] = updatedStudentData;
        saveMockData(currentData);
        setStudent(updatedStudentData);
        toast({
            title: 'Fee Structure Saved',
            description: `The fee structure for ${student.name} has been updated.`
        });
    }
  };
  

  const handlePhotoChange = () => {
    if (!student) return;
    const newAvatarUrl = `https://picsum.photos/seed/${Date.now()}/100/100`;
    
    const currentData = getMockData();
    const studentIndex = currentData.students.findIndex((s: Student) => s.id === student.id);
    if(studentIndex !== -1) {
        const updatedStudent = { ...currentData.students[studentIndex], avatar: newAvatarUrl };
        currentData.students[studentIndex] = updatedStudent;
        saveMockData(currentData);
        setStudent(updatedStudent);
    }
  };
  
  const handleFeeOptionChange = (feeType: 'hostel' | 'bus', checked: boolean) => {
    if (!student) return;
    const updatedFees = {
        ...student.fees,
        [feeType === 'hostel' ? 'isHostelOpted' : 'isBusOpted']: checked,
    };
    handleSaveFeeChanges(updatedFees);
  }

  const handleFeeAmountChange = (feeType: 'tuition' | 'hostel' | 'bus', value: string) => {
    if (!student) return;
    
    setEditableFees(prev => ({ ...prev, [feeType]: value }));
  
    const numericValue = Number(value);
    if(!isNaN(numericValue)) {
        const updatedFeesForSave = {
            ...student.fees,
            [feeType]: numericValue,
        }
        handleSaveFeeChanges(updatedFeesForSave);
    }
  };
  
  const handleResetPassword = () => {
    if (!student) return;
    toast({
        title: 'Password Reset Link Sent',
        description: `A password reset link has been sent to ${student.name}.`,
    });
  };

  const handlePaymentReverted = () => {
      if (!student) return;
      const updatedStudent = getMockData().students.find((s) => s.id === id);
      setStudent(updatedStudent);
      if (updatedStudent) {
          setFeeRecord(getFeeRecordForStudent(updatedStudent));
      }
  };

  if (!student) {
    return (
      <div className="flex h-full items-center justify-center p-8">
        <Card className="w-full max-w-md text-center">
            <CardHeader>
                <CardTitle>Loading Student...</CardTitle>
                <CardDescription>Please wait while we fetch the student details.</CardDescription>
            </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <>
    <div className="space-y-6">
      <div className="flex items-center justify-between print:hidden">
        <h1 className="font-headline text-3xl font-bold">Student Profile</h1>
        <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => router.back()}>
                <ArrowLeft className="mr-2" />
                Back
            </Button>
            <Button onClick={handleResetPassword}>
                <KeyRound className="mr-2" />
                Reset Password
            </Button>
        </div>
      </div>
      
      <Card className="print:shadow-none print:border-none print:rounded-none">
        <CardHeader className="flex-col items-start gap-4 sm:flex-row sm:items-center">
          <div className="relative group">
            <Avatar className="h-24 w-24 border-2 border-primary">
                <AvatarImage src={student.avatar} alt={student.name} data-ai-hint="person portrait" />
                <AvatarFallback>{student.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <Button 
                variant="outline"
                size="icon"
                className="absolute bottom-0 right-0 h-8 w-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity bg-background/70 hover:bg-background print:hidden"
                onClick={handlePhotoChange}
            >
                <Camera className="h-4 w-4" />
                <span className="sr-only">Change Photo</span>
            </Button>
          </div>
          <div className="space-y-1">
            <CardTitle className="text-3xl">{student.name}</CardTitle>
            <CardDescription>
              Class {student.class} - Section {student.section} | Roll No: {student.rollNumber}
            </CardDescription>
            <div className="flex flex-wrap gap-2 pt-2">
                <Badge variant="secondary">{student.email}</Badge>
                <Badge variant="outline">{student.gender}</Badge>
                {student.bloodGroup && <Badge variant="outline">Blood Group: {student.bloodGroup}</Badge>}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-8">
            <div>
                <h3 className="mb-4 text-lg font-semibold text-primary">Personal Information</h3>
                <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                    <DetailItem label="First Name" value={student.firstName} />
                    <DetailItem label="Middle Name" value={student.middleName} />
                    <DetailItem label="Last Name" value={student.lastName} />
                    <DetailItem label="Date of Birth" value={new Date(student.dateOfBirth).toLocaleDateString()} />
                    <DetailItem label="Caste" value={student.caste} />
                    <DetailItem label="Sub-caste" value={student.subCaste} />
                </div>
            </div>

            <Separator />
            
            <div>
                <h3 className="mb-4 text-lg font-semibold text-primary">Parent & Contact Information</h3>
                <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                    <DetailItem label="Father's Name" value={student.fatherName} />
                    <DetailItem label="Father's Occupation" value={student.fatherOccupation} />
                    <DetailItem label="Mother's Name" value={student.motherName} />
                    <DetailItem label="Mother's Occupation" value={student.motherOccupation} />
                    <DetailItem label="Parent Contact" value={student.parentContact} />
                    <DetailItem label="Address" value={student.address} />
                </div>
            </div>
            
            <Separator />

            <div className="grid gap-8 md:grid-cols-2">
                <Card className="bg-background/50">
                    <CardHeader>
                        <div className="flex justify-between items-start">
                            <div className="flex items-center gap-2">
                               <Wallet className="h-6 w-6 text-primary"/>
                               <div>
                                <CardTitle>Fee Structure &amp; Settings</CardTitle>
                                <CardDescription>Set optional fees and customize amounts for this student. Changes are saved automatically.</CardDescription>
                               </div>
                            </div>
                             {feeRecord && (
                                <Badge
                                    variant={
                                        feeRecord.totalBalance <= 0 ? 'default' :
                                        feeRecord.status === 'Overdue' ? 'destructive' :
                                        'secondary'
                                    }
                                    className={cn('text-sm', feeRecord.totalBalance <= 0 && 'bg-green-600/80')}
                                >
                                    {feeRecord.totalBalance <= 0 ? 'Paid In Full' : feeRecord.status}
                                </Badge>
                             )}
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-4">
                            <h4 className="font-medium">Fee Amounts & Opt-Ins</h4>
                            <div className="space-y-2">
                                <FeeEditableItem label="Tuition Fee" value={editableFees.tuition} onChange={(v) => handleFeeAmountChange('tuition', v)} isModuleEnabled={true} icon={<IndianRupee />} />
                                <FeeEditableItem label="Hostel Fee" value={editableFees.hostel} onChange={(v) => handleFeeAmountChange('hostel', v)} isModuleEnabled={isHostelFeeEnabled} isOptedIn={student.fees.isHostelOpted} onOptInChange={(c) => handleFeeOptionChange('hostel', c)} icon={<BedDouble />} />
                                <FeeEditableItem label="Bus Fee" value={editableFees.bus} onChange={(v) => handleFeeAmountChange('bus', v)} isModuleEnabled={isBusFeeEnabled} isOptedIn={student.fees.isBusOpted} onOptInChange={(c) => handleFeeOptionChange('bus', c)} icon={<Bus />} />
                            </div>
                            {!isHostelFeeEnabled && !isBusFeeEnabled && <p className="text-xs text-muted-foreground text-center pt-2">Master fee modules for Hostel and Bus are disabled in Billing settings.</p>}
                        </div>

                        {feeRecord && (
                            <div className="space-y-2 rounded-lg border p-4">
                               <h4 className="font-medium mb-2">Calculated Balance</h4>
                                {feeRecord.feeBreakdown.map(head => (
                                    <div key={head.name} className="flex justify-between items-baseline text-sm">
                                        <p className="text-muted-foreground">{head.name} Balance</p>
                                        <p className="font-mono font-semibold">₹{head.balance.toLocaleString()}</p>
                                    </div>
                                ))}
                                <Separator className="my-2" />
                                <div className="flex justify-between items-baseline text-base font-semibold">
                                    <p>Outstanding Total</p>
                                    <p className="font-mono">₹{feeRecord.totalBalance.toLocaleString()}</p>
                                </div>
                            </div>
                        )}

                    </CardContent>
                </Card>

                 <Card className="bg-background/50">
                    <CardHeader>
                        <CardTitle>Recent Payments</CardTitle>
                        <CardDescription>The last few transactions for this student.</CardDescription>
                    </CardHeader>
                    <CardContent>
                       <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>For</TableHead>
                                    <TableHead className="text-right">Amount</TableHead>
                                    <TableHead className="text-right print:hidden">Receipt</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {feeRecord && feeRecord.paymentHistory.slice(-5).reverse().map(payment => {
                                    const receiptUrl = `/admin/fees/receipt?studentName=${encodeURIComponent(student.name)}&studentClass=${encodeURIComponent(`Class ${student.class} - ${student.section}`)}&amount=${payment.amount}&date=${encodeURIComponent(payment.date)}&id=${payment.id}&for=${encodeURIComponent(payment.for)}`;
                                    return (
                                        <TableRow key={payment.id}>
                                            <TableCell>{new Date(payment.date).toLocaleDateString()}</TableCell>
                                            <TableCell><Badge variant="secondary">{payment.for}</Badge></TableCell>
                                            <TableCell className="text-right font-mono">₹{payment.amount.toLocaleString()}</TableCell>
                                            <TableCell className="text-right print:hidden">
                                                <Button variant="ghost" size="icon" asChild>
                                                    <Link href={receiptUrl} target="_blank">
                                                        <Printer className="h-4 w-4" />
                                                    </Link>
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    )
                                })}
                            </TableBody>
                        </Table>
                         {feeRecord && feeRecord.paymentHistory.length === 0 && (
                            <p className="text-center text-sm text-muted-foreground pt-4">No payments recorded yet.</p>
                        )}
                    </CardContent>
                    <CardFooter className="flex-col gap-4 print:hidden">
                         <Button variant="outline" className="w-full" onClick={() => setIsHistoryDialogOpen(true)} disabled={!feeRecord || feeRecord.paymentHistory.length === 0}>
                            <History className="mr-2" />
                            View Full Payment History
                        </Button>
                         <Button className="w-full" onClick={() => window.print()}>
                            <Printer className="mr-2" />
                            Print Overall Statement
                        </Button>
                    </CardFooter>
                 </Card>

            </div>


        </CardContent>
      </Card>
    </div>
    {feeRecord && (
        <PaymentHistoryDialog
            isOpen={isHistoryDialogOpen}
            onOpenChange={setIsHistoryDialogOpen}
            student={student}
            feeRecord={feeRecord}
            onPaymentReverted={handlePaymentReverted}
            isHostelFeeEnabled={isHostelFeeEnabled}
            isBusFeeEnabled={isBusFeeEnabled}
        />
      )}
    </>
  );
}
