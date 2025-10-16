
'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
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
import { Button } from '@/components/ui/button';
import { ArrowLeft, Filter, ArrowUpDown } from 'lucide-react';
import { getMockData } from '@/lib/mock-data';
import { Badge } from '@/components/ui/badge';
import type { ReportedIssue } from '@/lib/types';
import { cn } from '@/lib/utils';

type SortKey = 'title' | 'reporter' | 'date' | 'status' | null;
type SortDirection = 'asc' | 'desc';

export default function IssueTrackerPage() {
  const [issues, setIssues] = useState<ReportedIssue[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortKey, setSortKey] = useState<SortKey>('date');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  
  useEffect(() => {
    setIssues(getMockData().reportedIssues);
  }, []);
  
  const sortedAndFilteredIssues = useMemo(() => {
    let filtered = issues.filter(issue => 
        statusFilter === 'all' || issue.status.toLowerCase() === statusFilter.toLowerCase()
    );

    if (sortKey) {
        const statusOrder: Record<ReportedIssue['status'], number> = { 'New': 0, 'In Progress': 1, 'Resolved': 2 };

        filtered.sort((a, b) => {
            let compareA, compareB;
            switch(sortKey) {
                case 'title':
                    compareA = a.title;
                    compareB = b.title;
                    break;
                case 'reporter':
                    compareA = a.reporter;
                    compareB = b.reporter;
                    break;
                case 'date':
                    compareA = new Date(a.date).getTime();
                    compareB = new Date(b.date).getTime();
                    break;
                case 'status':
                    compareA = statusOrder[a.status];
                    compareB = statusOrder[b.status];
                    break;
                default:
                    return 0;
            }

            if (compareA < compareB) return sortDirection === 'asc' ? -1 : 1;
            if (compareA > compareB) return sortDirection === 'asc' ? 1 : -1;
            return 0;
        });
    }

    return filtered;
  }, [issues, statusFilter, sortKey, sortDirection]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDirection('asc');
    }
  };
  
  const SortableHeader = ({ sortKey: key, children }: { sortKey: SortKey, children: React.ReactNode }) => (
    <TableHead>
      <Button variant="ghost" onClick={() => handleSort(key)} className="px-0">
        {children}
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    </TableHead>
  );

  const statusColors: Record<ReportedIssue['status'], string> = {
    'New': 'bg-blue-500/80',
    'In Progress': 'bg-yellow-500/80',
    'Resolved': 'bg-green-500/80'
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-headline text-3xl font-bold">Issue Tracker</h1>
        <Button variant="outline" asChild>
          <Link href="/admin/dashboard">
            <ArrowLeft className="mr-2" />
            Back to Dashboard
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Reported Issues</CardTitle>
          <CardDescription>
            View and manage all issues reported by students and teachers.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-6 flex items-center gap-4">
             <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">
                  <Filter className="mr-2" />
                  Filter by Status: {statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuItem onClick={() => setStatusFilter('all')}>All</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setStatusFilter('new')}>New</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setStatusFilter('in progress')}>In Progress</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setStatusFilter('resolved')}>Resolved</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <SortableHeader sortKey="title">Title</SortableHeader>
                <SortableHeader sortKey="reporter">Reported By</SortableHeader>
                <SortableHeader sortKey="date">Date</SortableHeader>
                <SortableHeader sortKey="status">Status</SortableHeader>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedAndFilteredIssues.map(issue => (
                <TableRow key={issue.id}>
                  <TableCell className="font-medium">
                    <Link href={`/admin/issues/${issue.id}`} className="hover:underline">
                        {issue.title}
                    </Link>
                  </TableCell>
                  <TableCell>{issue.reporter}</TableCell>
                  <TableCell>{new Date(issue.date).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Badge className={cn(statusColors[issue.status])}>{issue.status}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                     <Button asChild variant="outline" size="sm">
                        <Link href={`/admin/issues/${issue.id}`}>View / Respond</Link>
                     </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {sortedAndFilteredIssues.length === 0 && (
            <div className="p-8 text-center text-muted-foreground">
              No issues found for the selected filter.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
