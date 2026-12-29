'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Plus, RotateCcw } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button, Input, DataTable, Badge, Modal, Tabs, useToast } from '@/components/ui';
import { INITIAL_LIBRARY_BOOKS } from '@/services/adminService';
import { STAFF_LIBRARY_RECORDS } from '@/services/staffService';

export default function AdminLibraryPage() {
  const t = useTranslations('adminModules.library');
  const { toast } = useToast();
  const [books, setBooks] = useState(INITIAL_LIBRARY_BOOKS);
  const [issues, setIssues] = useState(STAFF_LIBRARY_RECORDS);
  const [bookModal, setBookModal] = useState(false);
  const [issueModal, setIssueModal] = useState(false);
  const [bookForm, setBookForm] = useState({ title: '', author: '', category: 'General', copies: '5 / 5' });
  const [issueForm, setIssueForm] = useState({ book: '', student: '', dueDate: '2027-01-10' });

  const handleAddBook = (e) => {
    e.preventDefault();
    if (!bookForm.title.trim()) return;
    setBooks((prev) => [{ id: `BK-${300 + books.length}`, ...bookForm, status: 'Available' }, ...prev]);
    setBookModal(false);
    setBookForm({ title: '', author: '', category: 'General', copies: '5 / 5' });
    toast({ title: 'Book added to catalog', variant: 'success' });
  };

  const handleIssue = (e) => {
    e.preventDefault();
    if (!issueForm.book.trim() || !issueForm.student.trim()) return;
    setIssues((prev) => [
      { id: `ISS-0${issues.length + 1}`, ...issueForm, issuedDate: '2026-12-29', status: 'Issued' },
      ...prev,
    ]);
    setIssueModal(false);
    setIssueForm({ book: '', student: '', dueDate: '2027-01-10' });
    toast({ title: 'Book issued', variant: 'success' });
  };

  const handleReturn = (id) => {
    setIssues((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'Returned' } : r)));
    toast({ title: 'Book marked as returned', variant: 'success' });
  };

  const bookColumns = [
    { key: 'id', label: 'Book ID' },
    { key: 'title', label: 'Title' },
    { key: 'author', label: 'Author' },
    { key: 'category', label: 'Category' },
    { key: 'copies', label: 'Copies' },
    { key: 'status', label: 'Status', render: (row) => <Badge variant="success">{row.status}</Badge> },
  ];

  const issueColumns = [
    { key: 'id', label: 'Issue ID' },
    { key: 'book', label: 'Book Title' },
    { key: 'student', label: 'Student' },
    { key: 'dueDate', label: 'Due Date' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <Badge variant={row.status === 'Returned' ? 'success' : 'primary'}>{row.status}</Badge>,
    },
    {
      key: 'actions',
      label: 'Action',
      render: (row) =>
        row.status === 'Issued' ? (
          <Button variant="outline" size="sm" onClick={() => handleReturn(row.id)}>
            <RotateCcw className="h-4 w-4" />
            {t('returnBook')}
          </Button>
        ) : (
          <span className="text-xs text-muted-foreground">Returned</span>
        ),
    },
  ];

  const tabItems = [
    { value: 'catalog', label: t('catalogTab'), content: <DataTable columns={bookColumns} data={books} /> },
    { value: 'issues', label: t('issueTab'), content: <DataTable columns={issueColumns} data={issues} /> },
  ];

  return (
    <AppShell role="admin">
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">{t('title')}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{t('subtitle')}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => setIssueModal(true)}>
              <Plus className="h-4 w-4" />
              {t('issueBook')}
            </Button>
            <Button onClick={() => setBookModal(true)}>
              <Plus className="h-4 w-4" />
              {t('addBook')}
            </Button>
          </div>
        </div>

        <Tabs items={tabItems} defaultValue="catalog" />
      </div>

      <Modal open={bookModal} onClose={() => setBookModal(false)} title={t('addBook')}>
        <form onSubmit={handleAddBook} className="space-y-4">
          <Input label="Book Title" required value={bookForm.title} onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })} />
          <Input label="Author" required value={bookForm.author} onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })} />
          <Input label="Category" value={bookForm.category} onChange={(e) => setBookForm({ ...bookForm, category: e.target.value })} />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setBookModal(false)}>Cancel</Button>
            <Button type="submit">{t('addBook')}</Button>
          </div>
        </form>
      </Modal>

      <Modal open={issueModal} onClose={() => setIssueModal(false)} title={t('issueBook')}>
        <form onSubmit={handleIssue} className="space-y-4">
          <Input label="Book Title" required value={issueForm.book} onChange={(e) => setIssueForm({ ...issueForm, book: e.target.value })} />
          <Input label="Student Name & Class" required value={issueForm.student} onChange={(e) => setIssueForm({ ...issueForm, student: e.target.value })} />
          <Input label="Due Date" type="date" value={issueForm.dueDate} onChange={(e) => setIssueForm({ ...issueForm, dueDate: e.target.value })} />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setIssueModal(false)}>Cancel</Button>
            <Button type="submit">{t('issueBook')}</Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
