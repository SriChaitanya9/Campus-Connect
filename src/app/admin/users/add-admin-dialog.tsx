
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
import type { Admin } from '@/lib/types';

const addAdminSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Please enter a valid email address'),
});

export type AddAdminFormValues = z.infer<typeof addAdminSchema>;

interface AddAdminDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSubmit: (data: AddAdminFormValues) => void;
  admin?: Admin | null;
}

export function AddAdminDialog({
  isOpen,
  onOpenChange,
  onSubmit,
  admin,
}: AddAdminDialogProps) {
  const form = useForm<AddAdminFormValues>({
    resolver: zodResolver(addAdminSchema),
    defaultValues: {
      name: '',
      email: '',
    },
  });

  useEffect(() => {
    if (isOpen) {
      if (admin) {
        form.reset(admin);
      } else {
        form.reset({
          name: '',
          email: '',
        });
      }
    }
  }, [admin, form, isOpen]);

  const handleSubmit = (data: AddAdminFormValues) => {
    onSubmit(data);
    onOpenChange(false);
  };
  
  const title = admin ? 'Edit Administrator' : 'Add New Administrator';
  const description = admin ? `Editing details for ${admin.name}` : 'Fill in the details to add a new admin user.';
  const submitButtonText = admin ? 'Save Changes' : 'Add Admin';

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <div className="grid gap-4">
              <FormField control={form.control} name="name" render={({ field }) => ( <FormItem><FormLabel>Full Name</FormLabel><FormControl><Input placeholder="Jane Doe" {...field} /></FormControl><FormMessage /></FormItem> )} />
              <FormField control={form.control} name="email" render={({ field }) => ( <FormItem><FormLabel>Email</FormLabel><FormControl><Input type="email" placeholder="jane.d@example.com" {...field} /></FormControl><FormMessage /></FormItem> )} />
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
