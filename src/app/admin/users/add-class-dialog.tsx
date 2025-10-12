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

const addClassSchema = z.object({
  name: z.string().min(1, 'Class name is required. e.g., "Class 7"'),
  sections: z.string().min(1, 'At least one section is required. e.g., "A, B, C"'),
});

export type AddClassFormValues = z.infer<typeof addClassSchema>;

interface AddClassDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSubmit: (data: AddClassFormValues) => void;
}

export function AddClassDialog({
  isOpen,
  onOpenChange,
  onSubmit,
}: AddClassDialogProps) {
  const form = useForm<AddClassFormValues>({
    resolver: zodResolver(addClassSchema),
    defaultValues: {
      name: '',
      sections: '',
    },
  });

  useEffect(() => {
    if (isOpen) {
      form.reset({
        name: '',
        sections: '',
      });
    }
  }, [form, isOpen]);

  const handleSubmit = (data: AddClassFormValues) => {
    onSubmit(data);
    onOpenChange(false);
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Class</DialogTitle>
          <DialogDescription>Define a new class and its sections.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <div className="grid gap-4">
              <FormField control={form.control} name="name" render={({ field }) => ( <FormItem><FormLabel>Class Name</FormLabel><FormControl><Input placeholder="e.g., Class 11" {...field} /></FormControl><FormMessage /></FormItem> )} />
              <FormField control={form.control} name="sections" render={({ field }) => ( <FormItem><FormLabel>Sections (comma-separated)</FormLabel><FormControl><Input placeholder="A, B, C" {...field} /></FormControl><FormMessage /></FormItem> )} />
            </div>

            <DialogFooter>
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                <Button type="submit">Add Class</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
