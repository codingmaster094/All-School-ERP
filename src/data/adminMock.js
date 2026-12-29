export const ADMIN_DASHBOARD_STATS = {
  totalStudents: '1,248',
  todayAttendance: '94.2%',
  feeCollection: '₹18,45,000',
  pendingDues: '₹2,15,400',
};

export const INITIAL_STUDENTS = [
  {
    id: 'STU-1001',
    rollNo: '01',
    name: 'Aarav Sharma',
    className: 'Class 10',
    section: 'A',
    parentName: 'Rajesh Sharma',
    phone: '+91 98765 43210',
    gender: 'Male',
    dob: '2011-05-14',
    address: '12, Shanti Nagar, Ahmedabad',
    status: 'Active',
  },
  {
    id: 'STU-1002',
    rollNo: '02',
    name: 'Priya Patel',
    className: 'Class 10',
    section: 'A',
    parentName: 'Mahesh Patel',
    phone: '+91 98765 43211',
    gender: 'Female',
    dob: '2011-08-22',
    address: '45, Navrangpura, Ahmedabad',
    status: 'Active',
  },
  {
    id: 'STU-1003',
    rollNo: '05',
    name: 'Rohan Deshmukh',
    className: 'Class 9',
    section: 'B',
    parentName: 'Suresh Deshmukh',
    phone: '+91 98230 11223',
    gender: 'Male',
    dob: '2012-02-10',
    address: '8, Kothrud, Pune',
    status: 'Active',
  },
  {
    id: 'STU-1004',
    rollNo: '11',
    name: 'Ananya Verma',
    className: 'Class 8',
    section: 'A',
    parentName: 'Vikram Verma',
    phone: '+91 98111 22334',
    gender: 'Female',
    dob: '2013-11-03',
    address: '21, Malviya Nagar, Jaipur',
    status: 'Inactive',
  },
  {
    id: 'STU-1005',
    rollNo: '14',
    name: 'Kabir Mehta',
    className: 'Class 10',
    section: 'B',
    parentName: 'Nitin Mehta',
    phone: '+91 97654 88990',
    gender: 'Male',
    dob: '2011-01-27',
    address: '304, Satellite Road, Ahmedabad',
    status: 'Active',
  },
];

export const INITIAL_ADMISSIONS = [
  {
    id: 'ADM-2026-01',
    applicantName: 'Diya Joshi',
    classApplied: 'Class 6',
    parentName: 'Prakash Joshi',
    phone: '+91 98980 12345',
    appliedDate: '2026-12-26',
    status: 'Pending',
  },
  {
    id: 'ADM-2026-02',
    applicantName: 'Vivaan Kulkarni',
    classApplied: 'Class 1',
    parentName: 'Anil Kulkarni',
    phone: '+91 98220 54321',
    appliedDate: '2026-12-25',
    status: 'Approved',
  },
  {
    id: 'ADM-2026-03',
    applicantName: 'Ishita Nair',
    classApplied: 'Class 9',
    parentName: 'Ramesh Nair',
    phone: '+91 98450 67890',
    appliedDate: '2026-12-24',
    status: 'Review',
  },
];

export const INITIAL_PARENTS = [
  {
    id: 'PAR-01',
    name: 'Rajesh Sharma',
    phone: '+91 98765 43210',
    email: 'rajesh.sharma@example.com',
    students: 'Aarav Sharma (10-A)',
    status: 'Active',
  },
  {
    id: 'PAR-02',
    name: 'Mahesh Patel',
    phone: '+91 98765 43211',
    email: 'mahesh.patel@example.com',
    students: 'Priya Patel (10-A)',
    status: 'Active',
  },
  {
    id: 'PAR-03',
    name: 'Suresh Deshmukh',
    phone: '+91 98230 11223',
    email: 'suresh.d@example.com',
    students: 'Rohan Deshmukh (9-B)',
    status: 'Active',
  },
];

export const INITIAL_TEACHERS = [
  {
    id: 'TCH-101',
    name: 'Meera Iyer',
    subject: 'Mathematics',
    classes: 'Class 9, Class 10',
    phone: '+91 98700 11122',
    email: 'meera.iyer@vidyaerp.edu',
    status: 'Active',
  },
  {
    id: 'TCH-102',
    name: 'Arjun Nair',
    subject: 'Science',
    classes: 'Class 8, Class 9',
    phone: '+91 98700 33344',
    email: 'arjun.nair@vidyaerp.edu',
    status: 'Active',
  },
  {
    id: 'TCH-103',
    name: 'Kavita Desai',
    subject: 'English',
    classes: 'Class 10',
    phone: '+91 98700 55566',
    email: 'kavita.desai@vidyaerp.edu',
    status: 'On Leave',
  },
];

export const INITIAL_STAFF = [
  {
    id: 'STF-201',
    name: 'Ramesh Yadav',
    role: 'Accountant',
    department: 'Finance',
    phone: '+91 98100 10001',
    shift: 'Morning',
    status: 'Active',
  },
  {
    id: 'STF-202',
    name: 'Sunita Pawar',
    role: 'Librarian',
    department: 'Library',
    phone: '+91 98100 10002',
    shift: 'Morning',
    status: 'Active',
  },
  {
    id: 'STF-203',
    name: 'Mahesh Solanki',
    role: 'Transport Coordinator',
    department: 'Transport',
    phone: '+91 98100 10003',
    shift: 'Full Day',
    status: 'Active',
  },
];

