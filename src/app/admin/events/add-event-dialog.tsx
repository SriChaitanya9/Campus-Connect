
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
import type { SchoolEvent, EventType } from '@/lib/types';
import { format } from 'date-fns';

const addEventSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters long'),
  date: z.string().min(1, 'Please select a date'),
  type: z.enum(['Holiday', 'Exam', 'Activity', 'Other']),
});

export type AddEventFormValues = z.infer<typeof addEventSchema>;

interface AddEventDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSubmit: (data: AddEventFormValues) => void;
  event?: SchoolEvent | null;
  selectedDate?: Date;
}

const eventTypes: EventType[] = ['Holiday', 'Exam', 'Activity', 'Other'];

export function AddEventDialog({
  isOpen,
  onOpenChange,
  onSubmit,
  event,
  selectedDate,
}: AddEventDialogProps) {
  const form = useForm<AddEventFormValues>({
    resolver: zodResolver(addEventSchema),
    defaultValues: {
      title: '',
      date: '',
      type: 'Activity',
    },
  });

  useEffect(() => {
    if (isOpen) {
      if (event) {
        form.reset({
            ...event,
            date: event.date ? new Date(event.date).toISOString().split('T')[0] : ''
        });
      } else if (selectedDate) {
        form.reset({
          title: '',
          date: format(selectedDate, 'yyyy-MM-dd'),
          type: 'Activity',
        });
      } else {
         form.reset({
            title: '',
            date: '',
            type: 'Activity',
        });
      }
    }
  }, [event, selectedDate, form, isOpen]);

  const handleSubmit = (data: AddEventFormValues) => {
    onSubmit(data);
    onOpenChange(false);
  };
  
  const title = event ? 'Edit Event' : 'Add New Event';
  const description = event ? `Editing details for "${event.title}"` : 'Fill in the details to add a new event to the calendar.';
  const submitButtonText = event ? 'Save Changes' : 'Add Event';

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
              <FormField control={form.control} name="title" render={({ field }) => ( <FormItem><FormLabel>Event Title</FormLabel><FormControl><Input placeholder="e.g., Annual Science Fair" {...field} /></FormControl><FormMessage /></FormItem> )} />
              <FormField control={form.control} name="date" render={({ field }) => ( <FormItem><FormLabel>Date</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem> )} />
              <FormField control={form.control} name="type" render={({ field }) => ( <FormItem><FormLabel>Event Type</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger></FormControl><SelectContent>{eventTypes.map(type => (<SelectItem key={type} value={type}>{type}</SelectItem>))}</SelectContent></Select><FormMessage /></FormItem> )} />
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
