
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

// Helper to extract parts from a period string e.g. "Period 1 (9:00-10:00)"
function parsePeriod(periodString: string) {
    const match = periodString.match(/^(.*?)\s*\((.*?)-(.*?)\)$/);
    if (match) {
        return {
            name: match[1].trim(),
            startTime: match[2],
            endTime: match[3],
        };
    }
    // Handle cases like "Lunch" or periods without times
    return { name: periodString, startTime: '', endTime: '' };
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
  const [periodName, setPeriodName] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [subject, setSubject] = useState('');
  const [selectedTeacher, setSelectedTeacher] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen) {
      const parsed = periodToEdit ? parsePeriod(periodToEdit.period) : { name: '', startTime: '', endTime: '' };
      
      setSelectedDay(dayToEdit || days[0]);
      setPeriodName(periodToEdit ? parsed.name : periods[0]);
      setStartTime(parsed.startTime);
      setEndTime(parsed.endTime);
      setSubject(periodToEdit?.subject || '');
      setSelectedTeacher(periodToEdit?.teacherId || '');
    }
  }, [isOpen, dayToEdit, periodToEdit, days, periods]);

  const handleSubmit = () => {
    if (!selectedDay || !periodName || !subject || !selectedTeacher || (startTime && !endTime) || (!startTime && endTime)) {
      toast({
        variant: 'destructive',
        title: 'Missing Information',
        description: 'Please fill out all fields. If providing a time, both start and end times are required.',
      });
      return;
    }
    
    // Reconstruct the period string
    const finalPeriodString = startTime && endTime 
        ? `${periodName} (${startTime}-${endTime})`
        : periodName;

    onSave(selectedDay, finalPeriodString, subject, selectedTeacher);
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
                <Label htmlFor="period-name-input">Period Name</Label>
                <Input
                id="period-name-input"
                placeholder="e.g., Period 1"
                value={periodName}
                onChange={(e) => setPeriodName(e.target.value)}
                />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
                <Label htmlFor="start-time-input">Start Time</Label>
                <Input
                id="start-time-input"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                />
            </div>
            <div className="space-y-2">
                <Label htmlFor="end-time-input">End Time</Label>
                <Input
                id="end-time-input"
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                />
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
