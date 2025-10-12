'use client';

import { useState } from 'react';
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
import { MoreHorizontal, PlusCircle, Users } from 'lucide-react';
import { mockClasses, mockStudents } from '@/lib/mock-data';
import Image from 'next/image';
import type { Student } from '@/lib/types';
import { AddStudentDialog } from './add-student-dialog';
import { ChangeSectionDialog } from './change-section-dialog';

export function StudentManagement() {
  const [students, setStudents] = useState<Student[]>(mockStudents);
  const [isAddStudentDialogOpen, setIsAddStudentDialogOpen] = useState(false);
  const [isChangeSectionDialogOpen, setIsChangeSectionDialogOpen] = useState(false);
  const [selectedClassSection, setSelectedClassSection] = useState<{
    className: string;
    section: string;
  } | null>(null);
  const [studentToMove, setStudentToMove] = useState<Student | null>(null);

  const handleOpenAddStudentDialog = (className: string, section: string) => {
    setSelectedClassSection({ className, section });
    setIsAddStudentDialogOpen(true);
  };

  const handleOpenChangeSectionDialog = (student: Student) => {
    setStudentToMove(student);
    setIsChangeSectionDialogOpen(true);
  };

  const handleAddStudent = (newStudentData: {
    name: string;
    email: string;
  }) => {
    if (!selectedClassSection) return;

    const newStudent: Student = {
      id: `S${Math.random().toString(36).substring(2, 7)}`,
      ...newStudentData,
      class: selectedClassSection.className.split(' ')[1],
      section: selectedClassSection.section,
      avatar: `https://picsum.photos/seed/${Math.random()}/100/100`,
    };

    setStudents((prevStudents) => [...prevStudents, newStudent]);
  };
  
  const handleDeleteStudent = (studentId: string) => {
    setStudents((prevStudents) => prevStudents.filter(s => s.id !== studentId));
  };

  const handleSectionChange = (studentId: string, newClass: string, newSection: string) => {
    setStudents(prevStudents => prevStudents.map(s => 
      s.id === studentId 
        ? { ...s, class: newClass.split(' ')[1], section: newSection } 
        : s
    ));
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

  const sortedClasses = [...mockClasses].sort((a, b) => {
    const classA = parseInt(a.name.split(' ')[1]);
    const classB = parseInt(b.name.split(' ')[1]);
    return classB - classA;
  });

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Student Roster</CardTitle>
          <CardDescription>
            Manage student accounts, grouped by class and section.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full">
            {sortedClasses.map((classInfo) => (
              <AccordionItem value={classInfo.name} key={classInfo.name}>
                <AccordionTrigger className="text-xl font-medium">
                  <div className="flex items-center gap-3">
                    <Users className="h-6 w-6" />
                    {classInfo.name}
                  </div>
                </AccordionTrigger>
                <AccordionContent className="pl-4">
                  <Accordion type="single" collapsible className="w-full">
                    {classInfo.sections.map((section) => {
                      const sectionStudents = getStudentsByClassAndSection(
                        classInfo.name,
                        section
                      );
                      return (
                        <AccordionItem value={section} key={section}>
                          <AccordionTrigger className="text-lg">
                            Section {section} ({sectionStudents.length} students)
                          </AccordionTrigger>
                          <AccordionContent>
                            <div className="flex justify-end mb-4">
                              <Button
                                size="sm"
                                onClick={() =>
                                  handleOpenAddStudentDialog(
                                    classInfo.name,
                                    section
                                  )
                                }
                              >
                                <PlusCircle className="mr-2 h-4 w-4" />
                                Add Student to Section {section}
                              </Button>
                            </div>
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead className="hidden w-[100px] sm:table-cell">
                                    <span className="sr-only">Image</span>
                                  </TableHead>
                                  <TableHead>Name</TableHead>
                                  <TableHead className="hidden md:table-cell">
                                    Email
                                  </TableHead>
                                  <TableHead>
                                    <span className="sr-only">Actions</span>
                                  </TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {sectionStudents.map((student) => (
                                  <TableRow key={student.id}>
                                    <TableCell className="hidden sm:table-cell">
                                      <Image
                                        alt="Student avatar"
                                        className="aspect-square rounded-md object-cover"
                                        height="64"
                                        src={student.avatar}
                                        width="64"
                                        data-ai-hint="person portrait"
                                      />
                                    </TableCell>
                                    <TableCell className="font-medium">
                                      {student.name}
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
                                          <DropdownMenuItem>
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
                                          <DropdownMenuItem>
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
        </CardContent>
      </Card>
      <AddStudentDialog
        isOpen={isAddStudentDialogOpen}
        onOpenChange={setIsAddStudentDialogOpen}
        onAddStudent={handleAddStudent}
        classSection={selectedClassSection}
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
