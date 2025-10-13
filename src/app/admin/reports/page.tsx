
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, ArrowLeft, BarChart2, IndianRupee } from 'lucide-react';

const reportFeatures = [
  {
    title: 'Attendance Reports',
    description: 'Analyze student attendance data with daily, weekly, or custom range reports.',
    icon: <BarChart2 className="h-8 w-8 text-primary" />,
    href: '/admin/reports/attendance',
  },
  {
    title: 'Financial Reports',
    description: 'Generate reports on fee collection, outstanding dues, and revenue.',
    icon: <IndianRupee className="h-8 w-8 text-primary" />,
    href: '#', // Future link
  },
];

export default function ReportsPage() {
  return (
    <div className="space-y-6">
       <div className="flex items-center justify-between">
        <h1 className="font-headline text-3xl font-bold">Reports Center</h1>
         <Button variant="outline" asChild>
            <Link href="/admin/dashboard">
              <ArrowLeft className="mr-2" />
              Back to Dashboard
            </Link>
        </Button>
      </div>
      <p className="text-muted-foreground">
        Generate and view detailed reports for various school operations.
      </p>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {reportFeatures.map((feature) => (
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
                  <span>View Reports</span>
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
