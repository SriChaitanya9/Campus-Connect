

'use client';

import { useParams, useRouter } from 'next/navigation';
import { mockStudents } from '@/lib/mock-data';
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
import { Printer, ArrowLeft, Camera } from 'lucide-react';
import { useState, useEffect } from 'react';

const DetailItem = ({ label, value }: { label: string; value?: string | null }) => (
  <div className="grid grid-cols-2 items-center">
    <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
    <dd className="text-sm">{value || '-'}</dd>
  </div>
);

export default function StudentProfilePage() {
  const { id } = useParams();
  const router = useRouter();
  // We use local state to manage the student data, allowing for avatar updates.
  const [student, setStudent] = useState(() => mockStudents.find((s) => s.id === id));

  useEffect(() => {
    // If the student data is updated elsewhere, this ensures the component reflects it.
    const updatedStudent = mockStudents.find((s) => s.id === id);
    if (updatedStudent && JSON.stringify(updatedStudent) !== JSON.stringify(student)) {
        setStudent(updatedStudent);
    }
  }, [id, student]);

  if (!student) {
    return (
      <div className="flex h-full items-center justify-center">
        <p>Student not found.</p>
      </div>
    );
  }

  const handlePhotoChange = () => {
    // In a real app, this would open a file picker and upload a new image.
    // For now, we'll just simulate it by getting a new random image.
    const newAvatarUrl = `https://picsum.photos/seed/${Math.random()}/100/100`;
    const updatedStudent = { ...student, avatar: newAvatarUrl };
    
    // Update local state
    setStudent(updatedStudent);
    
    // Update the "master" mock data so changes persist across navigation
    const studentIndex = mockStudents.findIndex(s => s.id === student.id);
    if(studentIndex !== -1) {
        mockStudents[studentIndex] = updatedStudent;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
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
      
      <Card>
        <CardHeader className="flex-col items-start gap-4 sm:flex-row sm:items-center">
          <div className="relative group">
            <Avatar className="h-24 w-24 border-2 border-primary">
                <AvatarImage src={student.avatar} alt={student.name} data-ai-hint="person portrait" />
                <AvatarFallback>{student.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <Button 
                variant="outline"
                size="icon"
                className="absolute bottom-0 right-0 h-8 w-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity bg-background/70 hover:bg-background"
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

             {/* Placeholder for future sections */}
            <div className="grid gap-8 md:grid-cols-2">
                <Card className="bg-background/50">
                    <CardHeader>
                        <CardTitle>Fee Details</CardTitle>
                        <CardDescription>Upcoming and past payment records.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">Fee details will be displayed here.</p>
                    </CardContent>
                </Card>
                <Card className="bg-background/50">
                    <CardHeader>
                        <CardTitle>Marks & Performance</CardTitle>
                        <CardDescription>Recent academic performance.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">Student's marks will be displayed here.</p>
                    </CardContent>
                </Card>
            </div>


        </CardContent>
      </Card>
    </div>
  );
}
