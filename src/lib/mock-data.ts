import type { Student, Teacher, Admin, Notice, Quiz, AcademicRecord } from './types';

export const mockStudents: Student[] = [
  { id: 'S001', name: 'Alice Johnson', class: '10', section: 'A', avatar: 'https://picsum.photos/seed/s1/100/100', email: 'alice.j@example.com' },
  { id: 'S002', name: 'Bob Williams', class: '10', section: 'A', avatar: 'https://picsum.photos/seed/s2/100/100', email: 'bob.w@example.com' },
  { id: 'S003', name: 'Charlie Brown', class: '10', section: 'B', avatar: 'https://picsum.photos/seed/s3/100/100', email: 'charlie.b@example.com' },
  { id: 'S004', name: 'Diana Miller', class: '9', section: 'A', avatar: 'https://picsum.photos/seed/s4/100/100', email: 'diana.m@example.com' },
];

export const mockTeachers: Teacher[] = [
  { id: 'T01', name: 'Mr. John Smith', subjects: ['Math', 'Physics'], avatar: 'https://picsum.photos/seed/t1/100/100', email: 'john.smith@example.com' },
  { id: 'T02', name: 'Ms. Emily Clark', subjects: ['English', 'History'], avatar: 'https://picsum.photos/seed/t2/100/100', email: 'emily.clark@example.com' },
];

export const mockAdmins: Admin[] = [
  { id: 'A01', name: 'Principal Davis', avatar: 'https://picsum.photos/seed/a1/100/100', email: 'principal.davis@example.com' },
];

export const mockNotices: Notice[] = [
  { id: 'N01', title: 'Mid-term Exam Schedule', content: 'The mid-term exams will commence from the 15th of next month. The detailed schedule is available on the school website.', date: '2024-05-20', author: 'Principal Davis' },
  { id: 'N02', title: 'Science Fair Announcement', content: 'The annual science fair will be held on June 5th. All students are encouraged to participate. Please submit your project ideas to Mr. Smith.', date: '2024-05-18', author: 'Mr. John Smith' },
];

export const mockStudentMarks = [
  { subject: 'Math', score: 85 },
  { subject: 'Science', score: 92 },
  { subject: 'English', score: 78 },
  { subject: 'History', score: 88 },
  { subject: 'Art', score: 95 },
];

export const mockAcademicHistory: AcademicRecord[] = [
    { year: 2023, grade: '9th', attendance: 95, marks: [
        { subject: 'Math', score: 82 },
        { subject: 'Science', score: 88 },
        { subject: 'English', score: 76 },
    ]},
    { year: 2022, grade: '8th', attendance: 98, marks: [
        { subject: 'Math', score: 78 },
        { subject: 'Science', score: 85 },
        { subject: 'English', score: 80 },
    ]},
];

export const mockQuizzes: Quiz[] = [
  {
    id: 'QZ01',
    title: 'Algebra Basics',
    subject: 'Math',
    class: '10-A',
    assigned: true,
    questions: [
      { id: 'q1', question: 'What is 2 + 2?', options: ['3', '4', '5', '6'], correctAnswer: '4' },
      { id: 'q2', question: 'What is x in x + 5 = 10?', options: ['3', '4', '5', '6'], correctAnswer: '5' },
    ],
  },
  {
    id: 'QZ02',
    title: 'World War I',
    subject: 'History',
    class: '10-B',
    assigned: false,
    questions: [
      { id: 'q1', question: 'When did WWI start?', options: ['1912', '1914', '1916', '1918'], correctAnswer: '1914' },
    ],
  },
];

export const mockClasses = [
    { name: 'Class 9', sections: ['A', 'B'] },
    { name: 'Class 10', sections: ['A', 'B', 'C'] },
    { name: 'Class 8', sections: ['A'] },
];
