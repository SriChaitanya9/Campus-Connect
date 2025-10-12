'use client';

import { useParams, useRouter } from 'next/navigation';
import { mockStudents as defaultStudents, generateFeeRecords, getFeeRecordForStudent } from '@/lib/mock-data';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { Printer, ArrowLeft, Camera, ArrowRight, Wallet, Bus, BedDouble } from 'lucide-react';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import type { Student, FeeRecord } from '@/lib/types';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';


const DetailItem = ({ label, value }: { label: string; value?: string | null }) => (
  <div className="grid grid-cols-2 items-center">
    <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
    <dd className="text-sm">{value || '-'}</dd>
  </div>
);

const FeeDetailItem = ({ label, value }: { label: string; value: string | number }) => (
    <div className="flex justify-between items-baseline text-sm">
        <p className="text-muted-foreground">{label}</p>
        <p className="font-mono font-semibold">₹{typeof value === 'number' ? value.toLocaleString() : value}</p>
    </div>
);


export default function StudentProfilePage() {
  const { id } = useParams();
  const router = useRouter();
  const { toast } = useToast();

  const [student, setStudent] = useState<Student | undefined>(() => defaultStudents.find((s) => s.id === id));
  const [feeRecord, setFeeRecord] = useState<FeeRecord | undefined>(undefined);
  
  const [isHostelFeeEnabled, setIsHostelFeeEnabled] = useState(true);
  const [isBusFeeEnabled, setIsBusFeeEnabled] = useState(false);

  useEffect(() => {
    const savedSettings = localStorage.getItem('feeSettings');
    if (savedSettings) {
      try {
        const { isHostelFeeEnabled: hostel, isBusFeeEnabled: bus } = JSON.parse(savedSettings);
        setIsHostelFeeEnabled(hostel);
        setIsBusFeeEnabled(bus);
      } catch(e) { console.error(e); }
    }
  }, []);

  useEffect(() => {
    if (student) {
      const record = getFeeRecordForStudent(student);
      setFeeRecord(record);
    }
  }, [student]);

  const updateStudentInMasterList = (updatedStudent: Student) => {
      const studentIndex = defaultStudents.findIndex(s => s.id === updatedStudent.id);
      if(studentIndex !== -1) {
          defaultStudents[studentIndex] = updatedStudent;
      }
  };

  const handlePhotoChange = () => {
    if (!student) return;
    const newAvatarUrl = `https://picsum.photos/seed/${Math.random()}/100/100`;
    const updatedStudent = { ...student, avatar: newAvatarUrl };
    
    setStudent(updatedStudent);
    updateStudentInMasterList(updatedStudent);
  };
  
  const handleFeeOptionChange = (feeType: 'hostel' | 'bus', checked: boolean) => {
    if (!student) return;

    const updatedStudent: Student = {
        ...student,
        fees: {
            ...student.fees,
            [feeType === 'hostel' ? 'isHostelOpted' : 'isBusOpted']: checked,
        }
    };
    
    setStudent(updatedStudent);
    updateStudentInMasterList(updatedStudent);

    toast({
        title: 'Fee Structure Updated',
        description: `${student.name}'s ${feeType} fee status has been changed.`
    });
  }


  if (!student) {
    return (
      <div className="flex h-full items-center justify-center">
        <p>Student not found.</p>
      </div>
    );
  }

  const feeStatus = feeRecord ? (feeRecord.totalBalance <= 0 ? 'Paid' : feeRecord.status) : 'N/A';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between print:hidden">
        <h1 className="font-headline text-3xl font-bold">Student Profile</h1>
        <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => router.back()}>
                <ArrowLeft className="mr-2" />
                Back
            </Button>
            <Button onClick={() => window.print()}>
                <Printer className="mr-2" />
                Print Profile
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
                                <CardTitle>Fee Details</CardTitle>
                                <CardDescription>Financial status and payment records.</CardDescription>
                               </div>
                            </div>
                             {feeRecord && (
                                <Badge
                                    variant={
                                        feeStatus === 'Paid' ? 'default' :
                                        feeStatus === 'Overdue' ? 'destructive' :
                                        'secondary'
                                    }
                                    className={cn('text-sm', feeStatus === 'Paid' && 'bg-green-600/80')}
                                >
                                    {feeStatus}
                                </Badge>
                             )}
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {feeRecord ? (
                            <>
                                <div className="space-y-2 rounded-lg border p-3">
                                    {feeRecord.feeBreakdown.map(head => (
                                        <FeeDetailItem key={head.name} label={`${head.name} Balance`} value={head.balance} />
                                    ))}
                                    <Separator className="my-2" />
                                    <div className="flex justify-between items-baseline text-base font-semibold">
                                        <p>Outstanding Total</p>
                                        <p className="font-mono">₹{feeRecord.totalBalance.toLocaleString()}</p>
                                    </div>
                                </div>
                                 <Button className="w-full print:hidden" asChild>
                                    <Link href="/admin/fees/collection">
                                        Go to Fee Collection <ArrowRight className="ml-2" />
                                    </Link>
                                </Button>
                            </>
                        ) : (
                             <p className="text-sm text-muted-foreground">No fee records found for this student.</p>
                        )}
                    </CardContent>
                </Card>
                <Card className="bg-background/50">
                    <CardHeader>
                        <CardTitle>Fee Structure Settings</CardTitle>
                        <CardDescription>Enable or disable optional fees for this student.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between rounded-lg border p-3">
                            <div className="flex items-center gap-2">
                                <BedDouble className={cn("h-5 w-5", student.fees.isHostelOpted ? 'text-primary' : 'text-muted-foreground')} />
                                <Label htmlFor="hostel-fee-switch" className="font-medium">
                                Hostel Fee Opt-In
                                </Label>
                            </div>
                            <Switch
                                id="hostel-fee-switch"
                                checked={student.fees.isHostelOpted}
                                onCheckedChange={(checked) => handleFeeOptionChange('hostel', checked)}
                                disabled={!isHostelFeeEnabled}
                            />
                        </div>
                        <div className="flex items-center justify-between rounded-lg border p-3">
                            <div className="flex items-center gap-2">
                                <Bus className={cn("h-5 w-5", student.fees.isBusOpted ? 'text-primary' : 'text-muted-foreground')} />
                                <Label htmlFor="bus-fee-switch" className="font-medium">
                                Bus Fee Opt-In
                                </Label>
                            </div>
                            <Switch
                                id="bus-fee-switch"
                                checked={student.fees.isBusOpted}
                                onCheckedChange={(checked) => handleFeeOptionChange('bus', checked)}
                                disabled={!isBusFeeEnabled}
                            />
                        </div>
                        {!isHostelFeeEnabled && !isBusFeeEnabled && <p className="text-xs text-muted-foreground text-center">Master fee modules are disabled in Billing settings.</p>}
                    </CardContent>
                </Card>
            </div>


        </CardContent>
      </Card>
    </div>
  );
}
