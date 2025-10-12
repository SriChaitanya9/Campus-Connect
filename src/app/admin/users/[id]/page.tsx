'use client';

import { useParams, useRouter } from 'next/navigation';
import { mockStudents as defaultStudents, getFeeRecordForStudent } from '@/lib/mock-data';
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
import { Printer, ArrowLeft, Camera, Wallet, Bus, BedDouble, Save, IndianRupee } from 'lucide-react';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import type { Student, FeeRecord } from '@/lib/types';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';


const DetailItem = ({ label, value }: { label: string; value?: string | null }) => (
  <div className="grid grid-cols-2 items-center">
    <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
    <dd className="text-sm">{value || '-'}</dd>
  </div>
);

const FeeEditableItem = ({ label, value, onChange, isModuleEnabled, isOptedIn }: { label: string; value: number; onChange: (value: number) => void; isModuleEnabled: boolean; isOptedIn?: boolean }) => (
    <div className={cn("flex justify-between items-center", (!isModuleEnabled || isOptedIn === false) && "opacity-50")}>
        <Label htmlFor={`fee-${label.toLowerCase()}`} className="text-muted-foreground">{label}</Label>
        <div className="relative">
            <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
                id={`fee-${label.toLowerCase()}`}
                type="number"
                value={value}
                onChange={(e) => onChange(Number(e.target.value))}
                className="w-32 pl-8 font-mono"
                disabled={!isModuleEnabled || isOptedIn === false}
            />
        </div>
    </div>
);


export default function StudentProfilePage() {
  const { id } = useParams();
  const router = useRouter();
  const { toast } = useToast();

  // The student state from the mock data list
  const [student, setStudent] = useState<Student | undefined>(() => defaultStudents.find((s) => s.id === id));
  // A local copy of the student's fees for editing, to avoid changing the main state until saved
  const [editableFees, setEditableFees] = useState(student?.fees);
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
      setEditableFees(student.fees); // Sync editable fees when student data changes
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
    if (!student || !editableFees) return;

    const updatedEditableFees = {
        ...editableFees,
        [feeType === 'hostel' ? 'isHostelOpted' : 'isBusOpted']: checked,
    };
    setEditableFees(updatedEditableFees);
  }

  const handleFeeAmountChange = (feeType: 'tuition' | 'hostel' | 'bus', value: number) => {
      if (!editableFees) return;
      setEditableFees({
          ...editableFees,
          [feeType]: value,
      });
  };

  const handleSaveFeeChanges = () => {
      if (!student || !editableFees) return;

      const updatedStudent: Student = { ...student, fees: editableFees };
      setStudent(updatedStudent);
      updateStudentInMasterList(updatedStudent);

      toast({
          title: 'Fee Structure Saved',
          description: `The fee structure for ${student.name} has been updated.`
      });
  }


  if (!student || !editableFees) {
    return (
      <div className="flex h-full items-center justify-center">
        <p>Student not found.</p>
      </div>
    );
  }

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

            <div className="grid gap-8 md:grid-cols-1">
                <Card className="bg-background/50">
                    <CardHeader>
                        <div className="flex justify-between items-start">
                            <div className="flex items-center gap-2">
                               <Wallet className="h-6 w-6 text-primary"/>
                               <div>
                                <CardTitle>Fee Structure &amp; Settings</CardTitle>
                                <CardDescription>Set optional fees and customize amounts for this student.</CardDescription>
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
                                    {feeRecord.totalBalance <= 0 ? 'Paid' : feeRecord.status}
                                </Badge>
                             )}
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                             <div className="space-y-4 rounded-lg border p-4">
                                <h4 className="font-medium">Fee Amounts</h4>
                                 <FeeEditableItem label="Tuition Fee" value={editableFees.tuition} onChange={(v) => handleFeeAmountChange('tuition', v)} isModuleEnabled={true} />
                                 <FeeEditableItem label="Hostel Fee" value={editableFees.hostel} onChange={(v) => handleFeeAmountChange('hostel', v)} isModuleEnabled={isHostelFeeEnabled} isOptedIn={editableFees.isHostelOpted} />
                                 <FeeEditableItem label="Bus Fee" value={editableFees.bus} onChange={(v) => handleFeeAmountChange('bus', v)} isModuleEnabled={isBusFeeEnabled} isOptedIn={editableFees.isBusOpted} />
                             </div>
                             <div className="space-y-4">
                                <div className="flex items-center justify-between rounded-lg border p-3">
                                    <div className="flex items-center gap-2">
                                        <BedDouble className={cn("h-5 w-5", editableFees.isHostelOpted ? 'text-primary' : 'text-muted-foreground')} />
                                        <Label htmlFor="hostel-fee-switch" className="font-medium">
                                        Hostel Fee Opt-In
                                        </Label>
                                    </div>
                                    <Switch
                                        id="hostel-fee-switch"
                                        checked={editableFees.isHostelOpted}
                                        onCheckedChange={(checked) => handleFeeOptionChange('hostel', checked)}
                                        disabled={!isHostelFeeEnabled}
                                    />
                                </div>
                                <div className="flex items-center justify-between rounded-lg border p-3">
                                    <div className="flex items-center gap-2">
                                        <Bus className={cn("h-5 w-5", editableFees.isBusOpted ? 'text-primary' : 'text-muted-foreground')} />
                                        <Label htmlFor="bus-fee-switch" className="font-medium">
                                        Bus Fee Opt-In
                                        </Label>
                                    </div>
                                    <Switch
                                        id="bus-fee-switch"
                                        checked={editableFees.isBusOpted}
                                        onCheckedChange={(checked) => handleFeeOptionChange('bus', checked)}
                                        disabled={!isBusFeeEnabled}
                                    />
                                </div>
                                {!isHostelFeeEnabled && !isBusFeeEnabled && <p className="text-xs text-muted-foreground text-center">Master fee modules are disabled in Billing settings.</p>}
                            </div>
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
                    <CardFooter className="border-t px-6 py-4 print:hidden">
                        <Button onClick={handleSaveFeeChanges}>
                            <Save className="mr-2" />
                            Save Fee Changes
                        </Button>
                    </CardFooter>
                </Card>
            </div>


        </CardContent>
      </Card>
    </div>
  );
}
