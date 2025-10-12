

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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Student } from '@/lib/types';

const personalDetailsSchema = z.object({
  firstName: z.string().min(2, 'First name is required'),
  middleName: z.string().optional(),
  lastName: z.string().min(2, 'Last name is required'),
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
  gender: z.enum(['Male', 'Female', 'Other']),
  bloodGroup: z.string().optional(),
});

const parentDetailsSchema = z.object({
  fatherName: z.string().min(2, "Father's name is required"),
  fatherOccupation: z.string().min(2, "Father's occupation is required"),
  motherName: z.string().min(2, "Mother's name is required"),
  motherOccupation: z.string().min(2, "Mother's occupation is required"),
  parentContact: z.string().regex(/^\d{10}$/, 'Enter a valid 10-digit phone number'),
  address: z.string().min(10, 'Address is required'),
});

const officialDetailsSchema = z.object({
  email: z.string().email('Please enter a valid email address.').or(z.literal('')).optional(),
  rollNumber: z.string().min(1, 'Roll number is required'),
  caste: z.string().optional(),
  subCaste: z.string().optional(),
});

const addStudentSchema = personalDetailsSchema.merge(parentDetailsSchema).merge(officialDetailsSchema);

export type AddStudentFormValues = z.infer<typeof addStudentSchema>;

interface AddStudentDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSubmit: (data: AddStudentFormValues) => void;
  classSection: { className: string; section: string } | null;
  student?: Student | null;
}

const steps = [
  { id: 1, name: 'Personal Details', fields: ['firstName', 'lastName', 'dateOfBirth', 'gender', 'bloodGroup', 'middleName'] as const },
  { id: 2, name: 'Parent & Contact Details', fields: ['fatherName', 'fatherOccupation', 'motherName', 'motherOccupation', 'parentContact', 'address'] as const },
  { id: 3, name: 'Official Details', fields: ['email', 'rollNumber', 'caste', 'subCaste'] as const },
];

