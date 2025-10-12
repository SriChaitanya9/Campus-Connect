
'use client';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, PlusCircle, Search, FileDown } from 'lucide-react';
import { mockTeachers as defaultTeachers, mockAdmins } from '@/lib/mock-data';
import Image from 'next/image';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { StudentManagement } from './student-management';
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import type { Teacher } from '@/lib/types';
import { AddTeacherDialog, AddTeacherFormValues } from './add-teacher-dialog';
import Link from 'next/link';

export default function ManageUsersPage() {
  const [teachers, setTeachers] = useState<Teacher[]>(defaultTeachers);
  const [teacherSearch, setTeacherSearch] = useState('');
  const { toast } = useToast();
  const [isTeacherFormOpen, setIsTeacherFormOpen] = useState(false);
  const [teacherToEdit, setTeacherToEdit] = useState<Teacher | null>(null);

  const filteredTeachers = teachers.filter((teacher) =>
    teacher.name.toLowerCase().includes(teacherSearch.toLowerCase())
  );

  const handleExportTeachers = (format: 'csv' | 'pdf') => {
    toast({
      title: `Exporting Teachers as ${format.toUpperCase()}`,
      description: `A ${format.toUpperCase()} file with all teachers is being generated.`,
    });
    // In a real app, you would trigger a download here.
    console.log(`Exporting teachers as ${format}:`, filteredTeachers);
  };

  const handleResetPassword = (teacherName: string) => {
    toast({
      title: 'Password Reset Triggered',
      description: `A password reset link has been sent to ${teacherName}.`,
    });
  };

  const handleOpenAddTeacherDialog = () => {
    setTeacherToEdit(null);
    setIsTeacherFormOpen(true);
  };

  const handleOpenEditTeacherDialog = (teacher: Teacher) => {
    setTeacherToEdit(teacher);
    setIsTeacherFormOpen(true);
  };

  const handleDeleteTeacher = (teacherId: string) => {
    setTeachers((prev) => prev.filter((t) => t.id !== teacherId));
    toast({
      title: 'Teacher Deleted',
      description: 'The teacher has been removed.',
    });
  };

  const handleTeacherFormSubmit = (formData: AddTeacherFormValues) => {
    const processFormData = (data: AddTeacherFormValues) => ({
      ...data,
      name: `${data.firstName} ${data.lastName}`,
      experience: Number(data.experience),
      salary: Number(data.salary),
      subjects: data.subjects.split(',').map((s) => s.trim()),
      assignedClasses: data.assignedClasses?.split(',').map((s) => s.trim()) || [],
    });
    
    if (teacherToEdit) {
      // Edit existing teacher
      setTeachers((prev) =>
        prev.map((t) =>
          t.id === teacherToEdit.id
            ? {
                ...t, // Keep existing data like id and avatar
                ...processFormData(formData),
              }
            : t
        )
      );
      toast({
        title: 'Teacher Updated',
        description: 'Teacher details have been saved.',
      });
    } else {
      // Add new teacher
      const newTeacher: Teacher = {
        id: `T${Math.random().toString(36).substring(2, 7)}`,
        avatar: `https://picsum.photos/seed/${Math.random()}/100/100`,
        ...processFormData(formData),
      };
      setTeachers((prev) => [...prev, newTeacher]);
      toast({
        title: 'Teacher Added',
        description: 'The new teacher has been added.',
      });
    }
    setTeacherToEdit(null);
  };

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="font-headline text-3xl font-bold">Manage Users</h1>
        </div>

        <Tabs defaultValue="students">
          <TabsList>
            <TabsTrigger value="students">Students</TabsTrigger>
            <TabsTrigger value="teachers">Teachers</TabsTrigger>
            <TabsTrigger value="admins">Admins</TabsTrigger>
          </TabsList>
          <TabsContent value="students">
            <StudentManagement />
          </TabsContent>
          <TabsContent value="teachers">
            <Card>
              <CardHeader>
                <CardTitle>Teachers</CardTitle>
                <CardDescription>
                  Manage teacher accounts and information.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-6 flex items-center gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Search teachers..."
                      className="pl-10"
                      value={teacherSearch}
                      onChange={(e) => setTeacherSearch(e.target.value)}
                    />
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline">
                        <FileDown className="mr-2" />
                        Export
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem onClick={() => handleExportTeachers('csv')}>Export as CSV</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleExportTeachers('pdf')}>Export as PDF</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <Button onClick={handleOpenAddTeacherDialog}>
                    <PlusCircle className="mr-2" />
                    Add Teacher
                  </Button>
                </div>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="hidden w-[100px] sm:table-cell">
                        Image
                      </TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Subjects</TableHead>
                      <TableHead>Assigned Classes</TableHead>
                      <TableHead className="hidden md:table-cell">
                        Email
                      </TableHead>
                      <TableHead>
                        <span className="sr-only">Actions</span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTeachers.map((teacher) => (
                      <TableRow key={teacher.id}>
                        <TableCell className="hidden sm:table-cell">
                          <Image
                            alt="Teacher avatar"
                            className="aspect-square rounded-md object-cover"
                            height="64"
                            src={teacher.avatar}
                            width="64"
                            data-ai-hint="person portrait"
                          />
                        </TableCell>
                        <TableCell className="font-medium">
                          {teacher.name}
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {teacher.subjects.map((subject) => (
                              <Badge key={subject} variant="secondary">
                                {subject}
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell>
                           <div className="flex flex-wrap gap-1">
                            {teacher.assignedClasses.map((ac) => (
                              <Badge key={ac} variant="outline">
                                {ac}
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          {teacher.email}
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                aria-haspopup="true"
                                size="icon"
                                variant="ghost"
                              >
                                <MoreHorizontal className="h-4 w-4" />
                                <span className="sr-only">Toggle menu</span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                               <DropdownMenuItem asChild>
                                <Link href={`/admin/users/teachers/${teacher.id}`}>View Profile</Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() =>
                                  handleOpenEditTeacherDialog(teacher)
                                }
                              >
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-destructive focus:text-destructive-foreground"
                                onClick={() => handleDeleteTeacher(teacher.id)}
                              >
                                Delete
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => handleResetPassword(teacher.name)}
                              >
                                Reset Password
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {filteredTeachers.length === 0 && (
                  <div className="p-8 text-center text-muted-foreground">
                    No teachers found.
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
           <TabsContent value="admins">
            <Card>
              <CardHeader>
                <CardTitle>Administrators</CardTitle>
                <CardDescription>
                  List of users with administrative access.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="hidden w-[100px] sm:table-cell">
                        Image
                      </TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockAdmins.map((admin) => (
                      <TableRow key={admin.id}>
                        <TableCell className="hidden sm:table-cell">
                          <Image
                            alt="Admin avatar"
                            className="aspect-square rounded-md object-cover"
                            height="64"
                            src={admin.avatar}
                            width="64"
                            data-ai-hint="person portrait"
                          />
                        </TableCell>
                        <TableCell className="font-medium">{admin.name}</TableCell>
                        <TableCell>{admin.email}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
      <AddTeacherDialog
        isOpen={isTeacherFormOpen}
        onOpenChange={setIsTeacherFormOpen}
        onSubmit={handleTeacherFormSubmit}
        teacher={teacherToEdit}
      />
    </>
  );
}
