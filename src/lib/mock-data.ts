
import type { Student, Teacher, Admin, Notice, Quiz, AcademicRecord, Staff, FeeRecord, Payment, FeeHead, DailyAttendance, AttendanceStatus, SchoolEvent, ReportedIssue, Role, Timetable, SchoolClass, IssueComment } from './types';
import { eachDayOfInterval, format, getDaysInMonth, isSunday, isWeekend } from 'date-fns';
import { adminNavLinks } from './nav-links';

// Keep the initial data for reset purposes
const initialMockStudents: Student[] = [
  { 
    id: 'S001', 
    name: 'Alice Johnson',
    firstName: 'Alice', 
    lastName: 'Johnson', 
    class: '10', 
    section: 'A', 
    avatar: 'https://picsum.photos/seed/s1/100/100', 
    email: 'alice.j@example.com',
    rollNumber: '10A01',
    dateOfBirth: '2014-05-20',
    gender: 'Female',
    fatherName: 'John Johnson',
    fatherOccupation: 'Engineer',
    motherName: 'Mary Johnson',
    motherOccupation: 'Doctor',
    parentContact: '9876543210',
    address: '123, Main Street, Anytown',
    bloodGroup: 'O+',
    fees: {
      isHostelOpted: true,
      isBusOpted: false,
      tuition: 40000,
      hostel: 15000,
      bus: 5000,
    },
    payments: [
      { id: 'TRXS001T', amount: 20000, date: new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString(), method: 'Online', for: 'Tuition' }
    ]
  },
  { 
    id: 'S002', 
    name: 'Bob Williams',
    firstName: 'Bob', 
    lastName: 'Williams', 
    class: '10', 
    section: 'A', 
    avatar: 'https://picsum.photos/seed/s2/100/100', 
    email: 'bob.w@example.com',
    rollNumber: '10A02',
    dateOfBirth: '2014-06-15',
    gender: 'Male',
    fatherName: 'Robert Williams',
    fatherOccupation: 'Lawyer',
    motherName: 'Susan Williams',
    motherOccupation: 'Homemaker',
    parentContact: '9876543211',
    address: '456, Oak Avenue, Anytown',
    bloodGroup: 'A+',
    fees: {
      isHostelOpted: false,
      isBusOpted: true,
      tuition: 40000,
      hostel: 15000,
      bus: 5000,
    },
    payments: [
      { id: 'TRXS002T', amount: 40000, date: new Date(new Date().setMonth(new Date().getMonth() - 2)).toISOString(), method: 'Card', for: 'Tuition' },
      { id: 'TRXS002B', amount: 5000, date: new Date(new Date().setMonth(new Date().getMonth() - 2)).toISOString(), method: 'Card', for: 'Bus Fee' }
    ]
  },
  { 
    id: 'S003', 
    name: 'Charlie Brown',
    firstName: 'Charlie', 
    lastName: 'Brown', 
    class: '10', 
    section: 'B', 
    avatar: 'https://picsum.photos/seed/s3/100/100', 
    email: 'charlie.b@example.com',
    rollNumber: '10B01',
    dateOfBirth: '2014-02-10',
    gender: 'Male',
    fatherName: 'Charles Brown',
    fatherOccupation: 'Accountant',
    motherName: 'Patty Brown',
    motherOccupation: 'Teacher',
    parentContact: '9876543212',
    address: '789, Pine Lane, Anytown',
    bloodGroup: 'B+',
    fees: {
      isHostelOpted: true,
      isBusOpted: true,
      tuition: 38000, // Example of custom fee
      hostel: 15000,
      bus: 5000,
    },
    payments: []
  },
  { 
    id: 'S004', 
    name: 'Diana Miller',
    firstName: 'Diana', 
    lastName: 'Miller', 
    class: '9', 
    section: 'A', 
    avatar: 'https://picsum.photos/seed/s4/100/100', 
    email: 'diana.m@example.com',
    rollNumber: '9A01',
    dateOfBirth: '2015-08-30',
    gender: 'Female',
    fatherName: 'David Miller',
    fatherOccupation: 'Manager',
    motherName: 'Donna Miller',
    motherOccupation: 'Architect',
    parentContact: '9876543213',
    address: '101, Maple Drive, Anytown',
    bloodGroup: 'AB+',
    fees: {
      isHostelOpted: false,
      isBusOpted: false,
      tuition: 40000,
      hostel: 15000,
      bus: 5000,
    },
    payments: [
        { id: 'TRXS004T', amount: 40000, date: new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString(), method: 'Cash', for: 'Tuition' }
    ]
  },
];

