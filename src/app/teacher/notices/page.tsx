import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { NoticeForm } from './notice-form';

export default function NoticesPage() {
  return (
    <div className="space-y-6">
      <h1 className="font-headline text-3xl font-bold">Broadcast a Notice</h1>
      <Card>
        <CardHeader>
          <CardTitle>Create New Notice</CardTitle>
          <CardDescription>
            Write a general notice, and our AI will help you craft a concise
            WhatsApp message to send to students.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <NoticeForm />
        </CardContent>
      </Card>
    </div>
  );
}
