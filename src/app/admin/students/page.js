'use client';

import { useEffect, useMemo, useState } from 'react';
import { Plus, Search, Eye, Pencil } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import {
  Button,
  Input,
  Select,
  DataTable,
  Badge,
  Modal,
  Drawer,
  Card,
  CardContent,
  useToast,
} from '@/components/ui';
import { INITIAL_STUDENTS } from '@/services/adminService';
import { AdminAvatarField } from '@/components/admin/AdminAvatarField';

const EMPTY_FORM = {
  name: '',
  rollNo: '',
  className: 'Class 10',
  section: 'A',
  parentName: '',
  phone: '',
  gender: 'Male',
  dob: '',
  address: '',
  avatarUrl: '',
  status: 'Active',
};

export default function StudentsPage() {
  const { toast } = useToast();
  const [students, setStudents] = useState(INITIAL_STUDENTS);
  const [classes, setClasses] = useState([]);
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editingDbId, setEditingDbId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [createdCreds, setCreatedCreds] = useState(null);

  useEffect(() => {
    fetch('/api/students')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.items?.length) {
          setStudents(
            data.items.map((s) => ({
              id: s.studentCode || s._id,
              _id: s._id,
              rollNo: s.rollNo || '-',
              name: s.name,
              className: s.className || 'Class 10',
              section: s.section || 'A',
              parentName: s.parentId?.name || '-',
              phone: s.phone || s.parentId?.phone || '-',
              gender: s.gender,
              dob: s.dob,
              address: s.address,
              avatarUrl: s.avatarUrl || '',
              status: s.status,
            }))
          );
        }
      })
      .catch(() => {});

    fetch('/api/classes')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.items?.length) setClasses(data.items);
      })
      .catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    return students.filter((s) => {
      const matchesSearch =
        !search ||
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.id.toLowerCase().includes(search.toLowerCase()) ||
        s.parentName.toLowerCase().includes(search.toLowerCase());
      const matchesClass = !classFilter || s.className === classFilter;
      const matchesStatus = !statusFilter || s.status === statusFilter;
      return matchesSearch && matchesClass && matchesStatus;
    });
  }, [students, search, classFilter, statusFilter]);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormOpen(true);
  };

  const openEdit = (student) => {
    setEditingId(student.id);
    setEditingDbId(student._id || null);
    setForm({
      name: student.name,
      rollNo: student.rollNo,
      className: student.className,
      section: student.section,
      parentName: student.parentName,
      phone: student.phone,
      gender: student.gender || 'Male',
      dob: student.dob || '',
      address: student.address || '',
      avatarUrl: student.avatarUrl || '',
      status: student.status,
    });
    setFormOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    if (editingId) {
      if (editingDbId) {
        await fetch(`/api/students/${editingDbId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: form.name,
            gender: form.gender,
            dob: form.dob,
            phone: form.phone,
            address: form.address,
            avatarUrl: form.avatarUrl,
            status: form.status,
          }),
        });
      }
      setStudents((prev) =>
        prev.map((s) => (s.id === editingId ? { ...s, ...form } : s))
      );
      toast({ title: 'Student updated', variant: 'success' });
      setFormOpen(false);
      return;
    }

    const matchedClass = classes.find((c) => c.name === form.className) || classes[0];
    if (matchedClass) {
      const res = await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          gender: form.gender || 'Male',
          dob: form.dob || '',
          phone: form.phone || '9876543210',
          address: form.address || '',
          classId: matchedClass._id,
          section: form.section || 'A',
          rollNo: form.rollNo || '',
          parentName: form.parentName || 'Parent',
          parentPhone: form.phone || '9876543210',
          status: form.status || 'Active',
        }),
      });
      if (res.ok) {
        const result = await res.json();
        const s = result.student || result;
        setStudents((prev) => [
          {
            id: s.studentCode || s._id,
            _id: s._id,
            rollNo: form.rollNo || '-',
            name: s.name,
            className: form.className,
            section: form.section,
            parentName: form.parentName,
            phone: form.phone,
            avatarUrl: s.avatarUrl || form.avatarUrl || '',
            status: s.status || 'Active',
          },
          ...prev,
        ]);
        if (result.credentials) {
          setCreatedCreds(result.credentials);
        }
        toast({ title: 'Student & login created', variant: 'success' });
        setFormOpen(false);
        return;
      }
    }

    const nextId = `STU-${1001 + students.length}`;
    setStudents((prev) => [{ id: nextId, ...form }, ...prev]);
    toast({ title: 'Student added', variant: 'success' });
    setFormOpen(false);
  };

  const columns = [
    { key: 'id', label: 'ID' },
    {
      key: 'name',
      label: 'Student Name',
      render: (row) => (
        <div className="flex items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={row.avatarUrl || '/images/default-avatar.svg'}
            alt={row.name}
            className="h-8 w-8 shrink-0 rounded-full border border-border object-cover"
          />
          <span className="font-medium text-foreground">{row.name}</span>
        </div>
      ),
    },
    {
      key: 'className',
      label: 'Class',
      render: (row) => `${row.className} - ${row.section}`,
    },
    { key: 'parentName', label: 'Parent' },
    { key: 'phone', label: 'Phone' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Badge variant={row.status === 'Active' ? 'success' : 'default'}>
          {row.status}
        </Badge>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex items-center justify-end gap-1 md:justify-start">
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedStudent(row);
            }}
            aria-label="View profile"
          >
            <Eye className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              openEdit(row);
            }}
            aria-label="Edit student"
          >
            <Pencil className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <AppShell role="admin">
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Students
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage student records, class assignments, and profiles
            </p>
          </div>
          <Button onClick={openAdd}>
            <Plus className="h-4 w-4" />
            Add Student
          </Button>
        </div>

        <Card>
          <CardContent className="pt-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="relative">
                <Input
                  placeholder="Search by name, ID, or parent..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  rightSlot={<Search className="mr-2 h-4 w-4 text-muted-foreground" />}
                />
              </div>
              <Select
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                options={[
                  { value: '', label: 'All Classes' },
                  { value: 'Class 10', label: 'Class 10' },
                  { value: 'Class 9', label: 'Class 9' },
                  { value: 'Class 8', label: 'Class 8' },
                ]}
              />
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                options={[
                  { value: '', label: 'All Statuses' },
                  { value: 'Active', label: 'Active' },
                  { value: 'Inactive', label: 'Inactive' },
                ]}
              />
            </div>
          </CardContent>
        </Card>

        <DataTable
          columns={columns}
          data={filtered}
          onRowClick={(row) => setSelectedStudent(row)}
          emptyTitle="No students found"
          emptyDescription="Try adjusting your search or filter criteria."
        />
      </div>

      {/* Add / Edit Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingId ? 'Edit Student' : 'Add Student'}
      >
        <form id="student-form" onSubmit={handleSave} className="space-y-4">
          <AdminAvatarField
            value={form.avatarUrl}
            onChange={(url) => setForm({ ...form, avatarUrl: url })}
          />
          <Input
            label="Full Name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Class"
              value={form.className}
              onChange={(e) => setForm({ ...form, className: e.target.value })}
              options={[
                { value: 'Class 10', label: 'Class 10' },
                { value: 'Class 9', label: 'Class 9' },
                { value: 'Class 8', label: 'Class 8' },
              ]}
            />
            <Select
              label="Section"
              value={form.section}
              onChange={(e) => setForm({ ...form, section: e.target.value })}
              options={[
                { value: 'A', label: 'Section A' },
                { value: 'B', label: 'Section B' },
              ]}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Roll No"
              value={form.rollNo}
              onChange={(e) => setForm({ ...form, rollNo: e.target.value })}
            />
            <Select
              label="Status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              options={[
                { value: 'Active', label: 'Active' },
                { value: 'Inactive', label: 'Inactive' },
              ]}
            />
          </div>
          <Input
            label="Parent / Guardian Name"
            value={form.parentName}
            onChange={(e) => setForm({ ...form, parentName: e.target.value })}
          />
          <Input
            label="Phone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <Input
            label="Address"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Student</Button>
          </div>
        </form>
      </Modal>

      {/* Profile Drawer */}
      <Drawer
        open={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
        title="Student Profile"
        position="right"
      >
        {selectedStudent && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <h3 className="text-lg font-bold text-foreground">
                  {selectedStudent.name}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {selectedStudent.id} • Roll #{selectedStudent.rollNo}
                </p>
              </div>
              <Badge
                variant={selectedStudent.status === 'Active' ? 'success' : 'default'}
              >
                {selectedStudent.status}
              </Badge>
            </div>

            <dl className="space-y-3 text-sm">
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">Class & Section</dt>
                <dd className="font-medium text-foreground">
                  {selectedStudent.className} - {selectedStudent.section}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">Parent</dt>
                <dd className="font-medium text-foreground">
                  {selectedStudent.parentName}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">Phone</dt>
                <dd className="font-medium text-foreground">
                  {selectedStudent.phone}
                </dd>
              </div>
              {selectedStudent.gender && (
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">Gender</dt>
                  <dd className="font-medium text-foreground">
                    {selectedStudent.gender}
                  </dd>
                </div>
              )}
              {selectedStudent.dob && (
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">Date of Birth</dt>
                  <dd className="font-medium text-foreground">
                    {selectedStudent.dob}
                  </dd>
                </div>
              )}
              {selectedStudent.address && (
                <div className="space-y-1 pt-1">
                  <dt className="text-muted-foreground">Address</dt>
                  <dd className="font-medium text-foreground">
                    {selectedStudent.address}
                  </dd>
                </div>
              )}
            </dl>

            <div className="pt-4">
              <Button
                className="w-full"
                variant="outline"
                onClick={() => {
                  const current = selectedStudent;
                  setSelectedStudent(null);
                  openEdit(current);
                }}
              >
                <Pencil className="h-4 w-4" />
                Edit Student
              </Button>
            </div>
          </div>
        )}
      </Drawer>

      <Modal
        open={Boolean(createdCreds)}
        onClose={() => setCreatedCreds(null)}
        title="Generated Login Credentials"
      >
        {createdCreds && (
          <div className="space-y-3 text-sm">
            <div className="rounded-lg border border-border bg-surface-muted p-3">
              <p className="font-semibold text-foreground">Student Login</p>
              <p>Login ID: <span className="font-mono font-bold">{createdCreds.studentLoginId}</span></p>
              <p>Temporary Password: <span className="font-mono font-bold">{createdCreds.studentTemporaryPassword}</span></p>
            </div>
            {createdCreds.parentLoginId && (
              <div className="rounded-lg border border-border bg-surface-muted p-3">
                <p className="font-semibold text-foreground">Parent Login</p>
                <p>Login ID: <span className="font-mono font-bold">{createdCreds.parentLoginId}</span></p>
                <p>Temporary Password: <span className="font-mono font-bold">{createdCreds.parentTemporaryPassword}</span></p>
              </div>
            )}
            <div className="flex justify-end pt-2">
              <Button onClick={() => setCreatedCreds(null)}>Done</Button>
            </div>
          </div>
        )}
      </Modal>
    </AppShell>
  );
}
