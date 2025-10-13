
'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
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
  SelectGroup,
  SelectLabel,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import {
  mockClasses,
  mockTeachers,
  mockTimetables as defaultTimetables,
} from '@/lib/mock-data';
import type { Timetable, Period, Teacher, SchoolClass } from '@/lib/types';
import { EditTimetableDialog } from './edit-timetable-dialog';
import { useToast } from '@/hooks/use-toast';

const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const periods = [
  'Period 1 (9:00-10:00)',
  'Period 2 (10:00-11:00)',
  'Period 3 (11:00-12:00)',
  'Lunch (12:00-1:00)',
  'Period 4 (1:00-2:00)',
  'Period 5 (2:00-3:00)',
];

export default function TimetablePage() {
  const [selectedClass, setSelectedClass] = useState<SchoolClass | null>(null);
  const [selectedSection, setSelectedSection] = useState<string | null>(null);
  const [mockTimetables, setMockTimetables] = useState(defaultTimetables);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [periodToEdit, setPeriodToEdit] = useState<Period | null>(null);
  const [dayToEdit, setDayToEdit] = useState<string | null>(null);

  const { toast } = useToast();

  const handleClassSelect = (className: string) => {
    const classData = mockClasses.find((c) => c.name === className);
    setSelectedClass(classData || null);
    setSelectedSection(null);
  };

  const handleSectionSelect = (sectionName: string) => {
    setSelectedSection(sectionName);
  };

  const currentTimetable =
    selectedClass && selectedSection
      ? mockTimetables.find(
          (t) =>
            t.classId === selectedClass.name.split(' ')[1] &&
            t.sectionId === selectedSection
        ) || null
      : null;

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
    const classId = selectedClass.name.split(' ')[1];

    setMockTimetables((prevTimetables) => {
      const timetableExists = prevTimetables.some(
        (t) => t.classId === classId && t.sectionId === selectedSection
      );

      let updatedTimetables;

      if (!timetableExists) {
        const newTimetable: Timetable = {
          id: `TT-${classId}-${selectedSection}`,
          classId: classId,
          sectionId: selectedSection,
          schedule: {
            [day]: [{ period: periodString, subject, teacherId }],
          },
        };
        updatedTimetables = [...prevTimetables, newTimetable];
      } else {
        updatedTimetables = prevTimetables.map((timetable) => {
          if (
            timetable.classId === classId &&
            timetable.sectionId === selectedSection
          ) {
            const newSchedule = { ...timetable.schedule };
            const daySchedule = newSchedule[day] ? [...newSchedule[day]] : [];
            const existingPeriodIndex = daySchedule.findIndex(
              (p) => p.period === periodString
            );

            if (existingPeriodIndex > -1) {
              daySchedule[existingPeriodIndex] = {
                ...daySchedule[existingPeriodIndex],
                subject,
                teacherId,
              };
            } else {
              daySchedule.push({ period: periodString, subject, teacherId });
            }
            newSchedule[day] = daySchedule;
            return { ...timetable, schedule: newSchedule };
          }
          return timetable;
        });
      }
      // Also update the "master" mock data if you need persistence across navigations
      const masterIndex = defaultTimetables.findIndex(t => t.id === `TT-${classId}-${selectedSection}`);
      if (masterIndex !== -1) {
        const tt = updatedTimetables.find(t => t.id === `TT-${classId}-${selectedSection}`);
        if(tt) defaultTimetables[masterIndex] = tt;
      } else {
         const tt = updatedTimetables.find(t => t.id === `TT-${classId}-${selectedSection}`);
         if(tt) defaultTimetables.push(tt);
      }


      return updatedTimetables;
    });

    toast({
      title: 'Timetable Updated',
      description: `Schedule for ${day}, ${periodString} has been saved.`,
    });
  };

  const handleDeletePeriod = (day: string, periodString: string) => {
    if (!currentTimetable) return;

    const newSchedule = JSON.parse(JSON.stringify(currentTimetable.schedule));
    if (newSchedule[day]) {
      newSchedule[day] = newSchedule[day].filter(
        (p: Period) => p.period !== periodString
      );
    }
    const newTimetable = { ...currentTimetable, schedule: newSchedule };
    setMockTimetables((prev) =>
      prev.map((t) => (t.id === newTimetable.id ? newTimetable : t))
    );

    toast({
      variant: 'destructive',
      title: 'Period Removed',
      description: `The period has been removed from the schedule for ${day}.`,
    });
  };

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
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

        <Card>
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
          <Card>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>
                    Timetable for {selectedClass.name} - Section {selectedSection}
                  </CardTitle>
                  <CardDescription>
                    Weekly schedule of subjects and teachers.
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" disabled>
                        <History className="mr-2" /> View History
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
                      {periods.map((p) => (
                        <TableHead key={p}>{p}</TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {daysOfWeek.map((day) => (
                      <TableRow key={day}>
                        <TableCell className="font-semibold">{day}</TableCell>
                        {periods.map((period) => {
                          if (period === 'Lunch') {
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
                            <TableCell key={period}>
                              {periodData ? (
                                <Card className="bg-background hover:bg-muted/50 transition-colors group">
                                  <CardContent className="p-3 space-y-2 relative">
                                    <div className="flex items-center gap-2 font-semibold">
                                      <BookCopy className="h-4 w-4 text-primary" />
                                      {periodData.subject}
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                      <Users className="h-4 w-4" />
                                      {teacher?.name || 'N/A'}
                                    </div>
                                    <div className="absolute top-1 right-1 flex opacity-0 group-hover:opacity-100 transition-opacity">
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
                                <Button variant="ghost" className="w-full h-full" onClick={() => handleEditPeriod(day, {period, subject: '', teacherId: ''})}>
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
