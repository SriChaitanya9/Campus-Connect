
'use client';

import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import type { Teacher, Period } from '@/lib/types';
import { mockTeachers } from '@/lib/mock-data';

interface EditTimetableDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSave: (
    day: string,
    period: string,
    subject: string,
    teacherId: string
  ) => void;
  teachers: Teacher[];
  periodToEdit: Period | null;
  dayToEdit: string | null;
  periods: string[];
  days: string[];
}

export function EditTimetableDialog({
  isOpen,
  onOpenChange,
  onSave,
  teachers,
  periodToEdit,
  dayToEdit,
  periods,
  days,
}: EditTimetableDialogProps) {
  const [selectedDay, setSelectedDay] = useState('');
  const [selectedPeriod, setSelectedPeriod] = useState('');
  const [subject, setSubject] = useState('');
  const [selectedTeacher, setSelectedTeacher] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen) {
      setSelectedDay(dayToEdit || days[0]);
      setSelectedPeriod(periodToEdit?.period || periods[0]);
      setSubject(periodToEdit?.subject || '');
      setSelectedTeacher(periodToEdit?.teacherId || '');
    }
  }, [isOpen, dayToEdit, periodToEdit, days, periods]);

  const handleSubmit = () => {
    if (!selectedDay || !selectedPeriod || !subject || !selectedTeacher) {
      toast({
        variant: 'destructive',
        title: 'Missing Information',
        description: 'Please fill out all fields to save the period.',
      });
      return;
    }
    onSave(selectedDay, selectedPeriod, subject, selectedTeacher);
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add / Edit Period</DialogTitle>
          <DialogDescription>
            Assign a subject and teacher to a specific time slot.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="day-select">Day of Week</Label>
              <Select onValueChange={setSelectedDay} value={selectedDay}>
                <SelectTrigger id="day-select">
                  <SelectValue placeholder="Select a day" />
                </SelectTrigger>
                <SelectContent>
                  {days.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="period-select">Period</Label>
              <Select onValueChange={setSelectedPeriod} value={selectedPeriod}>
                <SelectTrigger id="period-select">
                  <SelectValue placeholder="Select a period" />
                </SelectTrigger>
                <SelectContent>
                  {periods.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="subject-input">Subject</Label>
            <Input
              id="subject-input"
              placeholder="e.g., Physics"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="teacher-select">Teacher</Label>
            <Select onValueChange={setSelectedTeacher} value={selectedTeacher}>
              <SelectTrigger id="teacher-select">
                <SelectValue placeholder="Select a teacher" />
              </SelectTrigger>
              <SelectContent>
                {teachers.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button type="button" onClick={handleSubmit}>
            Save Period
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
