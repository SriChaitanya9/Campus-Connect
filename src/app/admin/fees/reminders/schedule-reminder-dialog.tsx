
'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar as CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface ScheduleReminderDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSchedule: (scheduleDate: Date, daysBefore: number) => void;
}

export function ScheduleReminderDialog({
  isOpen,
  onOpenChange,
  onSchedule,
}: ScheduleReminderDialogProps) {
  const [scheduleDate, setScheduleDate] = useState<Date | undefined>(new Date());
  const [daysBefore, setDaysBefore] = useState(7);
  const { toast } = useToast();

  const handleSchedule = () => {
    if (!scheduleDate) {
      toast({
        variant: 'destructive',
        title: 'Invalid Date',
        description: 'Please select a date to schedule the reminders.',
      });
      return;
    }
    if (daysBefore <= 0) {
       toast({
        variant: 'destructive',
        title: 'Invalid Day Range',
        description: 'Please enter a number greater than 0.',
      });
      return;
    }
    onSchedule(scheduleDate, daysBefore);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Schedule Fee Reminders</DialogTitle>
          <DialogDescription>
            Set up an automated reminder to be sent on a future date for upcoming dues.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Date to Send Reminders</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={'outline'}
                  className={cn(
                    'w-full justify-start text-left font-normal',
                    !scheduleDate && 'text-muted-foreground'
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {scheduleDate ? format(scheduleDate, 'PPP') : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={scheduleDate}
                  onSelect={setScheduleDate}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
          <div className="space-y-2">
            <Label htmlFor="days-before">For Dues Within (Days)</Label>
            <Input
              id="days-before"
              type="number"
              value={daysBefore}
              onChange={(e) => setDaysBefore(Number(e.target.value))}
              placeholder="e.g., 7"
            />
             <p className="text-xs text-muted-foreground">
                This will send reminders for payments due within {daysBefore} days of the scheduled date.
            </p>
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" onClick={handleSchedule}>
            Schedule Reminders
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
