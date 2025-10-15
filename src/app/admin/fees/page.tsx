
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, IndianRupee, PieChart, BellRing, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

const feeFeatures = [
  {
    title: 'Fee Collection',
    description: 'Record and track payments from students.',
    icon: <IndianRupee className="h-8 w-8 text-primary" />,
    href: '/admin/fees/collection',
  },
  {
    title: 'Outstanding Dues',
    description: 'View and manage all pending fee payments.',
    icon: <PieChart className="h-8 w-8 text-primary" />,
    href: '/admin/fees/reminders', // Updated to point to reminders page which covers this
  },
  {
    title: 'Send Reminders',
    description: 'Notify parents and students about upcoming due dates.',
    icon: <BellRing className="h-8 w-8 text-primary" />,
    href: '/admin/fees/reminders',
  },
];

export default function FeesPage() {
  return (
    <div className="space-y-6">
       <div className="flex items-center justify-between">
        <h1 className="font-headline text-3xl font-bold">Fees Management</h1>
         <Button variant="outline" asChild>
            <Link href="/admin/dashboard">
              <ArrowLeft className="mr-2" />
              Back to Dashboard
            </Link>
        </Button>
      </div>
      <p className="text-muted-foreground">
        Handle all financial operations related to student fees.
      </p>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {feeFeatures.map((feature) => (
          <Card key={feature.title}>
            <CardHeader className="flex-row items-start justify-between gap-4">
              <div className="space-y-1.5">
                <CardTitle>{feature.title}</CardTitle>
                <CardDescription>{feature.description}</CardDescription>
              </div>
              {feature.icon}
            </CardHeader>
            <CardContent>
              <Button asChild>
                <Link href={feature.href}>
                  <span>Go to {feature.title.split(' ')[0]}</span>
                  <ArrowRight className="ml-2" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
