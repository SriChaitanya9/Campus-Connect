
'use client';

import { useState } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { NoticeForm, NoticeFormValues } from './notice-form';
import { Button } from '@/components/ui/button';
import { ArrowLeft, MoreHorizontal, Trash, Edit, Paperclip } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { mockNotices as defaultNotices } from '@/lib/mock-data';
import type { Notice } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

export default function CommunicationPage() {
  const [notices, setNotices] = useState<Notice[]>(defaultNotices);
  const [noticeToEdit, setNoticeToEdit] = useState<Notice | null>(null);
  const { toast } = useToast();

  const handleFormSubmit = (values: NoticeFormValues) => {
    // If attachment is a File object, get its name. If it's a string, keep it. Otherwise undefined.
    const attachmentName = values.attachment instanceof File 
        ? values.attachment.name 
        : (typeof values.attachment === 'string' ? values.attachment : undefined);

    if (noticeToEdit) {
      // Edit existing notice
      const updatedNotices = notices.map((notice) =>
        notice.id === noticeToEdit.id
          ? {
              ...notice,
              content: values.noticeDescription,
              attachment: attachmentName,
              // In a real app, author would come from the logged-in user
              author: notice.author,
              date: new Date().toLocaleDateString('en-CA'),
            }
          : notice
      );
      setNotices(updatedNotices);
      toast({
        title: 'Notice Updated!',
        description: 'The notice has been successfully updated.',
      });
      setNoticeToEdit(null); // Clear editing state
    } else {
      // Add new notice
      const newNotice: Notice = {
        id: `N${Date.now()}`,
        title: values.noticeDescription.substring(0, 30) + '...', // Simple title generation
        content: values.noticeDescription,
        author: 'Principal Davis', // Assuming the principal is sending
        date: new Date().toLocaleDateString('en-CA'),
        attachment: attachmentName,
      };
      setNotices([newNotice, ...notices]);
      toast({
        title: 'Notice Sent!',
        description: 'Your notice has been broadcast to the relevant users.',
      });
    }
  };

  const handleEdit = (notice: Notice) => {
    setNoticeToEdit(notice);
    // Scroll to top to make the form visible
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (noticeId: string) => {
    setNotices(notices.filter((notice) => notice.id !== noticeId));
    toast({
      variant: 'destructive',
      title: 'Notice Deleted',
      description: 'The notice has been removed from the history.',
    });
  };

  const handleCancelEdit = () => {
    setNoticeToEdit(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-headline text-3xl font-bold">Broadcast a Notice</h1>
        <Button variant="outline" asChild>
            <Link href="/admin/dashboard">
              <ArrowLeft className="mr-2" />
              Back to Dashboard
            </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{noticeToEdit ? 'Edit Notice' : 'Create New Notice'}</CardTitle>
          <CardDescription>
            {noticeToEdit 
              ? 'Modify the notice content below.'
              : 'Write a general notice and optionally attach a file to send to students, teachers, or staff.'
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          <NoticeForm 
            key={noticeToEdit?.id || 'new'}
            onSubmit={handleFormSubmit} 
            initialValues={noticeToEdit ? { noticeDescription: noticeToEdit.content, attachment: noticeToEdit.attachment } : undefined}
            onCancel={noticeToEdit ? handleCancelEdit : undefined}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
            <CardTitle>Notice History</CardTitle>
            <CardDescription>View, edit, or delete previously sent notices.</CardDescription>
        </CardHeader>
        <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-[60%]">Content</TableHead>
                        <TableHead>Author</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Attachment</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {notices.map(notice => (
                        <TableRow key={notice.id}>
                            <TableCell className="font-medium">{notice.content}</TableCell>
                            <TableCell><Badge variant="outline">{notice.author}</Badge></TableCell>
                            <TableCell>{new Date(notice.date).toLocaleDateString()}</TableCell>
                             <TableCell>
                                {notice.attachment ? (
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <Paperclip className="h-4 w-4" />
                                        <span className="truncate max-w-[150px]">{notice.attachment}</span>
                                    </div>
                                ) : (
                                    <span className="text-sm text-muted-foreground">-</span>
                                )}
                            </TableCell>
                            <TableCell className="text-right">
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" size="icon">
                                            <MoreHorizontal />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent>
                                        <DropdownMenuItem onClick={() => handleEdit(notice)}>
                                            <Edit className="mr-2 h-4 w-4" />
                                            <span>Edit</span>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => handleDelete(notice.id)} className="text-destructive focus:text-destructive-foreground">
                                            <Trash className="mr-2 h-4 w-4" />
                                            <span>Delete</span>
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
             {notices.length === 0 && (
                <div className="p-8 text-center text-muted-foreground">
                    No notices have been sent yet.
                </div>
             )}
        </CardContent>
      </Card>
    </div>
  );
}
