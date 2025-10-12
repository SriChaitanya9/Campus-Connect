import type { Student, Teacher, Admin, Notice, Quiz, AcademicRecord, Staff, FeeRecord, Payment, FeeHead } from './types';

export let mockStudents: Student[] = [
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
      isBusOpted: false
    }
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
      isBusOpted: true
    }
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
      isBusOpted: true
    }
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
      isBusOpted: false
    }
  },
];

export let mockTeachers: Teacher[] = [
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

export let mockAdmins: Admin[] = [
  { id: 'A01', name: 'Principal Davis', avatar: 'https://picsum.photos/seed/a1/100/100', email: 'principal.davis@example.com' },
];

export let mockStaff: Staff[] = [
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
  { name: 'Class 8', sections: ['A'] },
  { name: 'Class 9', sections: ['A', 'B'] },
  { name: 'Class 10', sections: ['A', 'B', 'C'] },
];

export let mockFeeRecords: FeeRecord[] = mockStudents.map((student, index) => {
    let dueDate = new Date();
    const paymentHistory: Payment[] = [];

    const feeBreakdown: FeeHead[] = [];

    // All students have tuition
    const tuition: FeeHead = { name: 'Tuition', total: 40000, paid: 0, balance: 40000 };
    feeBreakdown.push(tuition);

    // Conditionally add other fees
    if (student.fees.isHostelOpted) {
        const hostel: FeeHead = { name: 'Hostel Fee', total: 15000, paid: 0, balance: 15000 };
        feeBreakdown.push(hostel);
    }
    if (student.fees.isBusOpted) {
        const bus: FeeHead = { name: 'Bus Fee', total: 5000, paid: 0, balance: 5000 };
        feeBreakdown.push(bus);
    }

    if (index % 3 === 0) { // Fully Paid
        feeBreakdown.forEach(head => {
            head.paid = head.total;
            head.balance = 0;
            paymentHistory.push({ id: `TRX${student.id}${head.name.replace(/\s/g, '')}1`, amount: head.total, date: new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString(), method: 'Online', for: head.name });
        });
        dueDate.setMonth(dueDate.getMonth() + 1); 
    } else if (index % 3 === 1) { // Partially Paid (only tuition)
        const tuitionFee = feeBreakdown.find(f => f.name === 'Tuition');
        if (tuitionFee) {
            tuitionFee.paid = tuitionFee.total / 2;
            tuitionFee.balance = tuitionFee.total - tuitionFee.paid;
            paymentHistory.push({ id: `TRX${student.id}T1`, amount: tuitionFee.paid, date: new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString(), method: 'Cash', for: 'Tuition'});
        }
        dueDate.setMonth(dueDate.getMonth() + 2);
    } else { // Overdue (partially paid tuition)
        const tuitionFee = feeBreakdown.find(f => f.name === 'Tuition');
         if (tuitionFee) {
            tuitionFee.paid = 10000;
            tuitionFee.balance = tuitionFee.total - tuitionFee.paid;
            paymentHistory.push({ id: `TRX${student.id}T1`, amount: tuitionFee.paid, date: new Date(new Date().setMonth(new Date().getMonth() - 2)).toISOString(), method: 'Online', for: 'Tuition' });
         }
        dueDate.setDate(dueDate.getDate() - 30); // 30 days ago
    }

    const totalFees = feeBreakdown.reduce((acc, head) => acc + head.total, 0);
    const totalPaid = feeBreakdown.reduce((acc, head) => acc + head.paid, 0);

    return {
        studentId: student.id,
        totalFees,
        totalPaid,
        totalBalance: totalFees - totalPaid,
        feeBreakdown,
        status: 'Pending', // This will be recalculated dynamically in the component
        dueDate: dueDate.toISOString().split('T')[0],
        paymentHistory,
    }
});
