'use client';

import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Input, DataTable, Badge, Card, CardContent } from '@/components/ui';

export default function ParentsPage() {
  const [parents, setParents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/api/parents')
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((data) => {
        if (Array.isArray(data.items)) {
          setParents(
            data.items.map((p) => ({
              id: p.parentCode || p._id,
              name: p.name,
              phone: p.phone,
              email: p.email || '-',
              students: (p.studentIds || []).map((s) => s.name).join(', ') || '-',
              status: p.status,
            }))
          );
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return parents.filter(
      (p) =>
        !search ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.students.toLowerCase().includes(search.toLowerCase()) ||
        p.phone.includes(search)
    );
  }, [parents, search]);

  const columns = [
    { key: 'id', label: 'ID' },
    {
      key: 'name',
      label: 'Parent Name',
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
    { key: 'phone', label: 'Phone' },
    { key: 'email', label: 'Email' },
    { key: 'students', label: 'Linked Student(s)' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <Badge variant="success">{row.status}</Badge>,
    },
  ];

  return (
    <AppShell role="admin">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Parents
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Directory of parents and linked student accounts
          </p>
        </div>

        <Card>
          <CardContent className="pt-5">
            <div className="max-w-md">
              <Input
                placeholder="Search by parent name, student, or phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                rightSlot={<Search className="mr-2 h-4 w-4 text-muted-foreground" />}
              />
            </div>
          </CardContent>
        </Card>

        <DataTable columns={columns} data={filtered} loading={loading} />
      </div>
    </AppShell>
  );
}
