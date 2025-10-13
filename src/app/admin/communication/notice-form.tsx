'use client';

import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Send, FileUp } from 'lucide-react';
import { Input } from '@/components/ui/input';

const formSchema = z.object({
  noticeDescription: z
    .string()
    .min(20, { message: 'Notice must be at least 20 characters.' })
    .max(500, { message: 'Notice must not exceed 500 characters.' }),
  attachment: z.any().optional(),
});

export type NoticeFormValues = z.infer<typeof formSchema>;

interface NoticeFormProps {
  onSubmit: (values: NoticeFormValues) => void;
  initialValues?: NoticeFormValues;
  onCancel?: () => void;
}

export function NoticeForm({ onSubmit, initialValues, onCancel }: NoticeFormProps) {
  const form = useForm<NoticeFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: initialValues || {
      noticeDescription: '',
      attachment: null,
    },
  });

  useEffect(() => {
    form.reset(initialValues || { noticeDescription: '', attachment: null });
  }, [initialValues, form]);

  function handleSubmit(values: NoticeFormValues) {
    onSubmit(values);
    if (!initialValues) { // Only reset if it's a new form, not an edit form
      form.reset();
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="noticeDescription"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notice Description</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="e.g., The annual sports day is scheduled for next Friday. All students from grades 9 and 10 are requested to assemble in the main ground at 9 AM."
                  className="min-h-[120px]"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="attachment"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Attach File (Optional)</FormLabel>
              <FormControl>
                <Input 
                  type="file" 
                  className="file:text-foreground"
                  onChange={(e) => field.onChange(e.target.files ? e.target.files[0] : null)}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex gap-2">
            <Button type="submit">
              <Send className="mr-2 h-4 w-4" />
              {onCancel ? 'Save Changes' : 'Send Notice'}
            </Button>
            {onCancel && <Button variant="outline" type="button" onClick={onCancel}>Cancel</Button>}
        </div>
      </form>
    </Form>
  );
}
