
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Send, AlertTriangle } from 'lucide-react';

const formSchema = z.object({
  noticeDescription: z
    .string()
    .min(10, { message: 'Emergency alert must be at least 10 characters.' })
    .max(300, { message: 'Alert must not exceed 300 characters.' }),
});

type BroadcastFormValues = z.infer<typeof formSchema>;

interface EmergencyBroadcastDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSubmit: (values: BroadcastFormValues) => void;
}

export function EmergencyBroadcastDialog({ isOpen, onOpenChange, onSubmit }: EmergencyBroadcastDialogProps) {
  const form = useForm<BroadcastFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      noticeDescription: '',
    },
  });

  useEffect(() => {
    if (!isOpen) {
      form.reset();
    }
  }, [isOpen, form]);

  function handleSubmit(values: BroadcastFormValues) {
    onSubmit(values);
    onOpenChange(false);
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-6 w-6 text-destructive" />
            Emergency Broadcast
          </DialogTitle>
          <DialogDescription>
            This notice will be sent immediately to all students, teachers, and staff. Use with caution.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="noticeDescription"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Alert Message</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g., The school will be closed tomorrow due to severe weather conditions."
                      className="min-h-[100px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit" variant="destructive">
                <Send className="mr-2 h-4 w-4" />
                Send Alert Now
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
