export type Student = {
  id: string;
  name: string;
  class: string;
  section: string;
  avatar: string;
  email: string;
};

export type Teacher = {
  id: string;
  name: string;
  avatar: string;
  email: string;
  subjects: string[];
};

export type Admin = {
  id: string;
  name: string;
  avatar: string;
  email: string;
};

export type Notice = {
  id: string;
  title: string;
  content: string;
  date: string;
  author: string;
};

export type Mark = {
  subject: string;
  score: number;
};

export type AcademicRecord = {
  year: number;
  grade: string;
  marks: Mark[];
  attendance: number;
}

export type QuizQuestion = {
  id: string;
  question: string;
  options: string[];
  correctAnswer: string;
};

export type Quiz = {
  id: string;
  title: string;
  subject: string;
  class: string;
  assigned: boolean;
  questions: QuizQuestion[];
};

export type UserRole = 'student' | 'teacher' | 'admin';