export const INITIAL_CLASSES = [
  {
    id: 'CLS-10A',
    className: 'Class 10',
    section: 'A',
    classTeacher: 'Meera Iyer',
    studentsCount: 42,
    capacity: 45,
    room: 'Room 201',
  },
  {
    id: 'CLS-10B',
    className: 'Class 10',
    section: 'B',
    classTeacher: 'Kavita Desai',
    studentsCount: 40,
    capacity: 45,
    room: 'Room 202',
  },
  {
    id: 'CLS-9B',
    className: 'Class 9',
    section: 'B',
    classTeacher: 'Arjun Nair',
    studentsCount: 38,
    capacity: 40,
    room: 'Room 105',
  },
];

export const ADMIN_TIMETABLE = {
  Mon: [
    { time: '08:30 - 09:15', subject: 'Mathematics', teacher: 'Meera Iyer', room: 'Room 201' },
    { time: '09:20 - 10:05', subject: 'Science', teacher: 'Arjun Nair', room: 'Room 201' },
    { time: '10:30 - 11:15', subject: 'English', teacher: 'Kavita Desai', room: 'Room 201' },
  ],
  Tue: [
    { time: '08:30 - 09:15', subject: 'Social Studies', teacher: 'S. Verma', room: 'Room 201' },
    { time: '09:20 - 10:05', subject: 'Mathematics', teacher: 'Meera Iyer', room: 'Room 201' },
  ],
  Wed: [
    { time: '08:30 - 09:15', subject: 'Science', teacher: 'Arjun Nair', room: 'Lab 1' },
    { time: '10:30 - 11:15', subject: 'English', teacher: 'Kavita Desai', room: 'Room 201' },
  ],
  Thu: [
    { time: '08:30 - 09:15', subject: 'Mathematics', teacher: 'Meera Iyer', room: 'Room 201' },
    { time: '09:20 - 10:05', subject: 'Hindi', teacher: 'R. Joshi', room: 'Room 201' },
  ],
  Fri: [
    { time: '08:30 - 09:15', subject: 'Computer Science', teacher: 'P. Shah', room: 'CS Lab' },
    { time: '10:30 - 11:15', subject: 'Mathematics', teacher: 'Meera Iyer', room: 'Room 201' },
  ],
};

export const ADMIN_ATTENDANCE_SUMMARY = [
  { id: 'ATT-10A', className: 'Class 10 - A', total: 42, present: 40, absent: 2, rate: '95.2%' },
  { id: 'ATT-10B', className: 'Class 10 - B', total: 40, present: 37, absent: 3, rate: '92.5%' },
  { id: 'ATT-9B', className: 'Class 9 - B', total: 38, present: 36, absent: 2, rate: '94.7%' },
];

export const INITIAL_ADMIN_FEES = [
  { id: 'INV-2026-01', student: 'Aarav Sharma (10-A)', title: 'Term 4 Tuition Fee', amount: '₹12,500', dueDate: '2027-01-15', status: 'Paid' },
  { id: 'INV-2026-02', student: 'Priya Patel (10-A)', title: 'Term 4 Tuition Fee', amount: '₹12,500', dueDate: '2027-01-15', status: 'Pending' },
  { id: 'INV-2026-03', student: 'Rohan Deshmukh (9-B)', title: 'Transport Fee Q4', amount: '₹4,500', dueDate: '2027-01-10', status: 'Pending' },
];

export const INITIAL_EXAMS = [
  { id: 'EXM-01', name: 'Unit Test 3', classes: 'Class 8 - 10', startDate: '2027-01-12', endDate: '2027-01-18', status: 'Scheduled' },
  { id: 'EXM-02', name: 'Half Yearly Exam', classes: 'All Classes', startDate: '2026-10-10', endDate: '2026-10-20', status: 'Published' },
];

export const INITIAL_ADMIN_NOTICES = [
  { id: 'NOT-01', title: 'Winter Vacation Schedule', date: '2026-12-24', audience: 'All', summary: 'School will remain closed from Jan 1 to Jan 5.' },
  { id: 'NOT-02', title: 'Unit Test-3 Marks Submission', date: '2026-12-28', audience: 'Teachers', summary: 'Submit Unit Test-3 marks by Friday 5:00 PM.' },
];

export const INITIAL_ADMIN_LEAVES = [
  { id: 'ALV-01', applicant: 'Kavita Desai (Teacher)', type: 'Casual Leave', from: '2026-12-30', to: '2026-12-31', reason: 'Family event', status: 'Pending' },
  { id: 'ALV-02', applicant: 'Ramesh Yadav (Staff)', type: 'Sick Leave', from: '2026-12-18', to: '2026-12-18', reason: 'Medical checkup', status: 'Approved' },
];

export const INITIAL_LIBRARY_BOOKS = [
  { id: 'BK-104', title: 'Concepts of Physics Vol. 1', author: 'H.C. Verma', category: 'Science', copies: '12 / 15', status: 'Available' },
  { id: 'BK-219', title: 'Mathematics for Class 10', author: 'R.D. Sharma', category: 'Mathematics', copies: '8 / 10', status: 'Available' },
];

export const INITIAL_TRANSPORT_ROUTES = [
  { id: 'RT-01', route: 'Route 1 — Navrangpura', bus: 'GJ-01-AB-1101', driver: 'Suresh Patel', students: 36, status: 'Active' },
  { id: 'RT-04', route: 'Route 4 — Satellite', bus: 'GJ-01-AB-4521', driver: 'Kishorebhai Patel', students: 42, status: 'Active' },
];

export const INITIAL_PAYROLL = [
  { id: 'PR-01', name: 'Meera Iyer', role: 'Teacher', month: 'December 2026', netPay: '₹53,800', status: 'Paid' },
  { id: 'PR-02', name: 'Arjun Nair', role: 'Teacher', month: 'December 2026', netPay: '₹51,200', status: 'Pending' },
  { id: 'PR-03', name: 'Ramesh Yadav', role: 'Accountant', month: 'December 2026', netPay: '₹32,900', status: 'Paid' },
];
