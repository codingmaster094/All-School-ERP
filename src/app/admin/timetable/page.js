'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { AlertTriangle, Plus, Pencil } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import {
  Select,
  Tabs,
  DataTable,
  Card,
  CardContent,
  Button,
  Modal,
  Input,
  Badge,
  useToast,
} from '@/components/ui';

const INITIAL_SCHEDULES = {
  'Class 10 - A': {
    Mon: [
      { id: '1', time: '08:30 - 09:15', subject: 'Mathematics', teacher: 'Meera Iyer', room: 'Room 201' },
      { id: '2', time: '09:20 - 10:05', subject: 'Science', teacher: 'Arjun Nair', room: 'Room 201' },
    ],
    Tue: [{ id: '3', time: '08:30 - 09:15', subject: 'English', teacher: 'Kavita Desai', room: 'Room 201' }],
    Wed: [{ id: '4', time: '08:30 - 09:15', subject: 'Mathematics', teacher: 'Meera Iyer', room: 'Room 201' }],
    Thu: [{ id: '5', time: '08:30 - 09:15', subject: 'Science', teacher: 'Arjun Nair', room: 'Room 201' }],
    Fri: [{ id: '6', time: '08:30 - 09:15', subject: 'English', teacher: 'Kavita Desai', room: 'Room 201' }],
  },
  'Class 10 - B': {
    Mon: [{ id: '7', time: '08:30 - 09:15', subject: 'English', teacher: 'Kavita Desai', room: 'Room 202' }],
    Tue: [{ id: '8', time: '08:30 - 09:15', subject: 'Mathematics', teacher: 'Meera Iyer', room: 'Room 202' }],
    Wed: [],
    Thu: [],
    Fri: [],
  },
  'Class 9 - B': {
    Mon: [{ id: '9', time: '09:20 - 10:05', subject: 'Mathematics', teacher: 'Meera Iyer', room: 'Room 105' }],
    Tue: [],
    Wed: [],
    Thu: [],
    Fri: [],
  },
};

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const TIME_SLOTS = ['08:30 - 09:15', '09:20 - 10:05', '10:30 - 11:15', '11:20 - 12:05'];
const TEACHERS = ['Meera Iyer', 'Arjun Nair', 'Kavita Desai'];

export default function AdminTimetablePage() {
  const t = useTranslations('adminModules.timetable');
  const { toast } = useToast();

  const [schedules, setSchedules] = useState(INITIAL_SCHEDULES);
  const [selectedClass, setSelectedClass] = useState('Class 10 - A');
  const [activeDay, setActiveDay] = useState('Mon');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    time: TIME_SLOTS[0],
    subject: 'Mathematics',
    teacher: TEACHERS[0],
    room: 'Room 201',
  });

  const getClashInfo = () => {
    for (const [cls, dayMap] of Object.entries(schedules)) {
      if (cls === selectedClass) continue;
      const dayPeriods = dayMap[activeDay] || [];
      const found = dayPeriods.find(
        (p) => p.time === form.time && p.teacher === form.teacher
      );
      if (found) {
        return { otherClass: cls, teacher: form.teacher, time: form.time };
      }
    }
    return null;
  };
  const clashInfo = getClashInfo();

  const openAdd = () => {
    setEditingId(null);
    setForm({ time: TIME_SLOTS[0], subject: 'Mathematics', teacher: TEACHERS[0], room: 'Room 201' });
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditingId(row.id);
    setForm({ time: row.time, subject: row.subject, teacher: row.teacher, room: row.room });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    setSchedules((prev) => {
      const currentDayList = prev[selectedClass]?.[activeDay] || [];
      const nextDayList = editingId
        ? currentDayList.map((p) => (p.id === editingId ? { ...p, ...form } : p))
        : [...currentDayList, { id: `${Date.now()}`, ...form }];
      return {
        ...prev,
        [selectedClass]: {
          ...prev[selectedClass],
          [activeDay]: nextDayList,
        },
      };
    });
    setModalOpen(false);
    toast({ title: t('saved'), variant: clashInfo ? 'info' : 'success' });
  };

  const columns = [
    { key: 'time', label: t('period') },
    { key: 'subject', label: t('subject') },
    {
      key: 'teacher',
      label: t('teacher'),
      render: (row) => (
        <div className="flex items-center gap-2">
          <span>{row.teacher}</span>
          <Badge variant="primary">{row.room}</Badge>
        </div>
      ),
    },
    {
      key: 'actions',
      label: t('action'),
      render: (row) => (
        <Button size="sm" variant="outline" onClick={() => openEdit(row)}>
          <Pencil className="h-4 w-4" />
          {t('edit')}
        </Button>
      ),
    },
  ];

  const tabItems = DAYS.map((day) => ({
    value: day,
    label: day,
    content: <DataTable columns={columns} data={schedules[selectedClass]?.[day] || []} />,
  }));

  return (
    <AppShell role="admin">
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">{t('title')}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{t('subtitle')}</p>
          </div>
          <Button onClick={openAdd}>
            <Plus className="h-4 w-4" />
            {t('assignPeriod')}
          </Button>
        </div>

        <Card>
          <CardContent className="pt-5 max-w-xs">
            <Select
              label={t('selectClass')}
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              options={Object.keys(schedules).map((cls) => ({ value: cls, label: cls }))}
            />
          </CardContent>
        </Card>

        <Tabs items={tabItems} value={activeDay} onChange={setActiveDay} />
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={t('assignPeriod')}>
        <form onSubmit={handleSave} className="space-y-4">
          {clashInfo && (
            <div className="flex items-start gap-2.5 rounded-lg border border-warning/40 bg-warning-soft p-3 text-sm text-warning">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{t('clashWarning', clashInfo)}</span>
            </div>
          )}
          <Select
            label={t('period')}
            value={form.time}
            onChange={(e) => setForm({ ...form, time: e.target.value })}
            options={TIME_SLOTS.map((slot) => ({ value: slot, label: slot }))}
          />
          <Input
            label={t('subject')}
            required
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
          />
          <Select
            label={t('teacher')}
            value={form.teacher}
            onChange={(e) => setForm({ ...form, teacher: e.target.value })}
            options={TEACHERS.map((tch) => ({ value: tch, label: tch }))}
          />
          <Input
            label={t('room')}
            value={form.room}
            onChange={(e) => setForm({ ...form, room: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">{t('assignPeriod')}</Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
