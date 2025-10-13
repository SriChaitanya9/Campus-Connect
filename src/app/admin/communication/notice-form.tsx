'use client';

import { useState } from 'react';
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
import { useToast } from '@/hooks/use-toast';
import { Copy, Send, Sparkles } from 'lucide-react';
import { generateWhatsAppNotice } from '@/ai/flows/generate-whatsapp-notice';

const formSchema = z.object({
  noticeDescription: z
    .string()
    .min(20, { message: 'Notice must be at least 20 characters.' })
    .max(500, { message: 'Notice must not exceed 500 characters.' }),
  whatsappMessage: z.string().optional(),
});

export function NoticeForm() {
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      noticeDescription: '',
      whatsappMessage: '',
    },
  });

  async function handleGenerateMessage() {
    const noticeDescription = form.getValues('noticeDescription');
    if (!noticeDescription || noticeDescription.length < 20) {
      form.trigger('noticeDescription');
      return;
    }

    setIsGenerating(true);
    try {
      const result = await generateWhatsAppNotice({ noticeDescription });
      form.setValue('whatsappMessage', result.whatsappMessage);
    } catch (error) {
      console.error('Failed to generate message:', error);
      toast({
        variant: 'destructive',
        title: 'Generation Failed',
        description: 'Could not generate the WhatsApp message. Please try again.',
      });
    } finally {
      setIsGenerating(false);
    }
  }

  function handleSubmit(values: z.infer<typeof formSchema>) {
    console.log(values);
    toast({
      title: 'Notice Sent!',
      description: 'Your notice has been broadcast to the relevant users.',
    });
    form.reset();
  }

  const handleCopy = () => {
    const message = form.getValues('whatsappMessage');
    if (message) {
      navigator.clipboard.writeText(message);
      toast({
        title: 'Copied!',
        description: 'WhatsApp message copied to clipboard.',
      });
    }
  };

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

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <FormLabel htmlFor="whatsapp-message">
              Optional: AI-Generated WhatsApp Message
            </FormLabel>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleGenerateMessage}
              disabled={isGenerating}
            >
              <Sparkles className="mr-2 h-4 w-4" />
              {isGenerating ? 'Generating...' : 'Generate'}
            </Button>
          </div>
          <FormField
            control={form.control}
            name="whatsappMessage"
            render={({ field }) => (
              <FormItem>
                <div className="relative">
                  <FormControl>
                    <Textarea
                      id="whatsapp-message"
                      placeholder="Click 'Generate' to create a concise message for WhatsApp..."
                      className="min-h-[100px] pr-12 font-code"
                      {...field}
                    />
                  </FormControl>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-2 top-2"
                    onClick={handleCopy}
                    disabled={!field.value}
                  >
                    <Copy className="h-4 w-4" />
                    <span className="sr-only">Copy message</span>
                  </Button>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <Button type="submit">
          <Send className="mr-2 h-4 w-4" />
          Send Notice
        </Button>
      </form>
    </Form>
  );
}
