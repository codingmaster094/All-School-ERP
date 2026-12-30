'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Plus, RotateCcw } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button, Input, DataTable, Badge, Modal, Tabs, useToast } from '@/components/ui';

export default function AdminLibraryPage() {
  const t = useTranslations('adminModules.library');
  const { toast } = useToast();
  const [books, setBooks] = useState([]);
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookModal, setBookModal] = useState(false);
  const [bookForm, setBookForm] = useState({ title: '', author: '', category: 'General', totalCopies: '5' });

  useEffect(() => {
    Promise.all([
      fetch('/api/library/books').then((r) => (r.ok ? r.json() : { items: [] })),
      fetch('/api/library/issues').then((r) => (r.ok ? r.json() : { items: [] })),
    ])
      .then(([bData, iData]) => {
        if (Array.isArray(bData.items)) {
          setBooks(
            bData.items.map((b) => ({
              id: b._id,
              title: b.title,
              author: b.author,
              category: b.category,
              copies: `${b.availableCopies} / ${b.totalCopies}`,
              status: b.availableCopies > 0 ? 'Available' : 'Out of Stock',
            }))
          );
        }
        if (Array.isArray(iData.items)) {
          setIssues(
            iData.items.map((i) => ({
              id: i._id,
              book: i.bookId?.title || '-',
              student: i.studentId?.name || '-',
              dueDate: i.dueDate,
              status: i.status,
            }))
          );
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleAddBook = async (e) => {
    e.preventDefault();
    if (!bookForm.title.trim()) return;
    const res = await fetch('/api/library/books', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: bookForm.title,
        author: bookForm.author,
        category: bookForm.category,
        totalCopies: Number(bookForm.totalCopies) || 5,
      }),
    });
    if (res.ok) {
      const b = await res.json();
      setBooks((prev) => [
        {
          id: b._id,
          title: b.title,
          author: b.author,
          category: b.category,
          copies: `${b.availableCopies} / ${b.totalCopies}`,
          status: 'Available',
        },
        ...prev,
      ]);
      setBookModal(false);
      setBookForm({ title: '', author: '', category: 'General', totalCopies: '5' });
      toast({ title: 'Book added to catalog', variant: 'success' });
    }
  };

  const handleReturn = async (id) => {
    const res = await fetch(`/api/library/issues/${id}/return`, { method: 'POST' });
    if (res.ok) {
      setIssues((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'Returned' } : r)));
      toast({ title: 'Book marked as returned', variant: 'success' });
    }
  };

  const bookColumns = [
    { key: 'title', label: 'Title' },
    { key: 'author', label: 'Author' },
    { key: 'category', label: 'Category' },
    { key: 'copies', label: 'Copies' },
    { key: 'status', label: 'Status', render: (row) => <Badge variant="success">{row.status}</Badge> },
  ];

  const issueColumns = [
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
    { value: 'catalog', label: t('catalogTab'), content: <DataTable columns={bookColumns} data={books} loading={loading} /> },
    { value: 'issues', label: t('issueTab'), content: <DataTable columns={issueColumns} data={issues} loading={loading} /> },
  ];

  return (
    <AppShell role="admin">
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">{t('title')}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{t('subtitle')}</p>
          </div>
          <Button onClick={() => setBookModal(true)}>
            <Plus className="h-4 w-4" />
            {t('addBook')}
          </Button>
        </div>

        <Tabs items={tabItems} defaultValue="catalog" />
      </div>

      <Modal open={bookModal} onClose={() => setBookModal(false)} title={t('addBook')}>
        <form onSubmit={handleAddBook} className="space-y-4">
          <Input label="Book Title" required value={bookForm.title} onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })} />
          <Input label="Author" required value={bookForm.author} onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })} />
          <Input label="Category" value={bookForm.category} onChange={(e) => setBookForm({ ...bookForm, category: e.target.value })} />
          <Input label="Total Copies" type="number" value={bookForm.totalCopies} onChange={(e) => setBookForm({ ...bookForm, totalCopies: e.target.value })} />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setBookModal(false)}>Cancel</Button>
            <Button type="submit">{t('addBook')}</Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
