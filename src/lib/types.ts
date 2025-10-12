


export type Student = {
  id: string;
  rollNumber: string;
  name: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  avatar: string;
  dateOfBirth: string;
  gender: 'Male' | 'Female' | 'Other';
  class: string;
  section: string;
  
  // Parent & Contact Info
  fatherName: string;
  fatherOccupation: string;
  motherName: string;
  motherOccupation: string;
  parentContact: string;
  address: string;

  // Optional details
  caste?: string;
  subCaste?: string;
  bloodGroup?: string;
};

export type Teacher = {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  avatar: string;
  email: string;
  contactNumber: string;
  dateOfJoining: string;
  qualifications: string;
  experience: number;
  salary: number;
  subjects: string[];
  address: string;
  assignedClasses: { className: string; section: string }[];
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
