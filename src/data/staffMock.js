export const STAFF_PROFILE = {
  id: 'STF-201',
  name: 'Ramesh Yadav',
  department: 'Administration',
  phone: '+91 98100 10001',
  email: 'ramesh.yadav@vidyaerp.edu',
  joiningDate: '2020-04-01',
  shift: 'Morning (08:00 AM - 04:00 PM)',
};

export const INITIAL_STAFF_LEAVES = [
  { id: 'SLV-01', type: 'Casual Leave', from: '2026-12-10', to: '2026-12-10', reason: 'Personal work', status: 'Approved' },
];

export const STAFF_PAYSLIPS = [
  { id: 'SPAY-2026-12', month: 'December 2026', gross: '₹35,000', deductions: '₹2,100', netPay: '₹32,900', status: 'Paid' },
  { id: 'SPAY-2026-11', month: 'November 2026', gross: '₹35,000', deductions: '₹2,100', netPay: '₹32,900', status: 'Paid' },
];

export const STAFF_FEE_INVOICES = [
  { id: 'INV-101', student: 'Aarav Sharma (10-A)', title: 'Term 4 Tuition Fee', amount: '₹12,500', status: 'Pending' },
  { id: 'INV-102', student: 'Priya Patel (10-A)', title: 'Term 4 Tuition Fee', amount: '₹12,500', status: 'Paid' },
  { id: 'INV-103', student: 'Rohan Deshmukh (9-B)', title: 'Transport Fee Q4', amount: '₹4,500', status: 'Pending' },
];

export const STAFF_LIBRARY_RECORDS = [
  { id: 'ISS-01', book: 'Concepts of Physics Vol. 1', student: 'Aarav Sharma (10-A)', issuedDate: '2026-12-18', dueDate: '2027-01-02', status: 'Issued' },
  { id: 'ISS-02', book: 'Mathematics for Class 10', student: 'Priya Patel (10-A)', issuedDate: '2026-12-10', dueDate: '2026-12-25', status: 'Returned' },
];

export const STAFF_ENQUIRIES = [
  { id: 'ENQ-01', studentName: 'Karan Malhotra', classApplied: 'Class 5', parentPhone: '+91 98200 11223', date: '2026-12-28', status: 'New' },
  { id: 'ENQ-02', studentName: 'Neha Singh', classApplied: 'Class 8', parentPhone: '+91 98200 44556', date: '2026-12-27', status: 'Follow-up' },
];

export const STAFF_TRANSPORT_ROUTES = [
  { id: 'RT-01', route: 'Route 1 — Navrangpura', bus: 'GJ-01-AB-1101', driver: 'Suresh Patel', students: 36, status: 'On Route' },
  { id: 'RT-04', route: 'Route 4 — Satellite', bus: 'GJ-01-AB-4521', driver: 'Kishorebhai Patel', students: 42, status: 'Parked' },
];
