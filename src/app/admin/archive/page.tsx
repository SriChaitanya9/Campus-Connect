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
import { mockStudents } from '@/lib/mock-data';

const archivedStudents = mockStudents.slice(0, 2).map(s => ({
  ...s,
  graduationYear: 2023,
  finalGrade: 'A+'
}));

export default function ArchivePage() {
  return (
    <div className="space-y-6">
      <h1 className="font-headline text-3xl font-bold">Historical Data Archive</h1>
      <Card>
        <CardHeader>
          <CardTitle>Archived Students</CardTitle>
          <CardDescription>
            Records of students who have completed their 10th grade.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Graduation Year</TableHead>
                <TableHead>Final Grade</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {archivedStudents.map((student) => (
                <TableRow key={student.id}>
                  <TableCell>{student.id}</TableCell>
                  <TableCell className="font-medium">{student.name}</TableCell>
                  <TableCell>{student.graduationYear}</TableCell>
                  <TableCell>{student.finalGrade}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="outline" size="sm">
                      View Full Record
                    </Button>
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
