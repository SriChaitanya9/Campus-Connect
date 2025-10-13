import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { NoticeForm } from './notice-form';

export default function CommunicationPage() {
  return (
    <div className="space-y-6">
      <h1 className="font-headline text-3xl font-bold">Broadcast a Notice</h1>
      <Card>
        <CardHeader>
          <CardTitle>Create New Notice</CardTitle>
          <CardDescription>
            Write a general notice to send to students, teachers, or staff.
            You can also generate a concise WhatsApp message using AI.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <NoticeForm />
        </CardContent>
      </Card>
    </div>
  );
}
