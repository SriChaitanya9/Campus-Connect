
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Construction } from 'lucide-react';

export default function TimetablePage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-headline text-3xl font-bold">Timetable Management</h1>
        <Button variant="outline" asChild>
          <Link href="/admin/dashboard">
            <ArrowLeft className="mr-2" />
            Back to Dashboard
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Feature Under Construction</CardTitle>
          <CardDescription>
            The timetable management module is currently being developed.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center space-y-4 p-16 text-center">
          <Construction className="h-16 w-16 text-primary" />
          <p className="text-lg font-medium text-muted-foreground">
            Coming Soon!
          </p>
          <p className="max-w-md text-muted-foreground">
            We are working hard to bring you a comprehensive timetable management system. This feature will allow you to create, view, and manage class and teacher schedules seamlessly.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
