'use client';
import { useState } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { mockClasses } from '@/lib/mock-data';
import { useToast } from '@/hooks/use-toast';
import { Copy } from 'lucide-react';

export default function AttendancePage() {
  const [selectedClass, setSelectedClass] = useState('');
  const [generatedLink, setGeneratedLink] = useState('');
  const { toast } = useToast();

  const handleGenerateLink = () => {
    if (!selectedClass) {
      toast({
        title: 'Error',
        description: 'Please select a class first.',
        variant: 'destructive',
      });
      return;
    }
    const link = `${window.location.origin}/attendance/${selectedClass}`;
    setGeneratedLink(link);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(generatedLink);
    toast({
      title: 'Copied!',
      description: 'Attendance link copied to clipboard.',
    });
  };

  return (
    <div className="space-y-6">
      <h1 className="font-headline text-3xl font-bold">Mark Attendance</h1>
      <Card>
        <CardHeader>
          <CardTitle>Generate Attendance Link</CardTitle>
          <CardDescription>
            Select a class to generate a unique link. Share this link on WhatsApp for attendance marking.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-4">
            <Select onValueChange={setSelectedClass} value={selectedClass}>
              <SelectTrigger className="w-[280px]">
                <SelectValue placeholder="Select a class" />
              </SelectTrigger>
              <SelectContent>
                {mockClasses.map((c) => (
                  <SelectItem key={c} value={c}>
                    Class {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={handleGenerateLink}>Generate Link</Button>
          </div>
          {generatedLink && (
            <Card className="bg-muted/50">
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground mb-2">
                  Share this link with your class group:
                </p>
                <div className="flex items-center space-x-2">
                  <pre className="flex-1 overflow-x-auto rounded-md bg-background p-2 font-code text-sm">
                    {generatedLink}
                  </pre>
                  <Button variant="outline" size="icon" onClick={handleCopyLink}>
                    <Copy className="h-4 w-4" />
                    <span className="sr-only">Copy link</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
