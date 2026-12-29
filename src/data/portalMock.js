export const STUDENT_PROFILE = {
  id: 'STU-1001',
  name: 'Aarav Sharma',
  className: 'Class 10',
  section: 'A',
  rollNo: '01',
  parentName: 'Rajesh Sharma',
  phone: '+91 98765 43210',
  dob: '2011-05-14',
  address: '12, Shanti Nagar, Ahmedabad',
};

export const PARENT_PROFILE = {
  id: 'PAR-01',
  name: 'Rajesh Sharma',
  phone: '+91 98765 43210',
  email: 'rajesh.sharma@example.com',
  address: '12, Shanti Nagar, Ahmedabad',
};

export const PARENT_CHILDREN = [
  {
    id: 'STU-1001',
    name: 'Aarav Sharma',
    className: 'Class 10 - A',
    attendancePct: '95%',
    pendingHomework: '2',
    publishedResults: '2',
    pendingFees: '₹0',
  },
  {
    id: 'STU-1009',
    name: 'Diya Sharma',
    className: 'Class 6 - B',
    attendancePct: '92%',
    pendingHomework: '1',
    publishedResults: '2',
    pendingFees: '₹12,500',
  },
];

export const MONTHLY_ATTENDANCE_DEC = [
  { day: 1, status: 'Present' },
  { day: 2, status: 'Present' },
  { day: 3, status: 'Present' },
  { day: 4, status: 'Absent' },
  { day: 5, status: 'Present' },
  { day: 6, status: 'Holiday' },
  { day: 7, status: 'Holiday' },
  { day: 8, status: 'Present' },
  { day: 9, status: 'Present' },
  { day: 10, status: 'Late' },
  { day: 11, status: 'Present' },
  { day: 12, status: 'Present' },
  { day: 13, status: 'Holiday' },
  { day: 14, status: 'Holiday' },
  { day: 15, status: 'Present' },
  { day: 16, status: 'Present' },
  { day: 17, status: 'Present' },
  { day: 18, status: 'Present' },
  { day: 19, status: 'Present' },
  { day: 20, status: 'Holiday' },
  { day: 21, status: 'Holiday' },
  { day: 22, status: 'Present' },
  { day: 23, status: 'Present' },
  { day: 24, status: 'Present' },
  { day: 25, status: 'Holiday' },
  { day: 26, status: 'Present' },
  { day: 27, status: 'Holiday' },
  { day: 28, status: 'Holiday' },
  { day: 29, status: 'Present' },
];

export const STUDENT_TIMETABLE = {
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

export const PORTAL_HOMEWORK = [
  { id: 'HW-01', subject: 'Mathematics', title: 'Quadratic Equations — Ex 4.2', dueDate: '2026-12-30', status: 'Pending' },
  { id: 'HW-02', subject: 'Science', title: 'Light Reflection Lab Report', dueDate: '2026-12-31', status: 'Pending' },
  { id: 'HW-03', subject: 'English', title: 'Essay on Renewable Energy', dueDate: '2026-12-27', status: 'Submitted' },
];

export const PUBLISHED_RESULTS = [
  { id: 'RES-01', exam: 'Half Yearly Exam', subject: 'Mathematics', marks: '92 / 100', grade: 'A+', status: 'Published' },
  { id: 'RES-02', exam: 'Half Yearly Exam', subject: 'Science', marks: '88 / 100', grade: 'A', status: 'Published' },
  { id: 'RES-03', exam: 'Half Yearly Exam', subject: 'English', marks: '85 / 100', grade: 'A', status: 'Published' },
];

export const PORTAL_FEES = [
  { id: 'INV-2026-Q3', title: 'Term 3 Tuition Fee', dueDate: '2026-12-15', amount: '₹12,500', status: 'Paid' },
  { id: 'INV-2026-Q4', title: 'Term 4 Tuition Fee', dueDate: '2027-01-15', amount: '₹12,500', status: 'Due' },
];

export const LIBRARY_BOOKS = [
  { id: 'BK-104', title: 'Concepts of Physics Vol. 1', author: 'H.C. Verma', issuedDate: '2026-12-18', dueDate: '2027-01-02', status: 'Issued' },
  { id: 'BK-219', title: 'Mathematics for Class 10', author: 'R.D. Sharma', issuedDate: '2026-12-10', dueDate: '2026-12-25', status: 'Returned' },
];

export const TRANSPORT_INFO = {
  route: 'Route 4 — Satellite to School',
  busNumber: 'GJ-01-AB-4521',
  driverName: 'Kishorebhai Patel',
  driverPhone: '+91 98250 99887',
  pickupStop: 'Shanti Nagar Cross Road',
  pickupTime: '07:45 AM',
  dropTime: '02:30 PM',
};

export const PORTAL_NOTICES = [
  { id: 'NOT-01', title: 'Winter Vacation Schedule', date: '2026-12-24', audience: 'All Students & Parents', summary: 'School will remain closed from Jan 1 to Jan 5.' },
  { id: 'NOT-02', title: 'Annual Sports Day', date: '2026-12-20', audience: 'All Students', summary: 'Registrations for track & field events are open.' },
];
