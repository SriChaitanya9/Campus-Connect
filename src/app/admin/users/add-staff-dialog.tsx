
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Staff, Role } from '@/lib/types';

const addStaffSchema = z.object({
  firstName: z.string().min(2, 'First name is required'),
  lastName: z.string().min(2, 'Last name is required'),
  role: z.string().min(2, 'Role is required'),
  contactNumber: z.string().regex(/^\d{10}$/, 'Enter a valid 10-digit phone number'),
  address: z.string().min(10, 'Address is required'),
  dateOfJoining: z.string().min(1, 'Date of joining is required'),
  salary: z.string().min(1, 'Salary is required'),
});

export type AddStaffFormValues = z.infer<typeof addStaffSchema>;

interface AddStaffDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSubmit: (data: AddStaffFormValues) => void;
  staff?: Staff | null;
  roles: Role[];
}

export function AddStaffDialog({
  isOpen,
  onOpenChange,
  onSubmit,
  staff,
  roles,
}: AddStaffDialogProps) {
  const form = useForm<AddStaffFormValues>({
    resolver: zodResolver(addStaffSchema),
    defaultValues: {
        firstName: '',
        lastName: '',
        role: '',
        contactNumber: '',
        address: '',
        dateOfJoining: '',
        salary: '',
    },
  });

  useEffect(() => {
    if (isOpen) {
      if (staff) {
        form.reset({
          ...staff,
          salary: String(staff.salary),
          dateOfJoining: staff.dateOfJoining ? new Date(staff.dateOfJoining).toISOString().split('T')[0] : ''
        });
      } else {
        form.reset({
            firstName: '',
            lastName: '',
            role: '',
            contactNumber: '',
            address: '',
            dateOfJoining: '',
            salary: '',
        });
      }
    }
  }, [staff, form, isOpen]);

  const handleSubmit = (data: AddStaffFormValues) => {
    onSubmit(data);
    onOpenChange(false);
  };
  
  const title = staff ? 'Edit Staff Details' : 'Add New Staff Member';
  const description = staff ? `Editing details for ${staff.name}` : 'Fill in the details to add a new staff member.';
  const submitButtonText = staff ? 'Save Changes' : 'Add Staff Member';

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField control={form.control} name="firstName" render={({ field }) => ( <FormItem><FormLabel>First Name</FormLabel><FormControl><Input placeholder="Ram" {...field} /></FormControl><FormMessage /></FormItem> )} />
                <FormField control={form.control} name="lastName" render={({ field }) => ( <FormItem><FormLabel>Last Name</FormLabel><FormControl><Input placeholder="Singh" {...field} /></FormControl><FormMessage /></FormItem> )} />
                
                <FormField
                  control={form.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Role</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a role" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {roles.map((role) => (
                            <SelectItem key={role.name} value={role.name}>
                              {role.name}
                            </SelectItem>
                          ))}
                           <SelectItem value="Bus Driver">Bus Driver</SelectItem>
                           <SelectItem value="Cleaner">Cleaner</SelectItem>
                           <SelectItem value="Watchman">Watchman</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField control={form.control} name="contactNumber" render={({ field }) => ( <FormItem><FormLabel>Contact Number</FormLabel><FormControl><Input type="tel" {...field} /></FormControl><FormMessage /></FormItem> )} />
                <FormField control={form.control} name="dateOfJoining" render={({ field }) => ( <FormItem><FormLabel>Date of Joining</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem> )} />
                <FormField control={form.control} name="salary" render={({ field }) => ( <FormItem><FormLabel>Salary (per month)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem> )} />
                <FormField control={form.control} name="address" render={({ field }) => ( <FormItem className="md:col-span-2"><FormLabel>Address</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />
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
