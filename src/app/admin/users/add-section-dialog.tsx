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

const addSectionSchema = z.object({
  sections: z.string().min(1, 'At least one section is required. e.g., "D, E"'),
});

export type AddSectionFormValues = z.infer<typeof addSectionSchema>;

interface AddSectionDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSubmit: (data: AddSectionFormValues) => void;
  className: string | null;
}

export function AddSectionDialog({
  isOpen,
  onOpenChange,
  onSubmit,
  className,
}: AddSectionDialogProps) {
  const form = useForm<AddSectionFormValues>({
    resolver: zodResolver(addSectionSchema),
    defaultValues: {
      sections: '',
    },
  });

  useEffect(() => {
    if (isOpen) {
      form.reset({
        sections: '',
      });
    }
  }, [form, isOpen]);

  const handleSubmit = (data: AddSectionFormValues) => {
    onSubmit(data);
    onOpenChange(false);
  };
  
  if (!className) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Sections to {className}</DialogTitle>
          <DialogDescription>Define new sections for this class.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <div className="grid gap-4">
              <FormField control={form.control} name="sections" render={({ field }) => ( <FormItem><FormLabel>New Sections (comma-separated)</FormLabel><FormControl><Input placeholder="D, E" {...field} /></FormControl><FormMessage /></FormItem> )} />
            </div>

            <DialogFooter>
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                <Button type="submit">Add Sections</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
