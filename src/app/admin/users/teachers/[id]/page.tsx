

'use client';

import { useParams, useRouter } from 'next/navigation';
import { mockTeachers, mockPasswordResetRequests } from '@/lib/mock-data';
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
import { Printer, ArrowLeft, Camera, Briefcase, GraduationCap, CalendarDays, IndianRupee, Hash, KeyRound } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';


const DetailItem = ({ label, value, icon }: { label: string; value?: string | number | null; icon: React.ReactNode }) => (
  <div className="flex items-start gap-3">
    <div className="text-muted-foreground">{icon}</div>
    <div>
      <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
      <dd className="text-sm font-semibold">{value || '-'}</dd>
    </div>
  </div>
);

export default function TeacherProfilePage() {
  const { id } = useParams();
  const router = useRouter();
  const { toast } = useToast();
  
  const [teacher, setTeacher] = useState(() => mockTeachers.find((t) => t.id === id));

  useEffect(() => {
    const updatedTeacher = mockTeachers.find((t) => t.id === id);
    if (updatedTeacher && JSON.stringify(updatedTeacher) !== JSON.stringify(teacher)) {
        setTeacher(updatedTeacher);
    }
  }, [id, teacher]);


  if (!teacher) {
    return (
      <div className="flex h-full items-center justify-center">
        <p>Teacher not found.</p>
      </div>
    );
  }

  const handlePhotoChange = () => {
    const newAvatarUrl = `https://picsum.photos/seed/${Math.random()}/100/100`;
    const updatedTeacher = { ...teacher, avatar: newAvatarUrl };
    
    setTeacher(updatedTeacher);
    
    const teacherIndex = mockTeachers.findIndex(t => t.id === teacher.id);
    if(teacherIndex !== -1) {
        mockTeachers[teacherIndex] = updatedTeacher;
    }
  };
  
  const handleResetPassword = () => {
    if (!teacher) return;

    // Simulate resolving the request
    const requestIndex = mockPasswordResetRequests.findIndex(r => r.userId === teacher.id && r.status !== 'Resolved');
    if (requestIndex !== -1) {
        mockPasswordResetRequests[requestIndex].status = 'Resolved';
        console.log(`ADMIN ACTION: Password reset for ${teacher.name} processed and resolved. Request ID: ${mockPasswordResetRequests[requestIndex].id}. Logged for security.`);
        toast({
            title: 'Password Reset Resolved',
            description: `The password reset request for ${teacher.name} has been marked as resolved. A notification link would be sent to the user.`,
        });
    } else {
        // Handle case where admin resets password without a formal request
        console.log(`ADMIN ACTION: Manual password reset for ${teacher.name}. Logged for security.`);
        toast({
            title: 'Password Reset Link Sent',
            description: `A password reset link has been sent to ${teacher.name}.`,
        });
    }
  };


  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-headline text-3xl font-bold">Teacher Profile</h1>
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
      
      <Card>
        <CardHeader className="flex-col items-start gap-4 sm:flex-row sm:items-center">
          <div className="relative group">
            <Avatar className="h-24 w-24 border-2 border-primary">
                <AvatarImage src={teacher.avatar} alt={teacher.name} data-ai-hint="person portrait" />
                <AvatarFallback>{teacher.name.charAt(0)}</AvatarFallback>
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
            <CardTitle className="text-3xl">{teacher.name}</CardTitle>
            <CardDescription>
              {teacher.subjects.join(', ')} Specialist
            </CardDescription>
            <div className="flex flex-wrap gap-2 pt-2">
                <Badge variant="secondary">{teacher.email}</Badge>
                <Badge variant="outline">Contact: {teacher.contactNumber}</Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-8">
            <div>
                <h3 className="mb-4 text-lg font-semibold text-primary">Professional Information</h3>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    <DetailItem label="Qualifications" value={teacher.qualifications} icon={<GraduationCap />} />
                    <DetailItem label="Experience" value={`${teacher.experience} years`} icon={<Briefcase />} />
                    <DetailItem label="Date of Joining" value={new Date(teacher.dateOfJoining).toLocaleDateString()} icon={<CalendarDays />} />
                    <DetailItem label="Salary" value={`₹${teacher.salary.toLocaleString()}/month`} icon={<IndianRupee />} />
                    <DetailItem label="Teacher ID" value={teacher.id} icon={<Hash />} />
                </div>
            </div>

            <Separator />
            
            <div>
                <h3 className="mb-4 text-lg font-semibold text-primary">Responsibilities</h3>
                 <div className="space-y-4">
                    <div>
                        <h4 className="font-medium">Subjects Taught</h4>
                        <div className="flex flex-wrap gap-2 pt-2">
                            {teacher.subjects.map(s => <Badge key={s} variant="secondary">{s}</Badge>)}
                        </div>
                    </div>
                    <div>
                        <h4 className="font-medium">Classes Assigned</h4>
                        <div className="flex flex-wrap gap-2 pt-2">
                             {teacher.assignedClasses.map(c => <Badge key={c} variant="outline">{c}</Badge>)}
                        </div>
                    </div>
                 </div>
            </div>
            
        </CardContent>
      </Card>
    </div>
  );
}
