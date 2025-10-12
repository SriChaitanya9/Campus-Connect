
'use client';

import { useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import type { Teacher } from '@/lib/types';

const addTeacherSchema = z.object({
  firstName: z.string().min(2, 'First name is required'),
  lastName: z.string().min(2, 'Last name is required'),
  email: z.string().email('Please enter a valid email address'),
  contactNumber: z.string().regex(/^\d{10}$/, 'Enter a valid 10-digit phone number'),
  address: z.string().min(10, 'Address is required'),
  dateOfJoining: z.string().min(1, 'Date of joining is required'),
  qualifications: z.string().min(2, 'Qualifications are required'),
  subjects: z.string().min(2, 'At least one subject is required'),
  experience: z.string().min(1, 'Experience is required'),
  salary: z.string().min(1, 'Salary is required'),
  assignedClasses: z.string().optional(),
});

export type AddTeacherFormValues = z.infer<typeof addTeacherSchema>;

interface AddTeacherDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSubmit: (data: AddTeacherFormValues) => void;
  teacher?: Teacher | null;
}

export function AddTeacherDialog({
  isOpen,
  onOpenChange,
  onSubmit,
  teacher,
}: AddTeacherDialogProps) {
  const form = useForm<AddTeacherFormValues>({
    resolver: zodResolver(addTeacherSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      contactNumber: '',
      address: '',
      dateOfJoining: '',
      qualifications: '',
      subjects: '',
      experience: '',
      salary: '',
      assignedClasses: '',
    },
  });

  useEffect(() => {
    if (isOpen) {
      if (teacher) {
        form.reset({
          ...teacher,
          experience: String(teacher.experience),
          salary: String(teacher.salary),
          subjects: teacher.subjects.join(', '),
          assignedClasses: teacher.assignedClasses.join(', '),
          dateOfJoining: teacher.dateOfJoining ? new Date(teacher.dateOfJoining).toISOString().split('T')[0] : ''
        });
      } else {
        form.reset({
            firstName: '',
            lastName: '',
            email: '',
            contactNumber: '',
            address: '',
            dateOfJoining: '',
            qualifications: '',
            subjects: '',
            experience: '',
            salary: '',
            assignedClasses: '',
        });
      }
    }
  }, [teacher, form, isOpen]);

  const handleSubmit = (data: AddTeacherFormValues) => {
    onSubmit(data);
    onOpenChange(false);
  };
  
  const title = teacher ? 'Edit Teacher Details' : 'Add New Teacher';
  const description = teacher ? `Editing details for ${teacher.name}` : 'Fill in the details to add a new teacher.';
  const submitButtonText = teacher ? 'Save Changes' : 'Add Teacher';

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField control={form.control} name="firstName" render={({ field }) => ( <FormItem><FormLabel>First Name</FormLabel><FormControl><Input placeholder="John" {...field} /></FormControl><FormMessage /></FormItem> )} />
                <FormField control={form.control} name="lastName" render={({ field }) => ( <FormItem><FormLabel>Last Name</FormLabel><FormControl><Input placeholder="Smith" {...field} /></FormControl><FormMessage /></FormItem> )} />
                <FormField control={form.control} name="email" render={({ field }) => ( <FormItem><FormLabel>Email</FormLabel><FormControl><Input type="email" placeholder="john.s@example.com" {...field} /></FormControl><FormMessage /></FormItem> )} />
                <FormField control={form.control} name="contactNumber" render={({ field }) => ( <FormItem><FormLabel>Contact Number</FormLabel><FormControl><Input type="tel" {...field} /></FormControl><FormMessage /></FormItem> )} />
                <FormField control={form.control} name="dateOfJoining" render={({ field }) => ( <FormItem><FormLabel>Date of Joining</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem> )} />
                <FormField control={form.control} name="qualifications" render={({ field }) => ( <FormItem><FormLabel>Qualifications</FormLabel><FormControl><Input placeholder="M.Sc. Physics, B.Ed." {...field} /></FormControl><FormMessage /></FormItem> )} />
                <FormField control={form.control} name="subjects" render={({ field }) => ( <FormItem><FormLabel>Subjects (comma-separated)</FormLabel><FormControl><Input placeholder="Math, Physics" {...field} /></FormControl><FormMessage /></FormItem> )} />
                <FormField control={form.control} name="experience" render={({ field }) => ( <FormItem><FormLabel>Experience (years)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem> )} />
                <FormField control={form.control} name="salary" render={({ field }) => ( <FormItem><FormLabel>Salary (per month)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem> )} />
                <FormField control={form.control} name="address" render={({ field }) => ( <FormItem className="md:col-span-2"><FormLabel>Address</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />
                <FormField control={form.control} name="assignedClasses" render={({ field }) => ( <FormItem><FormLabel>Assigned Classes (e.g., 10-A, 9-B)</FormLabel><FormControl><Input placeholder="Class 10-A, Class 9-B" {...field} /></FormControl><FormMessage /></FormItem> )} />
            </div>

            <DialogFooter>
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                <Button type="submit">{submitButtonText}</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
