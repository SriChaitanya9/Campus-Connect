
'use client';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function StudentFeesPage() {
  return (
    <div className="space-y-6">
       <div className="flex items-center justify-between">
        <h1 className="font-headline text-3xl font-bold">Fee Details</h1>
         <Button variant="outline" asChild>
            <Link href="/student/dashboard">
              <ArrowLeft className="mr-2" />
              Back to Dashboard
            </Link>
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Fee Payment</CardTitle>
          <CardDescription>
            This section is under construction. Please check back later to view detailed fee breakdowns and make online payments.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <div className="text-center p-8 text-muted-foreground">
                Payment gateway integration coming soon!
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
