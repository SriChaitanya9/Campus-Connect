
'use client';

import { useEffect, useState, useRef } from 'react';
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
import { Send, FileUp, Paperclip, XCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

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
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<NoticeFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: initialValues || {
      noticeDescription: '',
      attachment: null,
    },
  });
  
  const attachmentValue = form.watch('attachment');

  useEffect(() => {
    const defaultAttachment = initialValues?.attachment;
    if (typeof defaultAttachment === 'string') {
        setFileName(defaultAttachment);
    } else {
        setFileName(null);
    }
    form.reset(initialValues || { noticeDescription: '', attachment: null });
  }, [initialValues, form]);

  useEffect(() => {
    if (attachmentValue instanceof File) {
        setFileName(attachmentValue.name);
    } else if (typeof attachmentValue === 'string') {
        setFileName(attachmentValue);
    } else if (attachmentValue === null) {
        setFileName(null);
    }
  }, [attachmentValue]);
  

  function handleSubmit(values: NoticeFormValues) {
    onSubmit(values);
    if (!initialValues) { // Only reset if it's a new form, not an edit form
      form.reset();
      setFileName(null);
      if(fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }

  const handleRemoveAttachment = () => {
    form.setValue('attachment', null);
    setFileName(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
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
        
        <div className="flex flex-wrap items-center gap-4">
            <Button type="submit">
              <Send className="mr-2 h-4 w-4" />
              {onCancel ? 'Save Changes' : 'Send Notice'}
            </Button>
             
             <FormField
                control={form.control}
                name="attachment"
                render={({ field: { onChange, value, ...rest } }) => (
                <>
                    <FormItem className="flex items-center gap-2">
                        <FormControl>
                            <Button asChild variant="outline" type="button" className="cursor-pointer">
                                <label htmlFor="file-upload">
                                    <FileUp className="mr-2 h-4 w-4" />
                                    Attach File
                                    <Input 
                                        id="file-upload" 
                                        type="file" 
                                        className="sr-only"
                                        onChange={(e) => {
                                            const file = e.target.files ? e.target.files[0] : null;
                                            onChange(file);
                                            setFileName(file ? file.name : null);
                                        }}
                                        ref={fileInputRef}
                                        {...rest}
                                    />
                                </label>
                            </Button>
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                </>
                )}
            />

            {fileName && (
                <div className="flex items-center gap-2">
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
                </div>
            )}
            
            {onCancel && <Button variant="outline" type="button" onClick={onCancel} className="ml-auto">Cancel</Button>}
        </div>
      </form>
    </Form>
  );
}