const initialMockTeachers: Teacher[] = [
  { 
    id: 'T01', 
    name: 'Mr. John Smith',
    firstName: 'John',
    lastName: 'Smith',
    subjects: ['Math', 'Physics'], 
    avatar: 'https://picsum.photos/seed/t1/100/100', 
    email: 'john.smith@example.com',
    contactNumber: '9988776655',
    dateOfJoining: '2018-07-15',
    qualifications: 'M.Sc. Physics, B.Ed.',
    experience: 6,
    salary: 60000,
    address: 'A-1, Teachers Colony, Anytown',
    assignedClasses: ['Class 10-A', 'Class 10-B']
  },
  { 
    id: 'T02', 
    name: 'Ms. Emily Clark',
    firstName: 'Emily',
    lastName: 'Clark',
    subjects: ['English', 'History'], 
    avatar: 'https://picsum.photos/seed/t2/100/100', 
    email: 'emily.clark@example.com',
    contactNumber: '9988776644',
    dateOfJoining: '2020-03-01',
    qualifications: 'M.A. English, B.Ed.',
    experience: 4,
    salary: 50000,
    address: 'B-2, Harmony Apartments, Anytown',
    assignedClasses: ['Class 9-A', 'Class 9-B']
  },
];

const initialMockAdmins: Admin[] = [
  { id: 'A01', name: 'Principal Davis', avatar: 'https://picsum.photos/seed/a1/100/100', email: 'admin@example.com', role: 'Administrator' },
  { id: 'A02', name: 'Gita Sharma', avatar: 'https://picsum.photos/seed/a2/100/100', email: 'accountant@example.com', role: 'Accountant' },
];

const initialMockRoles: Role[] = [
    {
        name: 'Administrator',
        permissions: adminNavLinks.map(link => link.href) // Full permissions
    },
    {
        name: 'Accountant',
        permissions: ['/admin/dashboard', '/admin/fees', '/admin/reports', '/admin/billing']
    },
    {
        name: 'Teacher',
        permissions: ['/admin/dashboard', '/admin/academics', '/admin/timetable', '/admin/events'],
    },
    {
        name: 'Librarian',
        permissions: ['/admin/dashboard', '/admin/academics', '/admin/users'],
    },
    {
        name: 'Administrative Officer',
        permissions: ['/admin/dashboard', '/admin/users', '/admin/communication', '/admin/reports', '/admin/events'],
    }
];

const initialMockStaff: Staff[] = [
    {
        id: 'STF01',
        name: 'Ram Singh',
        firstName: 'Ram',
        lastName: 'Singh',
        avatar: 'https://picsum.photos/seed/stf1/100/100',
        role: 'Bus Driver',
        contactNumber: '9123456780',
        dateOfJoining: '2019-08-01',
        salary: 25000,
        address: 'Staff Quarters, Block A, Anytown'
    },
    {
        id: 'STF02',
        name: 'Sita Devi',
        firstName: 'Sita',
        lastName: 'Devi',
        avatar: 'https://picsum.photos/seed/stf2/100/100',
        role: 'Cleaner',
        contactNumber: '9123456781',
        dateOfJoining: '2021-01-10',
        salary: 18000,
        address: '12, Workers Lane, Anytown'
    },
    {
        id: 'STF03',
        name: 'Kumar Bahadur',
        firstName: 'Kumar',
        lastName: 'Bahadur',
        avatar: 'https://picsum.photos/seed/stf3/100/100',
        role: 'Watchman',
        contactNumber: '9123456782',
        dateOfJoining: '2017-05-22',
        salary: 20000,
        address: 'Security Post, School Campus, Anytown'
    }
];

const initialMockNotices: Notice[] = [
  { id: 'N01', title: 'Mid-term Exam Schedule', content: 'The mid-term exams will commence from the 15th of next month. The detailed schedule is available on the school website.', date: '2024-05-20', author: 'Principal Davis' },
  { id: 'N02', title: 'Science Fair Announcement', content: 'The annual science fair will be held on June 5th. All students are encouraged to participate. Please submit your project ideas to Mr. Smith.', date: '2024-05-18', author: 'Mr. John Smith' },
];

const initialMockEvents: SchoolEvent[] = [
  { id: 'EVT01', title: 'Mid-term Exams Start', date: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 15).toISOString().split('T')[0], type: 'Exam' },
  { id: 'EVT02', title: 'Annual Sports Day', date: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 25).toISOString().split('T')[0], type: 'Activity' },
  { id: 'EVT03', title: 'Republic Day', date: `${new Date().getFullYear()}-01-26`, type: 'Holiday' },
  { id: 'EVT04', title: 'Summer Vacation Starts', date: `${new Date().getFullYear()}-06-01`, type: 'Holiday' },
];