export function AddStudentDialog({
  isOpen,
  onOpenChange,
  onSubmit,
  classSection,
  student
}: AddStudentDialogProps) {
  const [currentStep, setCurrentStep] = useState(0);

  const form = useForm<AddStudentFormValues>({
    resolver: zodResolver(addStudentSchema),
    defaultValues: {
        firstName: '',
        middleName: '',
        lastName: '',
        dateOfBirth: '',
        gender: 'Male',
        bloodGroup: '',
        fatherName: '',
        fatherOccupation: '',
        motherName: '',
        motherOccupation: '',
        parentContact: '',
        address: '',
        email: '',
        rollNumber: '',
        caste: '',
        subCaste: '',
      },
  });
  
  useEffect(() => {
    if (isOpen) {
      if (student) {
        form.reset({
          ...student,
          dateOfBirth: student.dateOfBirth ? new Date(student.dateOfBirth).toISOString().split('T')[0] : ''
        });
      } else {
        form.reset({
          firstName: '',
          middleName: '',
          lastName: '',
          dateOfBirth: '',
          gender: 'Male',
          bloodGroup: '',
          fatherName: '',
          fatherOccupation: '',
          motherName: '',
          motherOccupation: '',
          parentContact: '',
          address: '',
          email: '',
          rollNumber: '',
          caste: '',
          subCaste: '',
        });
      }
      setCurrentStep(0);
    }
  }, [student, form, isOpen]);


  const handleSubmit = (data: AddStudentFormValues) => {
    onSubmit(data);
    onOpenChange(false);
  };

  const handleNext = async () => {
    const fields = steps[currentStep].fields;
    const output = await form.trigger(fields, { shouldFocus: true });

    if (!output) return;

    if (currentStep < steps.length - 1) {
      setCurrentStep((step) => step + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep((step) => step - 1);
    }
  };

  const title = student ? 'Edit Student Details' : 'Add New Student';
  const description = student ? `Editing details for ${student.name}` : 
    (classSection ? `Adding student to ${classSection.className}, Section ${classSection.section}` : '');
  const submitButtonText = student ? 'Save Changes' : 'Add Student';

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <Progress value={((currentStep + 1) / steps.length) * 100} className="w-full" />

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            {/* Personal Details */}
            <div className={currentStep === 0 ? 'block' : 'hidden'}>
              <h3 className="text-lg font-medium mb-4">Personal Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField control={form.control} name="firstName" render={({ field }) => ( <FormItem><FormLabel>First Name</FormLabel><FormControl><Input placeholder="John" {...field} /></FormControl><FormMessage /></FormItem> )} />
                <FormField control={form.control} name="middleName" render={({ field }) => ( <FormItem><FormLabel>Middle Name</FormLabel><FormControl><Input placeholder="(Optional)" {...field} /></FormControl><FormMessage /></FormItem> )} />
                <FormField control={form.control} name="lastName" render={({ field }) => ( <FormItem><FormLabel>Last Name</FormLabel><FormControl><Input placeholder="Doe" {...field} /></FormControl><FormMessage /></FormItem> )} />
                <FormField control={form.control} name="dateOfBirth" render={({ field }) => ( <FormItem><FormLabel>Date of Birth</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem> )} />
                <FormField control={form.control} name="gender" render={({ field }) => ( <FormItem><FormLabel>Gender</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger></FormControl><SelectContent><SelectItem value="Male">Male</SelectItem><SelectItem value="Female">Female</SelectItem><SelectItem value="Other">Other</SelectItem></SelectContent></Select><FormMessage /></FormItem> )} />
                <FormField control={form.control} name="bloodGroup" render={({ field }) => ( <FormItem><FormLabel>Blood Group</FormLabel><FormControl><Input placeholder="e.g., O+" {...field} /></FormControl><FormMessage /></FormItem> )} />
              </div>
            </div>

            {/* Parent Details */}
            <div className={currentStep === 1 ? 'block' : 'hidden'}>
              <h3 className="text-lg font-medium mb-4">Parent & Contact Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField control={form.control} name="fatherName" render={({ field }) => ( <FormItem><FormLabel>Father's Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />
                <FormField control={form.control} name="fatherOccupation" render={({ field }) => ( <FormItem><FormLabel>Father's Occupation</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />
                <FormField control={form.control} name="motherName" render={({ field }) => ( <FormItem><FormLabel>Mother's Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />
                <FormField control={form.control} name="motherOccupation" render={({ field }) => ( <FormItem><FormLabel>Mother's Occupation</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />
                <FormField control={form.control} name="parentContact" render={({ field }) => ( <FormItem><FormLabel>Parent Contact</FormLabel><FormControl><Input type="tel" {...field} /></FormControl><FormMessage /></FormItem> )} />
                <FormField control={form.control} name="address" render={({ field }) => ( <FormItem className="md:col-span-2"><FormLabel>Address</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />
              </div>
            </div>
            
            {/* Official Details */}
            <div className={currentStep === 2 ? 'block' : 'hidden'}>
              <h3 className="text-lg font-medium mb-4">Official Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <FormField control={form.control} name="email" render={({ field }) => ( <FormItem><FormLabel>Student Email</FormLabel><FormControl><Input type="email" placeholder="john.doe@example.com (Optional)" {...field} /></FormControl><FormMessage /></FormItem> )} />
                 <FormField control={form.control} name="rollNumber" render={({ field }) => ( <FormItem><FormLabel>Roll Number</FormLabel><FormControl><Input placeholder="e.g., 10A24" {...field} /></FormControl><FormMessage /></FormItem> )} />
                 <FormField control={form.control} name="caste" render={({ field }) => ( <FormItem><FormLabel>Caste</FormLabel><FormControl><Input placeholder="(Optional)" {...field} /></FormControl><FormMessage /></FormItem> )} />
                 <FormField control={form.control} name="subCaste" render={({ field }) => ( <FormItem><FormLabel>Sub-caste</FormLabel><FormControl><Input placeholder="(Optional)" {...field} /></FormControl><FormMessage /></FormItem> )} />
              </div>
            </div>

            <DialogFooter>
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                {currentStep > 0 && <Button type="button" variant="ghost" onClick={handlePrev}>Back</Button>}
                {currentStep < steps.length - 1 ? (
                    <Button type="button" onClick={handleNext}>Next</Button>
                ) : (
                    <Button type="submit">{submitButtonText}</Button>
                )}
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
