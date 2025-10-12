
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

interface BulkChangeSectionDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSectionChange: (newClass: string, newSection: string) => void;
  studentCount: number;
  classes: { name: string; sections: string[] }[];
}

export function BulkChangeSectionDialog({
  isOpen,
  onOpenChange,
  onSectionChange,
  studentCount,
  classes,
}: BulkChangeSectionDialogProps) {
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [availableSections, setAvailableSections] = useState<string[]>([]);

  useEffect(() => {
    if (selectedClass) {
        const classData = classes.find(c => c.name === selectedClass);
        setAvailableSections(classData ? classData.sections : []);
        setSelectedSection(''); // Reset section when class changes
    } else {
        setAvailableSections([]);
    }
  }, [selectedClass, classes]);

  useEffect(() => {
    if (isOpen) {
      setSelectedClass('');
      setSelectedSection('');
    }
  }, [isOpen]);

  const handleSubmit = () => {
    if (selectedClass && selectedSection) {
      onSectionChange(selectedClass, selectedSection);
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Bulk Change Section</DialogTitle>
          <DialogDescription>
            Select the new class and section for the {studentCount} selected students.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="class-select">New Class</Label>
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
            <Label htmlFor="section-select">New Section</Label>
            <Select onValueChange={setSelectedSection} value={selectedSection} disabled={!selectedClass}>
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
          <Button type="button" onClick={handleSubmit} disabled={!selectedClass || !selectedSection}>Save Changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
