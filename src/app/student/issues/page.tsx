
'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { ArrowLeft, PlusCircle } from 'lucide-react';
import { getMockData } from '@/lib/mock-data';
import { Badge } from '@/components/ui/badge';
import type { ReportedIssue, Student } from '@/lib/types';
import { cn } from '@/lib/utils';
// Note: We might need a dialog for creating issues later.

export default function StudentIssuesPage() {
  const [issues, setIssues] = useState<ReportedIssue[]>([]);
  const [currentUser, setCurrentUser] = useState<Student | null>(null);

  useEffect(() => {
    const data = getMockData();
     const loggedInUser = localStorage.getItem('loggedInUser');
    let student: Student | undefined;
    if (loggedInUser) {
      try {
        const { id } = JSON.parse(loggedInUser);
        student = data.students.find(s => s.id === id);
      } catch (e) { console.error(e) }
    }
    if(!student) student = data.students[0];
    
    setCurrentUser(student);
    if (student) {
        setIssues(data.reportedIssues.filter((i: ReportedIssue) => i.reporter.includes(student!.name)));
    }
  }, []);
  
  const statusColors: Record<ReportedIssue['status'], string> = {
    'New': 'bg-blue-500/80',
    'In Progress': 'bg-yellow-500/80',
    'Resolved': 'bg-green-500/80'
  };
  
  if (!currentUser) {
      return <div>Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
            <h1 className="font-headline text-3xl font-bold">My Reported Issues</h1>
            <p className="text-muted-foreground">Track the status of issues you have reported.</p>
        </div>
        <div className="flex items-center gap-2">
            <Button disabled>
                <PlusCircle className="mr-2" /> Report New Issue
            </Button>
             <Button variant="outline" asChild>
              <Link href="/student/dashboard">
                <ArrowLeft className="mr-2" />
                Back to Dashboard
              </Link>
            </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Issue History</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Date Reported</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {issues.map(issue => (
                <TableRow key={issue.id}>
                  <TableCell className="font-medium">{issue.title}</TableCell>
                  <TableCell>{new Date(issue.date).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Badge className={cn(statusColors[issue.status])}>{issue.status}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                     <Button asChild variant="outline" size="sm" disabled>
                        <Link href="#">View Details</Link>
                     </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {issues.length === 0 && (
            <div className="p-8 text-center text-muted-foreground">
              You haven't reported any issues yet.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
