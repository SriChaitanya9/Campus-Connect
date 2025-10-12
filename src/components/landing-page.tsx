import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, LogIn } from 'lucide-react';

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

      <div className="w-full max-w-sm">
        <Card className="flex transform flex-col transition-transform duration-300 hover:scale-105 hover:shadow-2xl">
          <CardHeader className="items-center text-center">
            <LogIn className="h-12 w-12 text-primary" />
            <CardTitle className="font-headline text-2xl">Login</CardTitle>
            <CardDescription>
              Access your dashboard to get started.
            </CardDescription>
          </CardHeader>
          <CardContent className="mt-auto flex">
            {/* This would typically lead to a unified login page */}
            <Link href="/student/dashboard" passHref className="w-full">
              <Button className="w-full h-12 text-lg">
                Login <ArrowRight className="ml-2" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      <footer className="mt-20 text-center text-sm text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} CampusConnect Pro. All rights reserved.</p>
      </footer>
    </div>
  );
}
