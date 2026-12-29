export const TEACHER_PROFILE = {
  id: 'TCH-101',
  name: 'Meera Iyer',
  subject: 'Mathematics',
  qualification: 'M.Sc. Mathematics, B.Ed.',
  phone: '+91 98700 11122',
  email: 'meera.iyer@vidyaerp.edu',
  joiningDate: '2021-06-15',
  assignedClasses: 'Class 10-A, Class 10-B, Class 9-B',
};

export const TEACHER_DASHBOARD_STATS = {
  todayPeriods: '5',
  pendingAttendance: '1',
  homeworkDue: '3',
};

export const TODAY_PERIODS = [
  { id: 'P1', time: '08:30 - 09:15', className: 'Class 10 - A', subject: 'Mathematics', room: 'Room 201', status: 'Completed' },
  { id: 'P2', time: '09:20 - 10:05', className: 'Class 10 - B', subject: 'Mathematics', room: 'Room 202', status: 'Completed' },
  { id: 'P3', time: '10:30 - 11:15', className: 'Class 9 - B', subject: 'Mathematics', room: 'Room 105', status: 'Upcoming' },
  { id: 'P4', time: '11:20 - 12:05', className: 'Class 10 - A', subject: 'Remedial Math', room: 'Room 201', status: 'Upcoming' },
];

export const TEACHER_CLASSES = [
  { id: 'CLS-10A', className: 'Class 10', section: 'A', subject: 'Mathematics', studentsCount: 42, room: 'Room 201' },
  { id: 'CLS-10B', className: 'Class 10', section: 'B', subject: 'Mathematics', studentsCount: 40, room: 'Room 202' },
  { id: 'CLS-9B', className: 'Class 9', section: 'B', subject: 'Mathematics', studentsCount: 38, room: 'Room 105' },
];

export const ATTENDANCE_STUDENTS = [
  { id: 'STU-1001', rollNo: '01', name: 'Aarav Sharma', status: 'Present' },
  { id: 'STU-1002', rollNo: '02', name: 'Priya Patel', status: 'Present' },
  { id: 'STU-1003', rollNo: '03', name: 'Rohan Deshmukh', status: 'Absent' },
  { id: 'STU-1004', rollNo: '04', name: 'Ananya Verma', status: 'Present' },
  { id: 'STU-1005', rollNo: '05', name: 'Kabir Mehta', status: 'Late' },
  { id: 'STU-1006', rollNo: '06', name: 'Sneha Kulkarni', status: 'Present' },
];

export const INITIAL_HOMEWORK = [
  { id: 'HW-01', title: 'Quadratic Equations — Ex 4.2', className: 'Class 10 - A', dueDate: '2026-12-30', submissions: '34 / 42', status: 'Active' },
  { id: 'HW-02', title: 'Trigonometry Practice Sheet', className: 'Class 10 - B', dueDate: '2026-12-31', submissions: '28 / 40', status: 'Active' },
  { id: 'HW-03', title: 'Linear Equations Worksheet', className: 'Class 9 - B', dueDate: '2026-12-28', submissions: '38 / 38', status: 'Closed' },
];

export const INITIAL_MARKS_STUDENTS = [
  { id: 'STU-1001', rollNo: '01', name: 'Aarav Sharma', maxMarks: 50, obtained: '46' },
  { id: 'STU-1002', rollNo: '02', name: 'Priya Patel', maxMarks: 50, obtained: '48' },
  { id: 'STU-1003', rollNo: '03', name: 'Rohan Deshmukh', maxMarks: 50, obtained: '39' },
  { id: 'STU-1004', rollNo: '04', name: 'Ananya Verma', maxMarks: 50, obtained: '42' },
  { id: 'STU-1005', rollNo: '05', name: 'Kabir Mehta', maxMarks: 50, obtained: '44' },
];

export const TEACHER_TIMETABLE = {
  Mon: [
    { time: '08:30 - 09:15', className: 'Class 10 - A', subject: 'Mathematics', room: 'Room 201' },
    { time: '09:20 - 10:05', className: 'Class 10 - B', subject: 'Mathematics', room: 'Room 202' },
    { time: '11:20 - 12:05', className: 'Class 9 - B', subject: 'Mathematics', room: 'Room 105' },
  ],
  Tue: [
    { time: '08:30 - 09:15', className: 'Class 9 - B', subject: 'Mathematics', room: 'Room 105' },
    { time: '10:30 - 11:15', className: 'Class 10 - A', subject: 'Mathematics', room: 'Room 201' },
  ],
  Wed: [
    { time: '09:20 - 10:05', className: 'Class 10 - B', subject: 'Mathematics', room: 'Room 202' },
    { time: '11:20 - 12:05', className: 'Class 10 - A', subject: 'Remedial Math', room: 'Room 201' },
  ],
  Thu: [
    { time: '08:30 - 09:15', className: 'Class 10 - A', subject: 'Mathematics', room: 'Room 201' },
    { time: '10:30 - 11:15', className: 'Class 9 - B', subject: 'Mathematics', room: 'Room 105' },
  ],
  Fri: [
    { time: '08:30 - 09:15', className: 'Class 10 - B', subject: 'Mathematics', room: 'Room 202' },
    { time: '11:20 - 12:05', className: 'Class 10 - A', subject: 'Mathematics', room: 'Room 201' },
  ],
};

export const TEACHER_NOTICES = [
  { id: 'NOT-01', title: 'Unit Test-3 Marks Submission Deadline', date: '2026-12-28', audience: 'All Teachers', summary: 'Please submit Unit Test-3 marks by Friday 5:00 PM.' },
  { id: 'NOT-02', title: 'Winter Vacation Schedule', date: '2026-12-24', audience: 'All Staff & Students', summary: 'School will remain closed from Jan 1 to Jan 5.' },
];

export const INITIAL_TEACHER_LEAVES = [
  { id: 'LV-01', type: 'Casual Leave', from: '2026-12-12', to: '2026-12-12', days: 1, reason: 'Family function', status: 'Approved' },
  { id: 'LV-02', type: 'Sick Leave', from: '2026-11-18', to: '2026-11-19', days: 2, reason: 'Fever', status: 'Approved' },
];

export const TEACHER_PAYSLIPS = [
  { id: 'PAY-2026-12', month: 'December 2026', gross: '₹58,000', deductions: '₹4,200', netPay: '₹53,800', status: 'Paid' },
  { id: 'PAY-2026-11', month: 'November 2026', gross: '₹58,000', deductions: '₹4,200', netPay: '₹53,800', status: 'Paid' },
  { id: 'PAY-2026-10', month: 'October 2026', gross: '₹58,000', deductions: '₹4,200', netPay: '₹53,800', status: 'Paid' },
];
