'use client';
import { useState, useEffect } from 'react';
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
  SelectGroup,
  SelectLabel,
} from '@/components/ui/select';
import { getMockData } from '@/lib/mock-data';
import { useToast } from '@/hooks/use-toast';
import { Copy } from 'lucide-react';
import type { SchoolClass } from '@/lib/types';

export default function AttendancePage() {
  const [selectedClassAndSection, setSelectedClassAndSection] = useState('');
  const [generatedLink, setGeneratedLink] = useState('');
  const { toast } = useToast();
  const [mockClasses, setMockClasses] = useState<SchoolClass[]>([]);

  useEffect(() => {
    const data = getMockData();
    setMockClasses(data.classes);
  }, []);

  const handleGenerateLink = () => {
    if (!selectedClassAndSection) {
      toast({
        title: 'Error',
        description: 'Please select a class and section first.',
        variant: 'destructive',
      });
      return;
    }
    const classId = selectedClassAndSection.split('-')[0].split(' ')[1];
    const link = `${window.location.origin}/attendance/${classId}`;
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
            <Select onValueChange={setSelectedClassAndSection} value={selectedClassAndSection}>
              <SelectTrigger className="w-[280px]">
                <SelectValue placeholder="Select a class & section" />
              </SelectTrigger>
              <SelectContent>
                {mockClasses.map((c) => (
                  <SelectGroup key={c.name}>
                    <SelectLabel>{c.name}</SelectLabel>
                    {c.sections.map(s => (
                      <SelectItem key={`${c.name}-${s.name}`} value={`${c.name}-${s.name}`}>
                        Section {s.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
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
