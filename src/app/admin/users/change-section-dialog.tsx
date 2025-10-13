
'use client';

import { useState, useEffect } from 'react';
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
import { Label } from '@/components/ui/label';
import type { Student } from '@/lib/types';

interface ChangeSectionDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSectionChange: (studentId: string, newClass: string, newSection: string) => void;
  student: Student;
  classes: { name: string; sections: string[] }[];
}

export function ChangeSectionDialog({
  isOpen,
  onOpenChange,
  onSectionChange,
  student,
  classes,
}: ChangeSectionDialogProps) {
  const currentClassName = `Class ${student.class}`;
  const [selectedClass, setSelectedClass] = useState(currentClassName);
  const [selectedSection, setSelectedSection] = useState(student.section);
  const [availableSections, setAvailableSections] = useState<string[]>([]);

  useEffect(() => {
    const classData = classes.find(c => c.name === selectedClass);
    setAvailableSections(classData ? classData.sections : []);
    if (classData && !classData.sections.includes(selectedSection)) {
      setSelectedSection(classData.sections[0] || '');
    }
  }, [selectedClass, classes, selectedSection]);

  useEffect(() => {
    if (isOpen) {
      setSelectedClass(currentClassName);
      setSelectedSection(student.section);
    }
  }, [isOpen, student, currentClassName]);

  const handleSubmit = () => {
    onSectionChange(student.id, selectedClass, selectedSection);
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Change Section for {student.name}</DialogTitle>
          <DialogDescription>
            Select the new class and section for this student.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="class-select">Class</Label>
            <Select onValueChange={setSelectedClass} value={selectedClass}>
              <SelectTrigger id="class-select">
                <SelectValue placeholder="Select a class" />
              </SelectTrigger>
              <SelectContent>
                {classes.map(c => (
                  <SelectItem key={c.name} value={c.name}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="section-select">Section</Label>
            <Select onValueChange={setSelectedSection} value={selectedSection}>
              <SelectTrigger id="section-select">
                <SelectValue placeholder="Select a section" />
              </SelectTrigger>
              <SelectContent>
                {availableSections.map(s => (
                  <SelectItem key={s} value={s}>
                    Section {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" onClick={handleSubmit}>Save Changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
