import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, User, UserCog, GraduationCap } from 'lucide-react';

const roles = [
  {
    name: 'Student',
    description: 'Access your grades, notices, and quizzes.',
    href: '/student/dashboard',
    icon: <GraduationCap className="h-8 w-8 text-primary" />,
  },
  {
    name: 'Teacher',
    description: 'Manage classes, attendance, and broadcast notices.',
    href: '/teacher/dashboard',
    icon: <User className="h-8 w-8 text-primary" />,
  },
  {
    name: 'Admin',
    description: 'Oversee school operations and manage accounts.',
    href: '/admin/dashboard',
    icon: <UserCog className="h-8 w-8 text-primary" />,
  },
];

export function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="mb-12 text-center">
        <h1 className="font-headline text-5xl font-bold tracking-tight md:text-6xl">
          Welcome to CampusConnect Pro
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Your all-in-one solution for modern school management.
        </p>
      </div>

      <div className="w-full max-w-4xl">
        <h2 className="mb-6 text-center font-headline text-2xl font-semibold">
          Select your role to continue
        </h2>
        <div className="grid gap-6 md:grid-cols-3">
          {roles.map((role) => (
            <Card key={role.name} className="flex transform flex-col transition-transform duration-300 hover:scale-105 hover:shadow-2xl">
              <CardHeader className="items-center text-center">
                {role.icon}
                <CardTitle className="font-headline text-xl">{role.name}</CardTitle>
                <CardDescription>{role.description}</CardDescription>
              </CardHeader>
              <CardContent className="mt-auto flex">
                <Link href={role.href} passHref className="w-full">
                  <Button className="w-full">
                    Go to Dashboard <ArrowRight className="ml-2" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <footer className="mt-20 text-center text-sm text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} CampusConnect Pro. All rights reserved.</p>
      </footer>
    </div>
  );
}
