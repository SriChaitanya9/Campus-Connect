

export type School = {
  id: string;
  name: string;
};

export type Student = {
  id: string;
  schoolId: string;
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
  
  // Fee details
  fees: {
    isHostelOpted: boolean;
    isBusOpted: boolean;
    tuition: number;
    hostel: number;
    bus: number;
  },

  // Payments made by the student
  payments?: Payment[];

  // Academic History
  academicHistory?: AcademicRecord[];
};

export type Teacher = {
  id: string;
  schoolId: string;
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
  assignedClasses: string[];
};

export type Admin = {
  id: string;
  schoolId?: string; // Company admins may not have a schoolId
  name: string;
  avatar: string;
  email: string;
  role: string;
};

export type Role = {
  name: string;
  permissions: string[]; // Array of href strings
};

export type Staff = {
  id: string;
  schoolId: string;
  name:string;
  firstName: string;
  lastName: string;
  avatar: string;
  role: string;
  contactNumber: string;
  dateOfJoining: string;
  salary: number;
  address: string;
};

export type Payment = {
  id: string;
  amount: number;
  date: string;
  method: 'Cash' | 'Card' | 'Online';
  for: FeeHead['name'];
}

export type FeeHead = {
    name: 'Tuition' | 'Hostel Fee' | 'Bus Fee';
    total: number;
    paid: number;
    balance: number;
}

export type FeeRecord = {
    studentId: string;
    totalFees: number;
    totalPaid: number;
    totalBalance: number;
    feeBreakdown: FeeHead[];
    status: 'Paid' | 'Pending' | 'Overdue';
    dueDate: string;
    paymentHistory: Payment[];
};

export type Notice = {
  id: string;
  schoolId: string;
  title: string;
  content: string;
  date: string;
  author: string;
  attachment?: string;
};

export type Mark = {
  subject: string;
  score: number;
};

export type AcademicRecord = {
  assessment: string;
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
  schoolId: string;
  title: string;
  subject: string;
  class: string;
  assigned: boolean;
  questions: QuizQuestion[];
};

export type UserRole = 'student' | 'teacher' | 'admin';

export type AttendanceStatus = 'Present' | 'Absent' | 'Holiday';

export type DailyAttendance = {
    date: string; // YYYY-MM-DD
    status: AttendanceStatus;
}

export type EventType = 'Holiday' | 'Exam' | 'Activity' | 'Other';

export type SchoolEvent = {
  id: string;
  schoolId: string;
  title: string;
  date: string; // YYYY-DD-MM
  type: EventType;
};

export type IssueComment = {
  id: string;
  author: string;
  date: string;
  content: string;
};

export type ReportedIssue = {
  id: string;
  schoolId: string;
  title: string;
  description: string;
  reporter: string;
  date: string;
  status: 'New' | 'In Progress' | 'Resolved';
  comments: IssueComment[];
};

export type SendNoticeFormValues = {
  noticeDescription: string;
  recipients: {
      all: boolean;
      students: boolean;
      teachers: boolean;
      staff: boolean;
  };
  attachment?: File | string;
};

export type SchoolClass = {
  name: string;
  schoolId: string;
  sections: { name: string; inchargeId: string | null }[];
};

export type Period = {
  period: string; // "Period 1 (9:00-10:00)"
  subject: string;
  teacherId: string;
};

export type TimetableEntry = {
  [day: string]: Period[]; // e.g. "Monday": [Period, Period, ...]
};

export type Timetable = {
  id: string;
  schoolId: string;
  classId: string;
  sectionId: string;
  schedule: TimetableEntry;
};
