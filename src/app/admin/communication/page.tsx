'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { NoticeForm } from './notice-form';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';

export default function CommunicationPage() {
  const router = useRouter();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-headline text-3xl font-bold">Broadcast a Notice</h1>
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="mr-2" />
          Back
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create New Notice</CardTitle>
          <CardDescription>
            Write a general notice to send to students, teachers, or staff.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <NoticeForm />
        </CardContent>
      </Card>
    </div>
  );
}
