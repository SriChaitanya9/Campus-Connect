
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, PlusCircle, Calendar as CalendarIcon, MoreHorizontal, Edit, Trash2 } from 'lucide-react';
import { getMockData, saveMockData } from '@/lib/mock-data';
import type { SchoolEvent, EventType } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Calendar } from '@/components/ui/calendar';
import { Badge } from '@/components/ui/badge';
import { format, isSameDay, isSameMonth, parseISO } from 'date-fns';
import { cn } from '@/lib/utils';
import { AddEventDialog, AddEventFormValues } from './add-event-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const eventTypeColors: Record<EventType, string> = {
    Holiday: 'bg-green-500/20 text-green-400 border-green-500/30',
    Exam: 'bg-red-500/20 text-red-400 border-red-500/30',
    Activity: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    Other: 'bg-gray-500/20 text-gray-400 border-gray-500/30'
}

export default function EventsPage() {
  const [events, setEvents] = useState<SchoolEvent[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<SchoolEvent[]>([]);
  const [isEventDialogOpen, setIsEventDialogOpen] = useState(false);
  const [eventToEdit, setEventToEdit] = useState<SchoolEvent | null>(null);
  const [selectedDateForNewEvent, setSelectedDateForNewEvent] = useState<Date | undefined>();
  const [month, setMonth] = useState<Date>(new Date());
  const { toast } = useToast();
  
  useEffect(() => {
    const data = getMockData();
    setEvents(data.events);
  }, []);
  
  useEffect(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const filteredAndSorted = events
      .filter(event => new Date(event.date) >= today)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    setUpcomingEvents(filteredAndSorted);
  }, [events]);

  const handleDayClick = (day: Date) => {
    setEventToEdit(null);
    setSelectedDateForNewEvent(day);
    setIsEventDialogOpen(true);
  };

  const handleEventSubmit = (values: AddEventFormValues) => {
    let updatedEvents;
    if (eventToEdit) {
      updatedEvents = events.map(e => e.id === eventToEdit.id ? { ...e, ...values, date: new Date(values.date).toISOString().split('T')[0] } : e);
      toast({ title: "Event Updated", description: `"${values.title}" has been updated.` });
    } else {
      const newEvent: SchoolEvent = {
        id: `EVT${Date.now()}`,
        ...values,
        date: new Date(values.date).toISOString().split('T')[0]
      };
      updatedEvents = [...events, newEvent];
      toast({ title: "Event Added", description: `"${values.title}" has been added to the calendar.` });
    }
    setEvents(updatedEvents);
    saveMockData({ events: updatedEvents });
    setEventToEdit(null);
  };
  
  const handleEditEvent = (event: SchoolEvent) => {
    setEventToEdit(event);
    setSelectedDateForNewEvent(undefined);
    setIsEventDialogOpen(true);
  }
  
  const handleDeleteEvent = (eventId: string) => {
    const updatedEvents = events.filter(e => e.id !== eventId);
    setEvents(updatedEvents);
    saveMockData({ events: updatedEvents });
    toast({ variant: 'destructive', title: "Event Deleted", description: "The event has been removed from the calendar." });
  }

  const eventsByDate = events.reduce((acc, event) => {
    const dateKey = format(parseISO(event.date), 'yyyy-MM-dd');
    if (!acc[dateKey]) {
      acc[dateKey] = [];
    }
    acc[dateKey].push(event);
    return acc;
    }, {} as Record<string, SchoolEvent[]>);

  
  const calendarModifiers = {
    events: Object.keys(eventsByDate).map(dateStr => new Date(dateStr + 'T00:00:00'))
  };

  const calendarModifierStyles = {
    events: {
      fontWeight: 'bold',
    },
  };


  return (
    <>
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-headline text-3xl font-bold">Event Calendar</h1>
        <div className="flex items-center gap-2">
            <Button onClick={() => { setEventToEdit(null); setSelectedDateForNewEvent(new Date()); setIsEventDialogOpen(true); }}>
              <PlusCircle className="mr-2" />
              Add New Event
            </Button>
            <Button variant="outline" asChild>
                <Link href="/admin/dashboard">
                <ArrowLeft className="mr-2" />
                Back to Dashboard
                </Link>
            </Button>
        </div>
      </div>
      <p className="text-muted-foreground">
        Manage school holidays, exams, and other important events. Click a date to add an event.
      </p>

      <div className="grid gap-8 lg:grid-cols-2">
        <Card>
          <CardContent className="p-2 sm:p-4">
            <Calendar
              mode="single"
              selected={new Date()}
              onSelect={() => {}}
              onDayClick={handleDayClick}
              month={month}
              onMonthChange={setMonth}
              className="w-full"
              modifiers={calendarModifiers}
              modifiersStyles={calendarModifierStyles}
              components={{
                DayContent: ({ date }) => {
                  const dateKey = format(date, 'yyyy-MM-dd');
                  const dayEvents = eventsByDate[dateKey];
                  return (
                    <div className="relative h-full w-full">
                      <time>{format(date, 'd')}</time>
                      {dayEvents && (
                        <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex gap-1">
                          {dayEvents.slice(0, 3).map(event => (
                            <div key={event.id} className={cn("h-1.5 w-1.5 rounded-full", eventTypeColors[event.type].replace('bg-','').split(' ')[0])} />
                          ))}
                        </div>
                      )}
                    </div>
                  );
                },
              }}
            />
          </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>Upcoming Events</CardTitle>
                <CardDescription>What's happening next in the school.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {upcomingEvents.length > 0 ? upcomingEvents.slice(0, 5).map(event => (
                    <div key={event.id} className={cn("flex items-start justify-between gap-4 rounded-lg border p-3", eventTypeColors[event.type])}>
                        <div>
                            <p className="font-semibold">{event.title}</p>
                            <p className="text-sm">{new Date(event.date + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                        </div>
                         <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-6 w-6">
                                    <MoreHorizontal className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                                <DropdownMenuItem onClick={() => handleEditEvent(event)}><Edit className="mr-2"/> Edit</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleDeleteEvent(event.id)} className="text-destructive focus:text-destructive-foreground"><Trash2 className="mr-2"/> Delete</DropdownMenuItem>
                            </DropdownMenuContent>
                         </DropdownMenu>
                    </div>
                )) : (
                    <p className="text-center text-muted-foreground p-4">No upcoming events found.</p>
                )}
            </CardContent>
        </Card>
      </div>

    </div>
    <AddEventDialog
        isOpen={isEventDialogOpen}
        onOpenChange={setIsEventDialogOpen}
        onSubmit={handleEventSubmit}
        event={eventToEdit}
        selectedDate={selectedDateForNewEvent}
    />
    </>
  );
}
