

'use client';

import { useState, useMemo, useEffect } from 'react';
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
import { MoreHorizontal, PlusCircle, Users, Search, FileDown, Camera, X, ArrowRight, Megaphone } from 'lucide-react';
import { mockClasses as defaultClasses, mockStudents as defaultStudents } from '@/lib/mock-data';
import Image from 'next/image';
import type { Student } from '@/lib/types';
import { AddStudentDialog, AddStudentFormValues } from './add-student-dialog';
import { ChangeSectionDialog } from './change-section-dialog';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { Checkbox } from '@/components/ui/checkbox';
import { BulkChangeSectionDialog } from './bulk-change-section-dialog';
import { AddClassDialog, AddClassFormValues } from './add-class-dialog';
import { AddSectionDialog, AddSectionFormValues } from './add-section-dialog';
import { useRouter } from 'next/navigation';

export function StudentManagement() {
  const [students, setStudents] = useState<Student[]>(defaultStudents);
  const [mockClasses, setMockClasses] = useState(defaultClasses);
  const [studentSearch, setStudentSearch] = useState('');
  const [isStudentFormOpen, setIsStudentFormOpen] = useState(false);
  const [isAddClassDialogOpen, setIsAddClassDialogOpen] = useState(false);
  const [isAddSectionDialogOpen, setIsAddSectionDialogOpen] = useState(false);
  const [classToAddTo, setClassToAddTo] = useState<string | null>(null);
  const [isChangeSectionDialogOpen, setIsChangeSectionDialogOpen] = useState(false);
  const [isBulkChangeSectionDialogOpen, setIsBulkChangeSectionDialogOpen] = useState(false);
  const [selectedClassSection, setSelectedClassSection] = useState<{
    className: string;
    section: string;
  } | null>(null);
  const [studentToMove, setStudentToMove] = useState<Student | null>(null);
  const [studentToEdit, setStudentToEdit] = useState<Student | null>(null);
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const { toast } = useToast();
  const router = useRouter();


  const activeStudents = useMemo(() => {
    if (studentSearch) {
      const searchLower = studentSearch.toLowerCase();
      return students.filter(s => 
        s.firstName.toLowerCase().includes(searchLower) ||
        s.lastName.toLowerCase().includes(searchLower) ||
        (s.email && s.email.toLowerCase().includes(searchLower))
      );
    }
    return students;
  }, [studentSearch, students]);

  useEffect(() => {
    // Clear selection when search term changes to avoid confusion
    setSelectedStudentIds([]);
  }, [studentSearch]);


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

  const handleStudentFormSubmit = (formData: AddStudentFormValues) => {
    if (studentToEdit) {
        // Edit existing student
        const updatedStudentData = {
            ...studentToEdit,
            ...formData,
            name: `${formData.firstName} ${formData.lastName}`,
        };

        const updatedStudents = students.map(s => 
            s.id === studentToEdit.id ? updatedStudentData : s
        );
        setStudents(updatedStudents);

        const studentIndexInDefault = defaultStudents.findIndex(s => s.id === studentToEdit.id);
        if (studentIndexInDefault !== -1) {
            defaultStudents[studentIndexInDefault] = updatedStudentData;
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
        fees: {
            isHostelOpted: false,
            isBusOpted: false,
            tuition: 40000,
            hostel: 15000,
            bus: 5000,
        },
        payments: [],
      };
      const updatedStudents = [...students, newStudent];
      setStudents(updatedStudents);
      defaultStudents.push(newStudent);
      toast({ title: 'Student Added', description: 'The new student has been added to the roster.' });
    }
    setStudentToEdit(null);
  };

  const handleAddClassSubmit = (data: AddClassFormValues) => {
    // For sections, we need to create them with a default null inchargeId
    const newSections = data.sections.split(',').map(s => ({ name: s.trim(), inchargeId: null })).filter(s => s.name);
    
    const newClass = {
        name: data.name,
        sections: newSections
    };

    if (mockClasses.some(c => c.name === newClass.name)) {
        toast({
            variant: 'destructive',
            title: 'Class Exists',
            description: `${newClass.name} already exists.`,
        });
        return;
    }

    setMockClasses(prev => [...prev, newClass]);
    defaultClasses.push(newClass);

    toast({
        title: 'Class Added',
        description: `${newClass.name} with sections ${newSections.map(s=>s.name).join(', ')} has been created.`
    });
  };

  const handleOpenAddSectionDialog = (className: string) => {
    setClassToAddTo(className);
    setIsAddSectionDialogOpen(true);
  };
  
  const handleAddSectionSubmit = (data: AddSectionFormValues) => {
    if (!classToAddTo) return;

    const newSections = data.sections.split(',').map(s => ({ name: s.trim(), inchargeId: null })).filter(s => s.name);
    
    setMockClasses(prevClasses => {
        return prevClasses.map(c => {
            if (c.name === classToAddTo) {
                const existingSectionNames = new Set(c.sections.map(s => s.name));
                const uniqueNewSections = newSections.filter(ns => !existingSectionNames.has(ns.name));
                
                if (uniqueNewSections.length < newSections.length) {
                     toast({
                        variant: 'destructive',
                        title: 'Duplicate Section',
                        description: `One or more sections already exist in ${classToAddTo}.`,
                    });
                }
                
                if(uniqueNewSections.length > 0) {
                    toast({
                        title: 'Sections Added',
                        description: `Added sections: ${uniqueNewSections.map(s => s.name).join(', ')} to ${classToAddTo}.`
                    });
                }
                
                const updatedSections = [...c.sections, ...uniqueNewSections].sort((a, b) => a.name.localeCompare(b.name));
                
                // Also update the default export
                const defaultClassIndex = defaultClasses.findIndex(dc => dc.name === classToAddTo);
                if (defaultClassIndex !== -1) {
                    defaultClasses[defaultClassIndex].sections = updatedSections;
                }

                return { ...c, sections: updatedSections };
            }
            return c;
        });
    });
  };

  const handleDeleteStudent = (studentId: string) => {
    const updatedStudents = students.filter(s => s.id !== studentId);
    setStudents(updatedStudents);
    const index = defaultStudents.findIndex(s => s.id === studentId);
    if(index !== -1) defaultStudents.splice(index, 1);
    toast({ title: 'Student Deleted', description: 'The student has been removed from the roster.' });
  };

  const handleSectionChange = (studentId: string, newClass: string, newSection: string) => {
    const classNumber = newClass.split(' ')[1];
    const updatedStudents = students.map(s => 
      s.id === studentId 
        ? { ...s, class: classNumber, section: newSection } 
        : s
    );
    setStudents(updatedStudents);

    const studentIndex = defaultStudents.findIndex(s => s.id === studentId);
    if(studentIndex !== -1) {
      defaultStudents[studentIndex].class = classNumber;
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
    studentsToExport: Student[]
  ) => {
    if (studentsToExport.length === 0) {
      toast({ variant: 'destructive', title: 'Export Failed', description: 'No students to export.' });
      return;
    }
    const formatUpper = format.toUpperCase();
    const description = `A ${formatUpper} file with ${studentsToExport.length} student(s) is being generated.`;
    toast({ title: `Exporting Students as ${formatUpper}`, description });
    console.log(`Exporting ${studentsToExport.length} students:`, studentsToExport);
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

  const toggleSelectAll = (sectionStudents: Student[]) => {
    const allSelected = sectionStudents.every(s => selectedStudentIds.includes(s.id));
    if (allSelected) {
      setSelectedStudentIds(prev => prev.filter(id => !sectionStudents.some(s => s.id === id)));
    } else {
      setSelectedStudentIds(prev => [...new Set([...prev, ...sectionStudents.map(s => s.id)])]);
    }
  };

  const handleBulkDelete = () => {
    // Update local state
    setStudents(prevStudents => prevStudents.filter(s => !selectedStudentIds.includes(s.id)));
    
    // Update master mock data
    const selectedSet = new Set(selectedStudentIds);
    const updatedDefaultStudents = defaultStudents.filter(s => !selectedSet.has(s.id));
    // This is tricky; we need to mutate the original array for other components to see the change.
    defaultStudents.length = 0;
    Array.prototype.push.apply(defaultStudents, updatedDefaultStudents);

    toast({ title: `${selectedStudentIds.length} Students Deleted`, description: 'The selected students have been removed.' });
    setSelectedStudentIds([]);
  };

  const handleBulkSectionChange = (newClass: string, newSection: string) => {
    const classNumber = newClass.split(' ')[1];
    const updatedStudents = students.map(s => 
      selectedStudentIds.includes(s.id)
        ? { ...s, class: classNumber, section: newSection } 
        : s
    );
    setStudents(updatedStudents);

    selectedStudentIds.forEach(id => {
      const studentIndex = defaultStudents.findIndex(s => s.id === id);
      if(studentIndex !== -1) {
        defaultStudents[studentIndex].class = classNumber;
        defaultStudents[studentIndex].section = newSection;
      }
    });
    toast({ title: 'Students Moved', description: `${selectedStudentIds.length} students moved to ${newClass}, Section ${newSection}.` });
    setSelectedStudentIds([]);
  };
  
  const renderStudentRow = (student: Student, isBulk: boolean) => (
    <TableRow 
        key={student.id} 
        data-state={selectedStudentIds.includes(student.id) ? 'selected' : ''}
    >
      {isBulk && (
        <TableCell className="p-2" onClick={(e) => e.stopPropagation()}>
          <Checkbox
            checked={selectedStudentIds.includes(student.id)}
            onCheckedChange={() => {
              setSelectedStudentIds(prev => 
                prev.includes(student.id) 
                ? prev.filter(id => id !== student.id)
                : [...prev, student.id]
              );
            }}
            aria-label={`Select student ${student.name}`}
          />
        </TableCell>
      )}
      <TableCell className="p-2 hidden sm:table-cell">
        <Link href={`/admin/users/${student.id}`} className="block relative group w-16 h-16">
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
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); handlePhotoChange(student.id); }}
            >
                <Camera className="h-4 w-4" />
                <span className="sr-only">Change Photo</span>
            </Button>
        </Link>
      </TableCell>
      <TableCell className="font-medium p-2">
        <Link href={`/admin/users/${student.id}`} className="hover:underline">
            {student.firstName} {student.lastName}
        </Link>
      </TableCell>
      <TableCell className="hidden md:table-cell p-2">
        <Link href={`/admin/users/${student.id}`} className="hover:underline">
          Class {student.class} - {student.section}
        </Link>
      </TableCell>
      <TableCell className="hidden md:table-cell p-2">
         <Link href={`/admin/users/${student.id}`} className="hover:underline">
            {student.email}
         </Link>
      </TableCell>
      <TableCell className="p-2 text-right" onClick={(e) => e.stopPropagation()}>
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

  const BulkActionsToolbar = () => (
    <div className="flex items-center justify-between gap-4 mb-4 border rounded-lg p-2 bg-muted/50">
        <div className="flex items-center gap-2">
            <span className="font-medium text-sm">{selectedStudentIds.length} selected</span>
        </div>
        <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setIsBulkChangeSectionDialogOpen(true)}>
                <ArrowRight className="mr-2 h-4 w-4" /> Change Section
            </Button>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm"><FileDown className="mr-2 h-4 w-4" />Export</Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                <DropdownMenuItem onClick={() => handleExport('csv', students.filter(s => selectedStudentIds.includes(s.id)))}>Export as CSV</DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleExport('pdf', students.filter(s => selectedStudentIds.includes(s.id)))}>Export as PDF</DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
            <Button variant="destructive" size="sm" onClick={handleBulkDelete}>
                <X className="mr-2 h-4 w-4" /> Delete
            </Button>
        </div>
    </div>
  );

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Student Roster</CardTitle>
              <CardDescription>
                Managing {students.length} students across {mockClasses.length} classes.
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
                <Button asChild>
                    <Link href="/admin/communication">
                        <Megaphone className="mr-2" />
                        Send Notice to Students
                    </Link>
                </Button>
                <Button onClick={() => setIsAddClassDialogOpen(true)}>
                    <PlusCircle className="mr-2" />
                    Add Class
                </Button>
            </div>
          </div>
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
                    <DropdownMenuItem onClick={() => handleExport('csv', students)}>Export as CSV</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleExport('pdf', students)}>Export as PDF</DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {selectedStudentIds.length > 0 && <BulkActionsToolbar />}

          {studentSearch ? (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="p-2 w-10">
                      <Checkbox
                        checked={activeStudents.length > 0 && selectedStudentIds.length === activeStudents.length}
                        onCheckedChange={() => {
                          const allSelected = activeStudents.length > 0 && selectedStudentIds.length === activeStudents.length;
                          if (allSelected) {
                            setSelectedStudentIds(prev => prev.filter(id => !activeStudents.some(s => s.id === id)));
                          } else {
                            setSelectedStudentIds(prev => [...new Set([...prev, ...activeStudents.map(s => s.id)])]);
                          }
                        }}
                      />
                    </TableHead>
                    <TableHead className="hidden w-[100px] sm:table-cell p-2">Image</TableHead>
                    <TableHead className="p-2">Name</TableHead>
                    <TableHead className="hidden md:table-cell p-2">Class</TableHead>
                    <TableHead className="hidden md:table-cell p-2">Email</TableHead>
                    <TableHead className="p-2 text-right"><span className="sr-only">Actions</span></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {activeStudents.map(student => renderStudentRow(student, true))}
                </TableBody>
              </Table>
              {activeStudents.length === 0 && (
                <div className="text-center text-muted-foreground p-8">
                  No students found matching your search.
                </div>
              )}
            </>
          ) : (
            <Accordion type="single" collapsible className="w-full">
              {sortedClasses.map((classInfo) => {
                const classStudents = getStudentsByClass(classInfo.name);
                return (
                  <AccordionItem value={classInfo.name} key={classInfo.name}>
                    <div className="flex w-full items-center pr-2">
                      <AccordionTrigger className="flex-1 text-xl font-medium hover:no-underline">
                        <div className="flex items-center gap-3">
                          <Users className="h-6 w-6" />
                          <span>{classInfo.name} ({classStudents.length} students)</span>
                        </div>
                      </AccordionTrigger>
                      <div className="flex items-center gap-2 pl-2 ml-auto">
                          <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                  e.stopPropagation();
                                  handleOpenAddSectionDialog(classInfo.name);
                              }}
                          >
                              <PlusCircle className="mr-2 h-4 w-4" />
                              Add Section
                          </Button>
                          <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                  <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={(e) => e.stopPropagation()}
                                  >
                                      <FileDown className="mr-2 h-4 w-4" />
                                      Export Class
                                  </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent onClick={(e) => e.stopPropagation()}>
                                  <DropdownMenuItem onClick={() => handleExport('csv', getStudentsByClass(classInfo.name))}>Export as CSV</DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleExport('pdf', getStudentsByClass(classInfo.name))}>Export as PDF</DropdownMenuItem>
                              </DropdownMenuContent>
                          </DropdownMenu>
                      </div>
                    </div>
                    <AccordionContent className="pl-4">
                      <Accordion type="single" collapsible className="w-full">
                        {classInfo.sections.map((section) => {
                          const sectionStudents = getStudentsByClassAndSection(
                            classInfo.name,
                            section.name
                          );
                          const allInSectionSelected = sectionStudents.length > 0 && sectionStudents.every(s => selectedStudentIds.includes(s.id));
                          
                          return (
                            <AccordionItem value={section.name} key={section.name}>
                               <div className="flex w-full items-center">
                                <AccordionTrigger className="flex-1 text-lg hover:no-underline">
                                  <div className="text-left">Section {section.name} ({sectionStudents.length} students)</div>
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
                                          <DropdownMenuItem onClick={() => handleExport('csv', sectionStudents)}>Export as CSV</DropdownMenuItem>
                                          <DropdownMenuItem onClick={() => handleExport('pdf', sectionStudents)}>Export as PDF</DropdownMenuItem>
                                      </DropdownMenuContent>
                                    </DropdownMenu>
                                    <Button
                                      size="sm"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleOpenAddStudentDialog(
                                          classInfo.name,
                                          section.name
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
                                      <TableHead className="p-2 w-10">
                                        <Checkbox 
                                          checked={allInSectionSelected}
                                          onCheckedChange={() => toggleSelectAll(sectionStudents)}
                                        />
                                      </TableHead>
                                      <TableHead className="hidden w-[100px] sm:table-cell p-2">Image</TableHead>
                                      <TableHead className="p-2">Name</TableHead>
                                      <TableHead className="hidden md:table-cell p-2">Class</TableHead>
                                      <TableHead className="hidden md:table-cell p-2">Email</TableHead>
                                      <TableHead className="p-2 text-right"><span className="sr-only">Actions</span></TableHead>
                                    </TableRow>
                                  </TableHeader>
                                  <TableBody>
                                    {sectionStudents.map((student) => renderStudentRow(student, true))}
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
                )})}
            </Accordion>
          )}
        </CardContent>
      </Card>
      <AddClassDialog 
        isOpen={isAddClassDialogOpen}
        onOpenChange={setIsAddClassDialogOpen}
        onSubmit={handleAddClassSubmit}
      />
      <AddSectionDialog
        isOpen={isAddSectionDialogOpen}
        onOpenChange={setIsAddSectionDialogOpen}
        onSubmit={handleAddSectionSubmit}
        className={classToAddTo}
      />
      <AddStudentDialog
        isOpen={isStudentFormOpen}
        onOpenChange={setIsStudentFormOpen}
        onSubmit={handleStudentFormSubmit}
        classSection={selectedClassSection}
        student={studentToEdit}
      />
       {studentToMove && (
        <ChangeSectionDialog
          isOpen={isChangeSectionDialogOpen}
          onOpenChange={setIsChangeSectionDialogOpen}
          onSectionChange={handleSectionChange}
          student={studentToMove}
          classes={mockClasses.map(c => ({ name: c.name, sections: c.sections.map(s => s.name) }))}
        />
      )}
      {selectedStudentIds.length > 0 && (
        <BulkChangeSectionDialog 
          isOpen={isBulkChangeSectionDialogOpen}
          onOpenChange={setIsBulkChangeSectionDialogOpen}
          onSectionChange={handleBulkSectionChange}
          studentCount={selectedStudentIds.length}
          classes={mockClasses.map(c => ({ name: c.name, sections: c.sections.map(s => s.name) }))}
        />
      )}
    </>
  );
}
