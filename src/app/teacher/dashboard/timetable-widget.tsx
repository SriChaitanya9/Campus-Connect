
'use client';

import { useEffect, useState } from 'react';
import { getMockData } from '@/lib/mock-data';
import type { Period, Teacher, Timetable } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Clock, Book, School } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

type TeacherPeriod = Period & {
    classInfo: string;
};

const getDayOfWeek = () => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[new Date().getDay()];
}

export function TimetableWidget() {
    const [todaySchedule, setTodaySchedule] = useState<TeacherPeriod[]>([]);
    const [currentUser, setCurrentUser] = useState<Teacher | null>(null);
    
    useEffect(() => {
        const dayOfWeek = getDayOfWeek();
        if (dayOfWeek === 'Saturday' || dayOfWeek === 'Sunday') {
            setTodaySchedule([]);
            return;
        }

        const data = getMockData();
        const loggedInUser = localStorage.getItem('loggedInUser');
        let currentTeacher = null;

        if (loggedInUser) {
            const { id } = JSON.parse(loggedInUser);
            currentTeacher = data.teachers.find((t: Teacher) => t.id === id);
        } else {
            currentTeacher = data.teachers[0];
        }
        
        setCurrentUser(currentTeacher || null);
        if (!currentTeacher) return;

        const teacherPeriods: TeacherPeriod[] = [];
        const { timetables } = data;

        timetables.forEach((timetable: Timetable) => {
            const daySchedule = timetable.schedule[dayOfWeek];
            if (daySchedule) {
                daySchedule.forEach(period => {
                    if (period.teacherId === currentTeacher.id) {
                        teacherPeriods.push({
                            ...period,
                            classInfo: `Class ${timetable.classId} - ${timetable.sectionId}`
                        });
                    }
                });
            }
        });

        // Sort periods based on the start time in "Period X (HH:MM-HH:MM)"
        teacherPeriods.sort((a, b) => {
            const timeA = a.period.match(/\((\d{1,2}:\d{2})/);
            const timeB = b.period.match(/\((\d{1,2}:\d{2})/);
            if (timeA && timeB) {
                return timeA[1].localeCompare(timeB[1]);
            }
            return a.period.localeCompare(b.period); // Fallback for periods without time
        });

        setTodaySchedule(teacherPeriods);
    }, []);


    if (todaySchedule.length === 0) {
        return (
            <div className="flex items-center justify-center h-48 text-muted-foreground">
                <p>You have no classes scheduled for today. Enjoy your day!</p>
            </div>
        )
    }

    return (
        <div className="space-y-4">
            {todaySchedule.map(period => (
                 <Card key={`${period.classInfo}-${period.period}`} className="bg-muted/30">
                    <CardContent className="p-4 flex items-center justify-between">
                        <div className="space-y-1">
                            <div className="flex items-center gap-2 font-semibold">
                                <Clock className="h-4 w-4 text-primary" />
                                <span>{period.period.split('(')[1].replace(')','')}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                    <Book className="h-4 w-4" />
                                    <span className="font-medium">{period.subject}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <School className="h-4 w-4" />
                                <span>{period.classInfo}</span>
                            </div>
                        </div>
                            <Badge variant="secondary">{period.period.split(' (')[0]}</Badge>
                    </CardContent>
                </Card>
            ))}
        </div>
    )
}
