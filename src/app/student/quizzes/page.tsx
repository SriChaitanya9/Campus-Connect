'use client';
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
import { getMockData } from '@/lib/mock-data';
import { Badge } from '@/components/ui/badge';
import { useState, useEffect } from 'react';
import type { Quiz } from '@/lib/types';


export default function StudentQuizzesPage() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  
  useEffect(() => {
    const data = getMockData();
    setQuizzes(data.quizzes);
  }, []);

  const assignedQuizzes = quizzes.filter(q => q.assigned);

  return (
    <div className="space-y-6">
      <h1 className="font-headline text-3xl font-bold">My Quizzes</h1>
      <Card>
        <CardHeader>
          <CardTitle>Assigned Quizzes</CardTitle>
          <CardDescription>
            Complete these quizzes before their due dates.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Class</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {assignedQuizzes.map((quiz) => (
                <TableRow key={quiz.id}>
                  <TableCell className="font-medium">{quiz.title}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{quiz.subject}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{quiz.class}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button>Start Quiz</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