const initialMockReportedIssues: ReportedIssue[] = [
    { 
      id: 'ISS01', 
      title: 'Broken faucet in boys washroom', 
      description: 'The faucet in the second-floor boys washroom near Class 9-A is continuously dripping and cannot be turned off. It is wasting a lot of water.',
      reporter: 'Bob Williams (Student)', 
      date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), 
      status: 'New',
      comments: [],
    },
    { 
      id: 'ISS02', 
      title: 'Projector not working in Class 10-B', 
      description: 'The projector in Class 10-B is not turning on. I have checked the power cable and it seems to be connected properly. I need it for my presentation tomorrow.',
      reporter: 'Mr. John Smith (Teacher)', 
      date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), 
      status: 'In Progress',
      comments: [
        { id: 'C01', author: 'Principal Davis', date: new Date(Date.now() - 1.5 * 24 * 60 * 60 * 1000).toISOString(), content: 'Thank you for reporting. I have assigned the technician to look into it.' }
      ]
    },
    { 
      id: 'ISS03', 
      title: 'Suggestion for more library books', 
      description: 'I would like to suggest adding more books from the "Adventures of Tintin" series to the school library. Many students would enjoy them.',
      reporter: 'Alice Johnson (Student)', 
      date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), 
      status: 'Resolved',
      comments: [
        { id: 'C02', author: 'Principal Davis', date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(), content: 'Excellent suggestion, Alice. I have passed this request to the librarian.' },
        { id: 'C03', author: 'Principal Davis', date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), content: 'Update: The new books have been ordered and should arrive next week.' }
      ]
    },
];


const initialMockStudentMarks = [
  { subject: 'Math', score: 85 },
  { subject: 'Science', score: 92 },
  { subject: 'English', score: 78 },
  { subject: 'History', score: 88 },
  { subject: 'Art', score: 95 },
];

