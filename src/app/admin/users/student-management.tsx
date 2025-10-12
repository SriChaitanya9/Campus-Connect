
'use client';

import { useState, useMemo } from 'react';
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
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { MoreHorizontal, PlusCircle, Users, Search, FileDown, Camera } from 'lucide-react';
import { mockClasses, mockStudents as defaultStudents } from '@/lib/mock-data';
import Image from 'next/image';
import type { Student } from '@/lib/types';
import { AddStudentDialog, AddStudentFormValues } from './add-student-dialog';
import { ChangeSectionDialog } from './change-section-dialog';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

export function StudentManagement() {
  // Use mockStudents from mock-data.ts as the source of truth
  const [students, setStudents] = useState<Student[]>(defaultStudents);
  const [studentSearch, setStudentSearch] = useState('');
  const [isStudentFormOpen, setIsStudentFormOpen] = useState(false);
  const [isChangeSectionDialogOpen, setIsChangeSectionDialogOpen] = useState(false);
  const [selectedClassSection, setSelectedClassSection] = useState<{
    className: string;
    section: string;
  } | null>(null);
  const [studentToMove, setStudentToMove] = useState<Student | null>(null);
  const [studentToEdit, setStudentToEdit] = useState<Student | null>(null);
  const { toast } = useToast();

  const handleOpenAddStudentDialog = (className: string, section: string) => {
    setStudentToEdit(null);
    setSelectedClassSection({ className, section });
    setIsStudentFormOpen(true);
  };
  
  const handleOpenEditStudentDialog = (student: Student) => {
    setSelectedClassSection({className: `Class ${student.class}`, section: student.section});
    setStudentToEdit(student);
    setIsStudentFormOpen(true);
  };

  const handleOpenChangeSectionDialog = (student: Student) => {
    setStudentToMove(student);
    setIsChangeSectionDialogOpen(true);
  };

  const handleFormSubmit = (formData: AddStudentFormValues) => {
    if (studentToEdit) {
      // Edit existing student
      const updatedStudents = students.map(s => s.id === studentToEdit.id ? { ...s, name: `${formData.firstName} ${formData.lastName}`, ...formData } : s);
      setStudents(updatedStudents);
      const studentIndex = defaultStudents.findIndex(s => s.id === studentToEdit.id);
      if(studentIndex !== -1) {
          Object.assign(defaultStudents[studentIndex], { ...studentToEdit, name: `${formData.firstName} ${formData.lastName}`, ...formData });
      }
      toast({ title: 'Student Updated', description: 'Student details have been saved.' });
    } else {
      // Add new student
      if (!selectedClassSection) return;
      const newStudent: Student = {
        id: `S${Math.random().toString(36).substring(2, 7)}`,
        ...formData,
        name: `${formData.firstName} ${formData.lastName}`,
        class: selectedClassSection.className.split(' ')[1],
        section: selectedClassSection.section,
        avatar: `https://picsum.photos/seed/${Math.random()}/100/100`,
      };
      const updatedStudents = [...students, newStudent];
      setStudents(updatedStudents);
      defaultStudents.push(newStudent);
      toast({ title: 'Student Added', description: 'The new student has been added to the roster.' });
    }
    setStudentToEdit(null);
  };
  
  const handleDeleteStudent = (studentId: string) => {
    const updatedStudents = students.filter(s => s.id !== studentId);
    setStudents(updatedStudents);
    const index = defaultStudents.findIndex(s => s.id === studentId);
    if(index !== -1) defaultStudents.splice(index, 1);
    toast({ title: 'Student Deleted', description: 'The student has been removed from the roster.' });
  };

  const handleSectionChange = (studentId: string, newClass: string, newSection: string) => {
    const updatedStudents = students.map(s => 
      s.id === studentId 
        ? { ...s, class: newClass.split(' ')[1], section: newSection } 
        : s
    );
    setStudents(updatedStudents);
    const studentIndex = defaultStudents.findIndex(s => s.id === studentId);
    if(studentIndex !== -1) {
      defaultStudents[studentIndex].class = newClass.split(' ')[1];
      defaultStudents[studentIndex].section = newSection;
    }
    setStudentToMove(null);
    toast({ title: 'Student Moved', description: `The student has been moved to ${newClass}, Section ${newSection}.` });
  };
  
  const handlePhotoChange = (studentId: string) => {
    const updatedStudents = students.map(s => {
      if (s.id === studentId) {
        const newAvatar = `https://picsum.photos/seed/${Math.random()}/100/100`;
        const studentIndex = defaultStudents.findIndex(ds => ds.id === studentId);
        if(studentIndex !== -1) {
          defaultStudents[studentIndex].avatar = newAvatar;
        }
        return { ...s, avatar: newAvatar };
      }
      return s;
    });
    setStudents(updatedStudents);
    toast({
        title: 'Photo Changed',
        description: 'The student\'s profile photo has been updated.',
    });
  };

  const handleExport = (
    format: 'csv' | 'pdf',
    level: 'all' | 'class' | 'section',
    data?: { className?: string; section?: string; students?: Student[] }
  ) => {
    let description = '';
    const formatUpper = format.toUpperCase();
    switch (level) {
      case 'all':
        description = `A ${formatUpper} file with all students is being generated.`;
        console.log('Exporting all students:', students);
        break;
      case 'class':
        description = `A ${formatUpper} file for ${data?.className} is being generated.`;
        console.log(`Exporting students for ${data?.className}:`, data?.students);
        break;
      case 'section':
        description = `A ${formatUpper} file for ${data?.className}, Section ${data?.section} is being generated.`;
        console.log(`Exporting students for ${data?.className}, Section ${data?.section}:`, data?.students);
        break;
    }
    toast({ title: `Exporting Students as ${formatUpper}`, description });
  };

  const handleResetPassword = (studentName: string) => {
    toast({
      title: 'Password Reset Triggered',
      description: `A password reset link has been sent to ${studentName}.`,
    });
  };

  const getStudentsByClassAndSection = (
    className: string,
    section: string
  ) => {
    const classNumber = className.split(' ')[1];
    return students.filter(
      (s) => s.class === classNumber && s.section === section
    );
  };
  
  const getStudentsByClass = (className: string) => {
    const classNumber = className.split(' ')[1];
    return students.filter(s => s.class === classNumber);
  }

  const sortedClasses = [...mockClasses].sort((a, b) => {
    const classA = parseInt(a.name.split(' ')[1]);
    const classB = parseInt(b.name.split(' ')[1]);
    return classB - classA;
  });

  const filteredStudents = useMemo(() => {
    if (!studentSearch) return [];
    const searchLower = studentSearch.toLowerCase();
    return students.filter(s => 
      s.firstName.toLowerCase().includes(searchLower) ||
      s.lastName.toLowerCase().includes(searchLower) ||
      (s.email && s.email.toLowerCase().includes(searchLower))
    );
  }, [studentSearch, students]);

  const renderStudentRow = (student: Student) => (
    <TableRow key={student.id}>
      <TableCell className="hidden sm:table-cell">
        <div className="relative group w-16 h-16">
            <Image
            alt="Student avatar"
            className="aspect-square rounded-md object-cover"
            height="64"
            src={student.avatar}
            width="64"
            data-ai-hint="person portrait"
            />
            <Button
                variant="outline"
                size="icon"
                className="absolute inset-0 m-auto h-8 w-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity bg-background/70 hover:bg-background"
                onClick={() => handlePhotoChange(student.id)}
            >
                <Camera className="h-4 w-4" />
                <span className="sr-only">Change Photo</span>
            </Button>
        </div>
      </TableCell>
      <TableCell className="font-medium">
        {student.firstName} {student.lastName}
      </TableCell>
       <TableCell className="hidden md:table-cell">
        Class {student.class} - {student.section}
      </TableCell>
      <TableCell className="hidden md:table-cell">
        {student.email}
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
              <span className="sr-only">
                Toggle menu
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>
              Actions
            </DropdownMenuLabel>
            <DropdownMenuItem asChild>
              <Link href={`/admin/users/${student.id}`}>View Profile</Link>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleOpenEditStudentDialog(student)}>
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleOpenChangeSectionDialog(student)}>
              Change Section
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-destructive focus:text-destructive-foreground"
              onClick={() => handleDeleteStudent(student.id)}
            >
              Delete
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => handleResetPassword(`${student.firstName} ${student.lastName}`)}>
              Reset Password
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  );

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Student Roster</CardTitle>
          <CardDescription>
            Manage student accounts, either by class or through search.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Search all students..."
                className="pl-10"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
              />
            </div>
             <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline">
                    <FileDown className="mr-2" />
                    Export All
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => handleExport('csv', 'all')}>Export as CSV</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleExport('pdf', 'all')}>Export as PDF</DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {studentSearch ? (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="hidden w-[100px] sm:table-cell">Image</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead className="hidden md:table-cell">Class</TableHead>
                    <TableHead className="hidden md:table-cell">Email</TableHead>
                    <TableHead><span className="sr-only">Actions</span></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStudents.map(renderStudentRow)}
                </TableBody>
              </Table>
              {filteredStudents.length === 0 && (
                <div className="text-center text-muted-foreground p-8">
                  No students found matching your search.
                </div>
              )}
            </>
          ) : (
            <Accordion type="single" collapsible className="w-full">
              {sortedClasses.map((classInfo) => (
                <AccordionItem value={classInfo.name} key={classInfo.name}>
                  <div className="flex w-full items-center pr-2">
                    <AccordionTrigger className="flex-1 text-xl font-medium hover:no-underline">
                      <div className="flex items-center gap-3">
                        <Users className="h-6 w-6" />
                        <span>{classInfo.name}</span>
                      </div>
                    </AccordionTrigger>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button
                                variant="ghost"
                                size="sm"
                                className="ml-auto"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <FileDown className="mr-2 h-4 w-4" />
                                Export Class
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent onClick={(e) => e.stopPropagation()}>
                            <DropdownMenuItem onClick={() => handleExport('csv', 'class', { className: classInfo.name, students: getStudentsByClass(classInfo.name) })}>Export as CSV</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleExport('pdf', 'class', { className: classInfo.name, students: getStudentsByClass(classInfo.name) })}>Export as PDF</DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  <AccordionContent className="pl-4">
                    <Accordion type="single" collapsible className="w-full">
                      {classInfo.sections.map((section) => {
                        const sectionStudents = getStudentsByClassAndSection(
                          classInfo.name,
                          section
                        );
                        return (
                          <AccordionItem value={section} key={section}>
                             <div className="flex w-full items-center">
                              <AccordionTrigger className="flex-1 text-lg hover:no-underline">
                                <div className="text-left">Section {section} ({sectionStudents.length} students)</div>
                              </AccordionTrigger>
                               <div className="flex items-center gap-2 pl-2 ml-auto">
                                  <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <FileDown className="mr-2 h-4 w-4" />
                                            Export
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent onClick={(e) => e.stopPropagation()}>
                                        <DropdownMenuItem onClick={() => handleExport('csv', 'section', { className: classInfo.name, section, students: sectionStudents })}>Export as CSV</DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => handleExport('pdf', 'section', { className: classInfo.name, section, students: sectionStudents })}>Export as PDF</DropdownMenuItem>
                                    </DropdownMenuContent>
                                  </DropdownMenu>
                                  <Button
                                    size="sm"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleOpenAddStudentDialog(
                                        classInfo.name,
                                        section
                                      );
                                    }}
                                  >
                                    <PlusCircle className="mr-2 h-4 w-4" />
                                    Add Student
                                  </Button>
                                </div>
                            </div>
                            <AccordionContent>
                              <Table>
                                <TableHeader>
                                  <TableRow>
                                    <TableHead className="hidden w-[100px] sm:table-cell">Image</TableHead>
                                    <TableHead>Name</TableHead>
                                    <TableHead className="hidden md:table-cell">Email</TableHead>
                                    <TableHead><span className="sr-only">Actions</span></TableHead>
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  {sectionStudents.map((student) => (
                                    <TableRow key={student.id}>
                                      <TableCell className="hidden sm:table-cell">
                                        <div className="relative group w-16 h-16">
                                            <Image
                                            alt="Student avatar"
                                            className="aspect-square rounded-md object-cover"
                                            height="64"
                                            src={student.avatar}
                                            width="64"
                                            data-ai-hint="person portrait"
                                            />
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                className="absolute inset-0 m-auto h-8 w-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity bg-background/70 hover:bg-background"
                                                onClick={() => handlePhotoChange(student.id)}
                                            >
                                                <Camera className="h-4 w-4" />
                                                <span className="sr-only">Change Photo</span>
                                            </Button>
                                        </div>
                                      </TableCell>
                                      <TableCell className="font-medium">
                                        {student.firstName} {student.lastName}
                                      </TableCell>
                                      <TableCell className="hidden md:table-cell">
                                        {student.email}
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
                                              <span className="sr-only">
                                                Toggle menu
                                              </span>
                                            </Button>
                                          </DropdownMenuTrigger>
                                          <DropdownMenuContent align="end">
                                            <DropdownMenuLabel>
                                              Actions
                                            </DropdownMenuLabel>
                                            <DropdownMenuItem asChild>
                                              <Link href={`/admin/users/${student.id}`}>View Profile</Link>
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => handleOpenEditStudentDialog(student)}>
                                              Edit
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => handleOpenChangeSectionDialog(student)}>
                                              Change Section
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                              className="text-destructive focus:text-destructive-foreground"
                                              onClick={() => handleDeleteStudent(student.id)}
                                            >
                                              Delete
                                            </DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem onClick={() => handleResetPassword(`${student.firstName} ${student.lastName}`)}>
                                              Reset Password
                                            </DropdownMenuItem>
                                          </DropdownMenuContent>
                                        </DropdownMenu>
                                      </TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                              {sectionStudents.length === 0 && (
                                <div className="text-center text-muted-foreground p-8">
                                  No students in this section yet.
                                </div>
                              )}
                            </AccordionContent>
                          </AccordionItem>
                        );
                      })}
                    </Accordion>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
        </CardContent>
      </Card>
      <AddStudentDialog
        isOpen={isStudentFormOpen}
        onOpenChange={setIsStudentFormOpen}
        onSubmit={handleFormSubmit}
        classSection={selectedClassSection}
        student={studentToEdit}
      />
       {studentToMove && (
        <ChangeSectionDialog
          isOpen={isChangeSectionDialogOpen}
          onOpenChange={setIsChangeSectionDialogOpen}
          onSectionChange={handleSectionChange}
          student={studentToMove}
          classes={mockClasses}
        />
      )}
    </>
  );
}
