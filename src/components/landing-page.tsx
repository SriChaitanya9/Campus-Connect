
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { FormEvent } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowRight, Bot, Lock, Mail } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';
import { getMockData } from '@/lib/mock-data';
import type { Admin, Teacher, Student } from '@/lib/types';

export function LandingPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState('');

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    const data = getMockData();
    const normalizedEmail = email.toLowerCase();

    if (!normalizedEmail) {
        toast({
            variant: 'destructive',
            title: 'Login Failed',
            description: 'Please enter an email address.',
        });
        return;
    }

    let userFound = false;

    // 1. Check for a specific user (admin, teacher, or student)
    const admin = data.admins.find((a: Admin) => a.email.toLowerCase() === normalizedEmail);
    if (admin) {
      localStorage.setItem('loggedInUser', JSON.stringify({ role: 'admin', id: admin.id }));
      router.push('/admin/dashboard');
      userFound = true;
      return;
    }

    const teacher = data.teachers.find((t: Teacher) => t.email.toLowerCase() === normalizedEmail);
    if (teacher) {
      localStorage.setItem('loggedInUser', JSON.stringify({ role: 'teacher', id: teacher.id }));
      router.push('/teacher/dashboard');
      userFound = true;
      return;
    }

    const student = data.students.find((s: Student) => s.email && s.email.toLowerCase() === normalizedEmail);
    if (student) {
      localStorage.setItem('loggedInUser', JSON.stringify({ role: 'student', id: student.id }));
      router.push('/student/dashboard');
      userFound = true;
      return;
    }

    // 2. If no specific user is found, check for generic role-based emails
    if (normalizedEmail === 'admin@example.com') {
      const principal = data.admins.find((a: Admin) => a.role === 'Administrator') || data.admins[0];
      if (principal) {
        localStorage.setItem('loggedInUser', JSON.stringify({ role: 'admin', id: principal.id }));
        router.push('/admin/dashboard');
        userFound = true;
        return;
      }
    }

    if (normalizedEmail === 'teacher@example.com') {
      const firstTeacher = data.teachers[0];
      if (firstTeacher) {
        localStorage.setItem('loggedInUser', JSON.stringify({ role: 'teacher', id: firstTeacher.id }));
        router.push('/teacher/dashboard');
        userFound = true;
        return;
      }
    }

    if (normalizedEmail === 'student@example.com') {
      const firstStudent = data.students[0];
      if (firstStudent) {
        localStorage.setItem('loggedInUser', JSON.stringify({ role: 'student', id: firstStudent.id }));
        router.push('/student/dashboard');
        userFound = true;
        return;
      }
    }

    // 3. If no user was found after all checks
    toast({
      variant: 'destructive',
      title: 'Login Failed',
      description: 'Please use a valid test email.',
    });
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4 overflow-hidden">
      {/* Background shapes */}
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
                      <Input id="email" type="email" placeholder="admin@example.com" className="pl-10" value={email} onChange={(e) => setEmail(e.target.value)} />
                  </div>
                   <p className="text-xs text-muted-foreground">Try: `alice.j@example.com` or `admin@example.com`</p>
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
        </Card>

      <footer className="mt-20 text-center text-sm text-muted-foreground z-10">
        <p>&copy; {new Date().getFullYear()} CampusConnect. All rights reserved.</p>
        <p className="text-xs">Mock Emails: `alice.j@example.com`, `john.smith@example.com`, `admin@example.com`</p>
      </footer>
    </div>
  );
}
