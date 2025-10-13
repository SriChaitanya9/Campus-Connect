'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { NoticeForm, NoticeFormValues } from '@/app/admin/communication/notice-form';
import { useToast } from '@/hooks/use-toast';

export default function NoticesPage() {
  const { toast } = useToast();

  const handleTeacherSubmit = (values: NoticeFormValues) => {
    console.log('Teacher notice submitted:', values);
    toast({
      title: 'Notice Sent!',
      description: 'Your notice has been broadcast to the relevant users.',
    });
  }

  return (
    <div className="space-y-6">
      <h1 className="font-headline text-3xl font-bold">Broadcast a Notice</h1>
      <Card>
        <CardHeader>
          <CardTitle>Create New Notice</CardTitle>
          <CardDescription>
            Write a general notice to send to students.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <NoticeForm onSubmit={handleTeacherSubmit} />
        </CardContent>
      </Card>
    </div>
  );
}
