
'use client';

import { useEffect, useRef, useState } from 'react';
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
  FormDescription,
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
import { Send, Megaphone, Users, User, GraduationCap, FileUp, Paperclip, XCircle } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

const formSchema = z.object({
  noticeDescription: z
    .string()
    .min(10, { message: 'Notice must be at least 10 characters.' })
    .max(300, { message: 'Notice must not exceed 300 characters.' }),
  recipients: z.object({
    all: z.boolean(),
    students: z.boolean(),
    teachers: z.boolean(),
    staff: z.boolean(),
  }).refine(data => Object.values(data).some(v => v), {
    message: 'At least one recipient group must be selected.',
    path: ['recipients'],
  }),
  attachment: z.any().optional(),
});

export type SendNoticeFormValues = z.infer<typeof formSchema>;

interface SendNoticeDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSubmit: (values: SendNoticeFormValues) => void;
}

const recipientOptions = [
    { id: 'all', label: 'All Users', icon: <Users /> },
    { id: 'students', label: 'Students', icon: <GraduationCap /> },
    { id: 'teachers', label: 'Teachers', icon: <User /> },
    { id: 'staff', label: 'Staff', icon: <User /> },
] as const;

export function SendNoticeDialog({ isOpen, onOpenChange, onSubmit }: SendNoticeDialogProps) {
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const form = useForm<SendNoticeFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      noticeDescription: '',
      recipients: {
        all: false,
        students: false,
        teachers: false,
        staff: false,
      },
      attachment: null,
    },
  });

  const recipientsWatch = form.watch('recipients');
  const attachmentValue = form.watch('attachment');

  useEffect(() => {
    if (!isOpen) {
      form.reset();
      setFileName(null);
    }
  }, [isOpen, form]);

  useEffect(() => {
    const { all, students, teachers, staff } = recipientsWatch;
    if (all) {
      form.setValue('recipients.students', true);
      form.setValue('recipients.teachers', true);
      form.setValue('recipients.staff', true);
    }
  }, [recipientsWatch.all, form]);
  
  useEffect(() => {
    const { students, teachers, staff } = recipientsWatch;
    if (!students || !teachers || !staff) {
        if (form.getValues('recipients.all')) {
            form.setValue('recipients.all', false);
        }
    } else if (students && teachers && staff) {
        if (!form.getValues('recipients.all')) {
            form.setValue('recipients.all', true);
        }
    }
  }, [recipientsWatch.students, recipientsWatch.teachers, recipientsWatch.staff, form]);

  useEffect(() => {
    if (attachmentValue instanceof File) {
        setFileName(attachmentValue.name);
    } else if (typeof attachmentValue === 'string') {
        setFileName(attachmentValue);
    } else if (attachmentValue === null) {
        setFileName(null);
    }
  }, [attachmentValue]);

  function handleSubmit(values: SendNoticeFormValues) {
    onSubmit(values);
    onOpenChange(false);
  }

  const handleRemoveAttachment = () => {
    form.setValue('attachment', null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Megaphone className="h-6 w-6 text-primary" />
            Send Notice
          </DialogTitle>
          <DialogDescription>
            Compose a notice and select the recipients.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="noticeDescription"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notice Message</FormLabel>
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

            <FormField
                control={form.control}
                name="recipients"
                render={() => (
                    <FormItem>
                        <div className="mb-4">
                            <FormLabel className="text-base">Recipients</FormLabel>
                            <FormDescription>
                                Select which user groups will receive this notice.
                            </FormDescription>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            {recipientOptions.map((item) => (
                                <FormField
                                    key={item.id}
                                    control={form.control}
                                    name={`recipients.${item.id}`}
                                    render={({ field }) => (
                                        <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                                            <FormControl>
                                                <Checkbox
                                                    checked={field.value}
                                                    onCheckedChange={field.onChange}
                                                />
                                            </FormControl>
                                            <div className="space-y-1 leading-none">
                                                <FormLabel className="flex items-center gap-2">
                                                    {item.icon} {item.label}
                                                </FormLabel>
                                            </div>
                                        </FormItem>
                                    )}
                                />
                            ))}
                        </div>
                         <FormMessage />
                    </FormItem>
                )}
             />

              <div className="space-y-2">
                <FormLabel>Attachment (Optional)</FormLabel>
                <div className="flex flex-wrap items-center gap-4">
                  <FormField
                      control={form.control}
                      name="attachment"
                      render={({ field: { onChange, value, ...rest } }) => (
                          <FormItem>
                              <FormControl>
                                  <Button asChild variant="outline" type="button" className="cursor-pointer">
                                      <label htmlFor="file-upload-dialog">
                                          <FileUp className="mr-2 h-4 w-4" />
                                          Attach File
                                          <Input 
                                              id="file-upload-dialog" 
                                              type="file" 
                                              className="sr-only"
                                              onChange={(e) => {
                                                  const file = e.target.files ? e.target.files[0] : null;
                                                  onChange(file);
                                              }}
                                              ref={fileInputRef}
                                              {...rest}
                                          />
                                      </label>
                                  </Button>
                              </FormControl>
                              <FormMessage />
                          </FormItem>
                      )}
                  />

                  {fileName && (
                      <Badge variant="secondary" className="flex items-center gap-2">
                          <Paperclip className="h-3 w-3" />
                          <span className="truncate max-w-[200px]">{fileName}</span>
                          <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-5 w-5 text-muted-foreground hover:bg-transparent hover:text-foreground"
                              onClick={handleRemoveAttachment}
                          >
                              <XCircle className="h-4 w-4" />
                              <span className="sr-only">Remove attachment</span>
                          </Button>
                      </Badge>
                  )}
                </div>
            </div>


            <DialogFooter className="gap-2 sm:gap-0 pt-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit">
                <Send className="mr-2 h-4 w-4" />
                Send Notice
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
