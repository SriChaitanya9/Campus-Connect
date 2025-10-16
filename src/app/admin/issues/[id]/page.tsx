
'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { getMockData, saveMockData } from '@/lib/mock-data';
import type { ReportedIssue, IssueComment } from '@/lib/types';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Send, MessageSquare } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

// Mock current admin user
const CURRENT_ADMIN = {
    name: 'Principal Davis',
    avatar: 'https://picsum.photos/seed/a1/100/100',
};

export default function IssueDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const issueId = params.id as string;

  const [issue, setIssue] = useState<ReportedIssue | null>(null);
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    if (issueId) {
      const data = getMockData();
      const foundIssue = data.reportedIssues.find((i: ReportedIssue) => i.id === issueId);
      setIssue(foundIssue || null);
    }
  }, [issueId]);
  
  const handleStatusChange = (newStatus: ReportedIssue['status']) => {
    if (!issue) return;
    
    const updatedIssue = { ...issue, status: newStatus };
    setIssue(updatedIssue);

    const data = getMockData();
    const updatedIssues = data.reportedIssues.map((i: ReportedIssue) => i.id === issue.id ? updatedIssue : i);
    saveMockData({ reportedIssues: updatedIssues });

    toast({
        title: 'Status Updated',
        description: `Issue #${issueId.slice(-4)} has been marked as ${newStatus}.`,
    });
  };
  
  const handleAddComment = () => {
    if (!issue || !newComment.trim()) return;

    const comment: IssueComment = {
        id: `C${Date.now()}`,
        author: CURRENT_ADMIN.name,
        content: newComment.trim(),
        date: new Date().toISOString(),
    };
    
    const updatedIssue = { ...issue, comments: [...issue.comments, comment] };
    setIssue(updatedIssue);
    
    const data = getMockData();
    const updatedIssues = data.reportedIssues.map((i: ReportedIssue) => i.id === issue.id ? updatedIssue : i);
    saveMockData({ reportedIssues: updatedIssues });

    setNewComment('');
    toast({
        title: 'Reply Sent',
        description: 'Your message has been added to the conversation.',
    });
  };

  if (!issue) {
    return <div className="p-4 text-center">Loading issue details...</div>;
  }
  
  const statusColors: Record<ReportedIssue['status'], string> = {
    'New': 'bg-blue-500/80',
    'In Progress': 'bg-yellow-500/80',
    'Resolved': 'bg-green-500/80'
  };


  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-headline text-3xl font-bold">Issue Details</h1>
        <Button variant="outline" asChild>
          <Link href="/admin/issues">
            <ArrowLeft className="mr-2" />
            Back to All Issues
          </Link>
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>{issue.title}</CardTitle>
                    <CardDescription>
                        Reported by {issue.reporter} on {new Date(issue.date).toLocaleDateString()}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">{issue.description}</p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <MessageSquare className="h-5 w-5 text-primary" />
                        Conversation
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                   {issue.comments && issue.comments.map(comment => (
                     <div key={comment.id} className="flex items-start gap-4">
                        <Avatar>
                            <AvatarImage src={comment.author === CURRENT_ADMIN.name ? CURRENT_ADMIN.avatar : 'https://picsum.photos/seed/user/100/100'} alt={comment.author} data-ai-hint="person" />
                            <AvatarFallback>{comment.author.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 rounded-lg border bg-muted/50 p-3">
                            <div className="flex items-center justify-between">
                                <p className="font-semibold">{comment.author}</p>
                                <p className="text-xs text-muted-foreground">{new Date(comment.date).toLocaleString()}</p>
                            </div>
                            <p className="mt-2 text-sm text-muted-foreground">{comment.content}</p>
                        </div>
                     </div>
                   ))}
                   {(!issue.comments || issue.comments.length === 0) && (
                     <p className="text-center text-sm text-muted-foreground p-4">No comments yet.</p>
                   )}
                </CardContent>
                <CardFooter className="flex-col items-stretch gap-2 pt-4">
                    <Textarea 
                        placeholder="Type your reply here..." 
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        className="min-h-[100px]"
                    />
                    <Button onClick={handleAddComment} disabled={!newComment.trim()}>
                        <Send className="mr-2" />
                        Send Reply
                    </Button>
                </CardFooter>
            </Card>
        </div>

        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Issue Status</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Badge className={cn("w-full justify-center py-2 text-base", statusColors[issue.status])}>{issue.status}</Badge>
                    <Select onValueChange={(newStatus: ReportedIssue['status']) => handleStatusChange(newStatus)} value={issue.status}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Change status..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="New">New</SelectItem>
                        <SelectItem value="In Progress">In Progress</SelectItem>
                        <SelectItem value="Resolved">Resolved</SelectItem>
                      </SelectContent>
                    </Select>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}

    