const initialMockAcademicHistory: AcademicRecord[] = [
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

const initialMockQuizzes: Quiz[] = [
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

const initialMockClasses: SchoolClass[] = [
    { name: 'Class 10', sections: [{name: 'A', inchargeId: 'T01'}, {name: 'B', inchargeId: 'T01'}, {name: 'C', inchargeId: null}] },
    { name: 'Class 9', sections: [{name: 'A', inchargeId: 'T02'}, {name: 'B', inchargeId: 'T02'}] },
    { name: 'Class 8', sections: [{name: 'A', inchargeId: null}] },
];

const initialMockTimetables: Timetable[] = [
    {
        id: 'TT-10-A',
        classId: '10',
        sectionId: 'A',
        schedule: {
            'Monday': [
                { period: 'Period 1 (9:00-10:00)', subject: 'Math', teacherId: 'T01' },
                { period: 'Period 2 (10:00-11:00)', subject: 'Physics', teacherId: 'T01' },
                { period: 'Period 3 (11:00-12:00)', subject: 'English', teacherId: 'T02' },
                { period: 'Period 4 (1:00-2:00)', subject: 'History', teacherId: 'T02' },
                { period: 'Period 5 (2:00-3:00)', subject: 'Art', teacherId: 'T02' },
            ],
            'Tuesday': [
                { period: 'Period 1 (9:00-10:00)', subject: 'English', teacherId: 'T02' },
                { period: 'Period 2 (10:00-11:00)', subject: 'History', teacherId: 'T02' },
                { period: 'Period 3 (11:00-12:00)', subject: 'Math', teacherId: 'T01' },
                { period: 'Period 4 (1:00-2:00)', subject: 'Physics', teacherId: 'T01' },
                { period: 'Period 5 (2:00-3:00)', subject: 'P.E.', teacherId: 'T01' },
            ]
        }
    }
];

const initialMockData = {
    students: initialMockStudents,
    teachers: initialMockTeachers,
    admins: initialMockAdmins,
    staff: initialMockStaff,
    roles: initialMockRoles,
    notices: initialMockNotices,
    events: initialMockEvents,
    reportedIssues: initialMockReportedIssues,
    academicHistory: initialMockAcademicHistory,
    studentMarks: initialMockStudentMarks,
    quizzes: initialMockQuizzes,
    classes: initialMockClasses,
    timetables: initialMockTimetables,
};

let mockData = { ...initialMockData };

export function getMockData() {
    if (typeof window !== 'undefined') {
        const savedData = localStorage.getItem('campusConnectMockData');
        if (savedData) {
            try {
                const parsedData = JSON.parse(savedData);
                // **THE FIX**: Ensure admin email is always correct, preventing stale cache issues.
                if (parsedData.admins && parsedData.admins[0]) {
                  parsedData.admins[0].email = 'admin@example.com';
                }
                
                if (parsedData.reportedIssues) {
                    parsedData.reportedIssues = parsedData.reportedIssues.map((issue: ReportedIssue) => ({
                        ...issue,
                        comments: issue.comments || [],
                    }));
                }
                return parsedData;
            } catch (e) {
                console.error("Failed to parse mock data from localStorage", e);
                localStorage.setItem('campusConnectMockData', JSON.stringify(initialMockData));
                return initialMockData;
            }
        } else {
            localStorage.setItem('campusConnectMockData', JSON.stringify(initialMockData));
            return initialMockData;
        }
    }
    return mockData;
}

export function saveMockData(data: Partial<typeof mockData>) {
    if (typeof window !== 'undefined') {
        const currentData = getMockData();
        const updatedData = { ...currentData, ...data };
        localStorage.setItem('campusConnectMockData', JSON.stringify(updatedData));
        mockData = updatedData;
    }
}


export function getFeeRecordForStudent(student: Student): FeeRecord {
    const allStudents = getMockData().students;
    const currentStudent = allStudents.find((s: Student) => s.id === student.id) || student;
    const feeBreakdown: FeeHead[] = [];
    const studentFees = currentStudent.fees;

    const paymentsByHead: { [key in FeeHead['name']]?: number } = {};
    const paymentHistory = currentStudent.payments || [];
    paymentHistory.forEach(payment => {
        paymentsByHead[payment.for] = (paymentsByHead[payment.for] || 0) + payment.amount;
    });

    const tuitionPaid = paymentsByHead['Tuition'] || 0;
    feeBreakdown.push({ 
        name: 'Tuition', 
        total: studentFees.tuition, 
        paid: tuitionPaid, 
        balance: Math.max(0, studentFees.tuition - tuitionPaid) 
    });

    if (currentStudent.fees.isHostelOpted) {
        const hostelPaid = paymentsByHead['Hostel Fee'] || 0;
        feeBreakdown.push({ 
            name: 'Hostel Fee', 
            total: studentFees.hostel, 
            paid: hostelPaid, 
            balance: Math.max(0, studentFees.hostel - hostelPaid)
        });
    }

    if (currentStudent.fees.isBusOpted) {
        const busPaid = paymentsByHead['Bus Fee'] || 0;
        feeBreakdown.push({ 
            name: 'Bus Fee', 
            total: studentFees.bus, 
            paid: busPaid, 
            balance: Math.max(0, studentFees.bus - busPaid) 
        });
    }

    const totalFees = feeBreakdown.reduce((acc, head) => acc + head.total, 0);
    const totalBalance = feeBreakdown.reduce((acc, head) => acc + head.balance, 0);
    const totalPaid = totalFees - totalBalance;

    let dueDate = new Date();
    if (currentStudent.id === 'S003') { 
        dueDate.setDate(dueDate.getDate() - 30);
    } else {
        dueDate.setMonth(dueDate.getMonth() + 2);
    }

    return {
        studentId: currentStudent.id,
        totalFees,
        totalPaid,
        totalBalance,
        feeBreakdown,
        status: 'Pending',
        dueDate: dueDate.toISOString().split('T')[0],
        paymentHistory,
    };
}

const studentAttendanceCache = new Map<string, DailyAttendance[]>();

export function getStudentAttendanceForMonth(studentId: string, month: Date): DailyAttendance[] {
  const cacheKey = `${studentId}-${format(month, 'yyyy-MM')}`;
  if (studentAttendanceCache.has(cacheKey)) {
    return studentAttendanceCache.get(cacheKey)!;
  }

  const daysInMonth = eachDayOfInterval({
    start: new Date(month.getFullYear(), month.getMonth(), 1),
    end: new Date(month.getFullYear(), month.getMonth(), getDaysInMonth(month)),
  });

  const attendance: DailyAttendance[] = daysInMonth.map(day => {
    let status: AttendanceStatus;
    
    const dayOfMonth = day.getDate();
    const studentIdNum = parseInt(studentId.replace(/\D/g, ''), 10);

    if (isSunday(day)) {
      status = 'Holiday';
    } else if ((dayOfMonth + studentIdNum) % 15 === 0) { 
      status = 'Absent';
    } else {
      status = 'Present';
    }
    
    return {
      date: format(day, 'yyyy-MM-dd'),
      status: status,
    };
  });
  
  studentAttendanceCache.set(cacheKey, attendance);
  return attendance;
}

export const { students: mockStudents, teachers: mockTeachers, admins: mockAdmins, staff: mockStaff, notices: mockNotices, events: mockEvents, reportedIssues: mockReportedIssues, academicHistory: mockAcademicHistory, studentMarks: mockStudentMarks, quizzes: mockQuizzes, classes: mockClasses, timetables: mockTimetables, roles: mockRoles } = getMockData();

    
