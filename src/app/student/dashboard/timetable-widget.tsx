
'use client';

import { useEffect, useState } from 'react';
import { getMockData } from '@/lib/mock-data';
import type { Period, Timetable, Teacher, Student } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Clock, Book, User } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const getDayOfWeek = () => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[new Date().getDay()];
}

export function TimetableWidget() {
    const [todaySchedule, setTodaySchedule] = useState<Period[]>([]);
    const [student, setStudent] = useState<Student | null>(null);
    const [teachers, setTeachers] = useState<Teacher[]>([]);

    useEffect(() => {
        const data = getMockData();
        const loggedInUser = localStorage.getItem('loggedInUser');
        let currentStudent: Student | null = null;

        if (loggedInUser) {
            const { id } = JSON.parse(loggedInUser);
            currentStudent = data.students.find((s: Student) => s.id === id);
        } else {
            // Fallback for direct navigation or if localStorage is not set
            currentStudent = data.students[0];
        }

        setStudent(currentStudent || null);
        setTeachers(data.teachers);

        if (!currentStudent) return;

        const dayOfWeek = getDayOfWeek();
        if (dayOfWeek === 'Saturday' || dayOfWeek === 'Sunday') {
            setTodaySchedule([]);
            return;
        }

        const studentTimetable = data.timetables.find(
            (t: Timetable) => t.classId === currentStudent.class && t.sectionId === currentStudent.section
        );
        
        const schedule = studentTimetable?.schedule[dayOfWeek] || [];
        // Sort periods based on the start time in "Period X (HH:MM-HH:MM)"
        schedule.sort((a: Period, b: Period) => {
            const timeA = a.period.match(/\((\d{1,2}:\d{2})/);
            const timeB = b.period.match(/\((\d{1,2}:\d{2})/);
            if (timeA && timeB) {
                return timeA[1].localeCompare(timeB[1]);
            }
            return a.period.localeCompare(b.period); // Fallback for periods without time
        });

        setTodaySchedule(schedule);
    }, []);


    if (!student) return <div>Loading...</div>;

    if (todaySchedule.length === 0) {
        return (
            <div className="flex items-center justify-center h-48 text-muted-foreground">
                <p>No classes scheduled for today. Enjoy your day!</p>
            </div>
        )
    }

    return (
        <div className="space-y-4">
            {todaySchedule.map(period => {
                const teacher = teachers.find(t => t.id === period.teacherId);
                return (
                    <Card key={period.period} className="bg-muted/30">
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
                                    <User className="h-4 w-4" />
                                    <span>{teacher?.name || 'N/A'}</span>
                                </div>
                            </div>
                             <Badge variant="secondary">{period.period.split(' (')[0]}</Badge>
                        </CardContent>
                    </Card>
                )
            })}
        </div>
    )
}
