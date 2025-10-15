
'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  ArrowLeft,
  BookCopy,
  Clock,
  Edit,
  PlusCircle,
  Trash2,
  Users,
  History,
  Printer,
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  mockClasses,
  mockTeachers,
  mockTimetables as defaultTimetables,
} from '@/lib/mock-data';
import type { Timetable, Period, Teacher, SchoolClass } from '@/lib/types';
import { EditTimetableDialog } from './edit-timetable-dialog';
import { useToast } from '@/hooks/use-toast';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip';

const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const displayPeriods = [
  'Period 1 (9:00-10:00)',
  'Period 2 (10:00-11:00)',
  'Period 3 (11:00-12:00)',
  'Lunch (12:00-1:00)',
  'Period 4 (1:00-2:00)',
  'Period 5 (2:00-3:00)',
];
const periods = displayPeriods.map(p => p.split(' (')[0]);


export default function TimetablePage() {
  const [selectedClass, setSelectedClass] = useState<SchoolClass | null>(null);
  const [selectedSection, setSelectedSection] = useState<string | null>(null);
  const [mockTimetables, setMockTimetables] = useState(defaultTimetables);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [periodToEdit, setPeriodToEdit] = useState<Period | null>(null);
  const [dayToEdit, setDayToEdit] = useState<string | null>(null);

  const { toast } = useToast();

  const currentTimetable = useMemo(() => {
    if (selectedClass && selectedSection) {
      return mockTimetables.find(
        (t) =>
          t.classId === selectedClass.name.split(' ')[1] &&
          t.sectionId === selectedSection
      );
    }
    return null;
  }, [selectedClass, selectedSection, mockTimetables]);


  const handleClassSelect = (className: string) => {
    const classData = mockClasses.find((c) => c.name === className);
    setSelectedClass(classData || null);
    setSelectedSection(null);
  };

  const handleSectionSelect = (sectionName: string) => {
    setSelectedSection(sectionName);
  };

  const handleEditPeriod = (day: string, period: Period | null) => {
    setDayToEdit(day);
    setPeriodToEdit(period);
    setIsEditDialogOpen(true);
  };

  const handleSavePeriod = (
    day: string,
    periodString: string,
    subject: string,
    teacherId: string
  ) => {
    if (!selectedClass || !selectedSection) return;

    setMockTimetables((prevTimetables) => {
      const classId = selectedClass.name.split(' ')[1];
      const newTimetables = JSON.parse(JSON.stringify(prevTimetables));

      let timetableToUpdate = newTimetables.find(
        (t: Timetable) => t.classId === classId && t.sectionId === selectedSection
      );

      if (!timetableToUpdate) {
        timetableToUpdate = {
          id: `TT-${classId}-${selectedSection}`,
          classId: classId,
          sectionId: selectedSection,
          schedule: {},
        };
        newTimetables.push(timetableToUpdate);
      }

      if (!timetableToUpdate.schedule[day]) {
        timetableToUpdate.schedule[day] = [];
      }
      
      const newPeriod: Period = { period: periodString, subject, teacherId };

      const existingPeriodName = periodToEdit?.period;
      const existingPeriodIndex = timetableToUpdate.schedule[day].findIndex(
        (p: Period) => p.period === existingPeriodName
      );

      if (periodToEdit && existingPeriodIndex !== -1) {
        timetableToUpdate.schedule[day][existingPeriodIndex] = newPeriod;
      } else {
         const targetPeriodName = periodString.split(' (')[0];
         const periodIndexInDay = timetableToUpdate.schedule[day].findIndex((p:Period) => p.period.startsWith(targetPeriodName));
         if(periodIndexInDay !== -1) {
            timetableToUpdate.schedule[day][periodIndexInDay] = newPeriod;
         } else {
           timetableToUpdate.schedule[day].push(newPeriod);
         }
      }
      
      // We don't need to update defaultTimetables directly, state updates will handle UI
      
      return newTimetables;
    });
    
    toast({
      title: 'Timetable Updated',
      description: `Schedule for ${day}, ${periodString.split(' (')[0]} has been saved.`,
    });

    setPeriodToEdit(null);
  };

  const handleDeletePeriod = (day: string, periodString: string) => {
     if (!currentTimetable) return;

    const newTimetables = mockTimetables.map((t) => {
        if (t.id === currentTimetable.id) {
          const newSchedule = JSON.parse(JSON.stringify(t.schedule));
          if (newSchedule[day]) {
            newSchedule[day] = newSchedule[day].filter(
              (p: Period) => p.period !== periodString
            );
          }
          return { ...t, schedule: newSchedule };
        }
        return t;
      });

    setMockTimetables(newTimetables);


    toast({
      variant: 'destructive',
      title: 'Period Removed',
      description: `The period has been removed from the schedule for ${day}.`,
    });
  };

  const handlePrint = () => {
    const sidebar = document.querySelector('[data-sidebar="sidebar"]');
    const header = document.querySelector('main > header');
    
    if (sidebar) sidebar.classList.add('no-print');
    if (header) header.classList.add('no-print');

    window.print();

    // The timeout is to ensure the class is removed after the print dialog is handled.
    setTimeout(() => {
        if (sidebar) sidebar.classList.remove('no-print');
        if (header) header.classList.remove('no-print');
    }, 500);
  };

  return (
    <>
    <TooltipProvider>
      <div className="space-y-6">
        <div className="flex items-center justify-between print:hidden">
          <h1 className="font-headline text-3xl font-bold">
            Timetable Management
          </h1>
          <Button variant="outline" asChild>
            <Link href="/admin/dashboard">
              <ArrowLeft className="mr-2" />
              Back to Dashboard
            </Link>
          </Button>
        </div>

        <Card className="print:hidden">
          <CardHeader>
            <CardTitle>Select Class & Section</CardTitle>
            <CardDescription>
              Choose a class and section to view or manage its timetable.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex items-center gap-4">
            <Select onValueChange={handleClassSelect}>
              <SelectTrigger className="w-[280px]">
                <SelectValue placeholder="Select a class" />
              </SelectTrigger>
              <SelectContent>
                {mockClasses.map((c) => (
                  <SelectItem key={c.name} value={c.name}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {selectedClass && (
              <Select onValueChange={handleSectionSelect} value={selectedSection || ''}>
                <SelectTrigger className="w-[280px]">
                  <SelectValue placeholder="Select a section" />
                </SelectTrigger>
                <SelectContent>
                  {selectedClass.sections.map((s) => (
                    <SelectItem key={s.name} value={s.name}>
                      Section {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </CardContent>
        </Card>

        {selectedClass && selectedSection && (
          <Card id="timetable-card" className="print:shadow-none print:border-none">
            <CardHeader className="print:hidden">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>
                    Timetable for {selectedClass.name} - Section {selectedSection}
                  </CardTitle>
                  <CardDescription>
                    Weekly schedule of subjects and teachers. Click a cell to edit.
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span tabIndex={0}>
                          <Button variant="outline" disabled>
                              <History className="mr-2" /> View History
                          </Button>
                        </span>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Feature coming soon</p>
                      </TooltipContent>
                    </Tooltip>
                    <Button onClick={handlePrint}>
                        <Printer className="mr-2" /> Print Timetable
                    </Button>
                    <Button onClick={() => handleEditPeriod(daysOfWeek[0], null)}>
                        <PlusCircle className="mr-2" /> Add/Edit Period
                    </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto rounded-lg border">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="w-[150px]">
                        <div className="flex items-center gap-2">
                          <Clock /> Day / Time
                        </div>
                      </TableHead>
                      {displayPeriods.map((p) => (
                        <TableHead key={p}>{p}</TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {daysOfWeek.map((day) => (
                      <TableRow key={day}>
                        <TableCell className="font-semibold">{day}</TableCell>
                        {displayPeriods.map((period) => {
                          if (period.startsWith('Lunch')) {
                            return (
                                <TableCell key={period} className="bg-muted/30 text-center font-bold text-muted-foreground">
                                    LUNCH
                                </TableCell>
                            )
                          }
                          const periodData = currentTimetable?.schedule[
                            day
                          ]?.find((p) => p.period === period);
                          const teacher = periodData
                            ? mockTeachers.find(
                                (t) => t.id === periodData.teacherId
                              )
                            : null;
                          return (
                            <TableCell key={period} className="p-1 align-top">
                              {periodData ? (
                                <Card className="bg-background hover:bg-muted/50 transition-colors group h-full">
                                  <CardContent className="p-3 space-y-2 relative h-full flex flex-col justify-center">
                                    <div className="flex items-center gap-2 font-semibold">
                                      <BookCopy className="h-4 w-4 text-primary" />
                                      {periodData.subject}
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                      <Users className="h-4 w-4" />
                                      {teacher?.name || 'N/A'}
                                    </div>
                                    <div className="absolute top-1 right-1 flex opacity-0 group-hover:opacity-100 transition-opacity print:hidden">
                                         <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleEditPeriod(day, periodData)}>
                                            <Edit className="h-3 w-3" />
                                         </Button>
                                         <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => handleDeletePeriod(day, periodData.period)}>
                                            <Trash2 className="h-3 w-3" />
                                         </Button>
                                    </div>
                                  </CardContent>
                                </Card>
                              ) : (
                                <Button variant="ghost" className="w-full h-full min-h-[100px] print:hidden" onClick={() => handleEditPeriod(day, {period, subject: '', teacherId: ''})}>
                                    <PlusCircle className="text-muted-foreground" />
                                </Button>
                              )}
                            </TableCell>
                          );
                        })}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
      </TooltipProvider>
      {isEditDialogOpen && selectedClass && selectedSection && (
        <EditTimetableDialog
          isOpen={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          onSave={handleSavePeriod}
          teachers={mockTeachers}
          periodToEdit={periodToEdit}
          dayToEdit={dayToEdit}
          periods={periods.filter(p => p !== 'Lunch')}
          days={daysOfWeek}
        />
      )}
    </>
  );
}
