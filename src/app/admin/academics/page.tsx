import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, BookCopy, CalendarClock, School2 } from 'lucide-react';

const academicFeatures = [
  {
    title: 'Manage Classes',
    description: 'Organize classes, sections, and student allocations.',
    icon: <School2 className="h-8 w-8 text-primary" />,
    href: '#',
  },
  {
    title: 'Manage Subjects',
    description: 'Define subjects offered and assign them to classes.',
    icon: <BookCopy className="h-8 w-8 text-primary" />,
    href: '#',
  },
  {
    title: 'Exam Schedules',
    description: 'Create and publish examination timetables.',
    icon: <CalendarClock className="h-8 w-8 text-primary" />,
    href: '#',
  },
];

export default function AcademicsPage() {
  return (
    <div className="space-y-6">
      <h1 className="font-headline text-3xl font-bold">Academics Management</h1>
      <p className="text-muted-foreground">
        Oversee all academic operations, from class structures to examination schedules.
      </p>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {academicFeatures.map((feature) => (
          <Card key={feature.title}>
            <CardHeader className="flex-row items-start justify-between gap-4">
              <div className="space-y-1.5">
                <CardTitle>{feature.title}</CardTitle>
                <CardDescription>{feature.description}</CardDescription>
              </div>
              {feature.icon}
            </CardHeader>
            <CardContent>
              <Button>
                <span>Go to {feature.title.split(' ')[1]}</span>
                <ArrowRight className="ml-2" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
