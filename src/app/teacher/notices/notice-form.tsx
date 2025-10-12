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
import { generateWhatsAppNotice } from '@/ai/flows/generate-whatsapp-notice';
import { Wand2, Copy, Loader2 } from 'lucide-react';

const formSchema = z.object({
  noticeDescription: z
    .string()
    .min(20, { message: 'Notice must be at least 20 characters.' })
    .max(500, { message: 'Notice must not exceed 500 characters.' }),
});

export function NoticeForm() {
  const { toast } = useToast();
  const [generatedMessage, setGeneratedMessage] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      noticeDescription: '',
    },
  });

  async function handleGenerate(values: z.infer<typeof formSchema>) {
    setIsGenerating(true);
    setGeneratedMessage('');
    try {
      const result = await generateWhatsAppNotice({
        noticeDescription: values.noticeDescription,
      });
      setGeneratedMessage(result.whatsappMessage);
    } catch (error) {
      console.error('Error generating message:', error);
      toast({
        title: 'Error',
        description: 'Failed to generate WhatsApp message. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsGenerating(false);
    }
  }

  const handleCopy = () => {
    if (generatedMessage) {
      navigator.clipboard.writeText(generatedMessage);
      toast({
        title: 'Copied!',
        description: 'WhatsApp message copied to clipboard.',
      });
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleGenerate)} className="space-y-6">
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
        <Button type="submit" disabled={isGenerating}>
          {isGenerating ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Wand2 className="mr-2 h-4 w-4" />
          )}
          Generate WhatsApp Message
        </Button>
      </form>

      {generatedMessage && (
        <div className="mt-6 space-y-2">
          <FormLabel>Generated WhatsApp Message</FormLabel>
          <div className="relative">
            <Textarea
              readOnly
              value={generatedMessage}
              className="min-h-[100px] pr-12 font-code"
            />
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-2 top-2"
              onClick={handleCopy}
            >
              <Copy className="h-4 w-4" />
              <span className="sr-only">Copy message</span>
            </Button>
          </div>
        </div>
      )}
    </Form>
  );
}
