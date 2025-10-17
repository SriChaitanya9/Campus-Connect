
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { FormEvent } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowRight, Lock, Mail, ShieldCheck, School, GraduationCap, Building } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useState, useEffect } from 'react';
import { getMockData } from '@/lib/mock-data';
import type { Admin, Teacher, Student } from '@/lib/types';
import { useTheme } from 'next-themes';
import { Separator } from '@/components/ui/separator';

export function LandingPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const { theme, setTheme } = useTheme();

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    const data = getMockData();
    const normalizedEmail = email.toLowerCase().trim();

    if (!normalizedEmail) {
        toast({
            variant: 'destructive',
            title: 'Login Failed',
            description: 'Please enter an email address.',
        });
        return;
    }
    
    // Check for Company Admin (Super Admin)
    const companyAdmin = data.admins.find((a: Admin) => a.email === normalizedEmail && a.role === 'Company Admin');
    if (companyAdmin) {
      localStorage.setItem('loggedInUser', JSON.stringify({ role: 'admin', id: companyAdmin.id, email: companyAdmin.email }));
      router.push('/admin/dashboard');
      return;
    }
    
    // Check for School Admin
    const schoolAdmin = data.admins.find((a: Admin) => a.email === normalizedEmail && a.role === 'Administrator');
    if (schoolAdmin) {
       localStorage.setItem('loggedInUser', JSON.stringify({ role: 'admin', id: schoolAdmin.id, email: schoolAdmin.email }));
       router.push('/admin/dashboard');
       return;
    }

    // Check for Teacher
    const teacherUser = data.teachers.find((t: Teacher) => t.email === normalizedEmail);
    if (teacherUser) {
      localStorage.setItem('loggedInUser', JSON.stringify({ role: 'teacher', id: teacherUser.id, email: teacherUser.email }));
      router.push('/teacher/dashboard');
      return;
    }
    
    // Check for Student
    const studentUser = data.students.find((s: Student) => s.email === normalizedEmail);
    if (studentUser) {
      localStorage.setItem('loggedInUser', JSON.stringify({ role: 'student', id: studentUser.id, email: studentUser.email }));
      router.push('/student/dashboard');
      return;
    }

    // Fallback for generic test emails if specific ones aren't typed
    if (normalizedEmail === 'teacher@example.com') {
      const defaultTeacher = data.teachers[0];
      localStorage.setItem('loggedInUser', JSON.stringify({ role: 'teacher', id: defaultTeacher.id, email: defaultTeacher.email }));
      router.push('/teacher/dashboard');
      return;
    }
    
    if (normalizedEmail === 'student@example.com') {
      const defaultStudent = data.students[0];
      localStorage.setItem('loggedInUser', JSON.stringify({ role: 'student', id: defaultStudent.id, email: defaultStudent.email }));
      router.push('/student/dashboard');
      return;
    }
    
    toast({
      variant: 'destructive',
      title: 'Login Failed',
      description: 'Please use one of the valid test emails listed below.',
    });
  };
  
  const testUsers = [
      { role: 'Company Admin', email: 'super.admin@example.com', icon: <Building className="h-5 w-5 text-primary"/> },
      { role: 'School Admin', email: 'principal.davis@example.com', icon: <ShieldCheck className="h-5 w-5 text-primary"/> },
      { role: 'Teacher', email: 'teacher@example.com', icon: <School className="h-5 w-5 text-primary"/> },
      { role: 'Student', email: 'student@example.com', icon: <GraduationCap className="h-5 w-5 text-primary"/> },
  ];

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4 overflow-hidden">
      <div className="absolute top-0 left-0 w-72 h-72 bg-primary/30 rounded-full mix-blend-screen filter blur-3xl animate-blob opacity-70"></div>
      <div className="absolute bottom-0 right-0 w-72 h-72 bg-accent/30 rounded-full mix-blend-screen filter blur-3xl animate-blob animation-delay-2000 opacity-70"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-secondary/20 rounded-full mix-blend-screen filter blur-3xl animate-blob animation-delay-4000 opacity-50"></div>


      <Card className="w-full max-w-sm glass-card z-10">
          <CardHeader className="items-center text-center">
            <CardTitle className="font-headline text-2xl">Login</CardTitle>
            <CardDescription>
              Use a test email to access a dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="flex flex-col gap-4">
              <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Input id="email" type="email" placeholder="Enter test email..." className="pl-10" value={email} onChange={(e) => setEmail(e.target.value)} />
                  </div>
              </div>
               <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Input id="password" type="password" placeholder="••••••••" defaultValue="password" />
                  </div>
              </div>
              
              <Button type="submit" className="w-full h-12 text-lg">
                Login <ArrowRight className="ml-2" />
              </Button>
            </form>
          </CardContent>
          <Separator className="my-4" />
            <CardFooter>
                <div className="w-full">
                    <h3 className="text-center text-sm font-medium text-muted-foreground mb-3">Or click to use a test account:</h3>
                    <div className="flex flex-col gap-2">
                        {testUsers.map(user => (
                            <Button key={user.role} variant="outline" className="w-full justify-start" onClick={() => setEmail(user.email)}>
                                {user.icon}
                                <div className="ml-3 text-left">
                                    <p className="font-semibold">{user.role}</p>
                                    <p className="text-xs text-muted-foreground">{user.email}</p>
                                </div>
                            </Button>
                        ))}
                    </div>
                </div>
            </CardFooter>
        </Card>

      <footer className="mt-8 text-center text-sm text-muted-foreground z-10">
        <p>&copy; {new Date().getFullYear()} CampusConnect. All rights reserved.</p>
      </footer>
    </div>
  );
}
