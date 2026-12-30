'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Calendar as CalendarIcon, Plus, Trash2, Edit2, MapPin, Clock } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';

const EVENT_TYPES = ['All', 'Holiday', 'Exam', 'Function', 'PTM', 'Meeting', 'Sports', 'Other'];

export function CalendarPageClient({ role }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [view, setView] = useState('month'); // month | week | list
  const [typeFilter, setTypeFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const today = useMemo(
    () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date()),
    []
  );
  const [currentMonth, setCurrentMonth] = useState(() => today.slice(0, 7));

  const [form, setForm] = useState({
    title: '',
    description: '',
    type: 'Other',
    startDate: today,
    endDate: today,
    startTime: '',
    endTime: '',
    allDay: true,
    venue: '',
    audienceScope: 'all',
  });

  const canCreate = role === 'admin' || role === 'teacher';

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const qs = typeFilter !== 'All' ? `?type=${encodeURIComponent(typeFilter)}` : '';
      const res = await fetch(`/api/events${qs}`);
      if (!res.ok) throw new Error('Failed to load calendar events');
      const data = await res.json();
      setEvents(data.items || []);
    } catch (err) {
      setError(err.message || 'Unable to load events');
    } finally {
      setLoading(false);
    }
  }, [typeFilter]);

  useEffect(() => {
    let active = true;
    const qs = typeFilter !== 'All' ? `?type=${encodeURIComponent(typeFilter)}` : '';
    fetch(`/api/events${qs}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('Failed to load calendar events'))))
      .then((data) => {
        if (active) setEvents(data.items || []);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load events');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [typeFilter]);

  const handleSave = async (e) => {
    e.preventDefault();
    const url = editingId ? `/api/events/${editingId}` : '/api/events';
    const method = editingId ? 'PATCH' : 'POST';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setModalOpen(false);
      setEditingId(null);
      loadEvents();
    } else {
      const d = await res.json().catch(() => ({}));
      alert(d.error || 'Failed to save event');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this event?')) return;
    const res = await fetch(`/api/events/${id}`, { method: 'DELETE' });
    if (res.ok) loadEvents();
  };

  const openEdit = (ev) => {
    setEditingId(ev.id);
    setForm({
      title: ev.title,
      description: ev.description || '',
      type: ev.type,
      startDate: ev.startDate,
      endDate: ev.endDate || ev.startDate,
      startTime: ev.startTime || '',
      endTime: ev.endTime || '',
      allDay: ev.allDay !== false,
      venue: ev.venue || '',
      audienceScope: ev.audienceScope || 'all',
    });
    setModalOpen(true);
  };

  const [year, monthIdx] = useMemo(() => {
    const [y, m] = currentMonth.split('-').map(Number);
    return [y, m - 1];
  }, [currentMonth]);

  const monthCells = useMemo(() => {
    const first = new Date(year, monthIdx, 1).getDay();
    const total = new Date(year, monthIdx + 1, 0).getDate();
    const arr = [];
    for (let i = 0; i < first; i++) arr.push(null);
    for (let d = 1; d <= total; d++) {
      arr.push(`${year}-${String(monthIdx + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
    }
    return arr;
  }, [year, monthIdx]);

  const weekDates = useMemo(() => {
    const base = new Date(`${today}T12:00:00+05:30`);
    const start = new Date(base);
    start.setDate(base.getDate() - base.getDay());
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(d);
    });
  }, [today]);

  return (
    <AppShell role={role} title="School Calendar">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <CalendarIcon className="h-6 w-6 text-primary" />
              School Calendar
            </h1>
            <p className="text-sm text-muted-foreground">
              Holidays, exams, meetings, and school events
            </p>
          </div>
          {canCreate && (
            <Button
              onClick={() => {
                setEditingId(null);
                setForm({
                  title: '',
                  description: '',
                  type: 'Other',
                  startDate: today,
                  endDate: today,
                  startTime: '',
                  endTime: '',
                  allDay: true,
                  venue: '',
                  audienceScope: 'all',
                });
                setModalOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              Add Event
            </Button>
          )}
        </div>

        {/* Controls */}
        <Card>
          <CardContent className="flex flex-wrap items-center justify-between gap-3 pt-4">
            <div className="flex flex-wrap gap-2">
              {['month', 'week', 'list'].map((v) => (
                <Button
                  key={v}
                  size="sm"
                  variant={view === v ? 'primary' : 'outline'}
                  onClick={() => setView(v)}
                  className="capitalize"
                >
                  {v}
                </Button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Input
                type="month"
                value={currentMonth}
                onChange={(e) => setCurrentMonth(e.target.value)}
                className="w-40"
              />
              <Select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                options={EVENT_TYPES.map((t) => ({ value: t, label: t }))}
                className="w-36"
              />
            </div>
          </CardContent>
        </Card>

        {/* Content */}
        {loading ? (
          <Card>
            <CardContent className="h-64 animate-pulse bg-muted/30" />
          </Card>
        ) : error ? (
          <Card>
            <CardContent className="py-6 text-sm text-destructive">{error}</CardContent>
          </Card>
        ) : view === 'month' ? (
          <Card>
            <CardHeader>
              <CardTitle>
                {new Date(year, monthIdx, 1).toLocaleString('en-IN', {
                  month: 'long',
                  year: 'numeric',
                })}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-muted-foreground mb-2">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                  <div key={d}>{d}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {monthCells.map((iso, i) => {
                  if (!iso) return <div key={`e-${i}`} className="min-h-[76px] rounded-md bg-muted/20" />;
                  const dayEvents = events.filter((ev) => ev.startDate === iso);
                  return (
                    <div
                      key={iso}
                      onClick={() => {
                        if (canCreate) {
                          setEditingId(null);
                          setForm((prev) => ({ ...prev, startDate: iso, endDate: iso }));
                          setModalOpen(true);
                        }
                      }}
                      className={`min-h-[76px] rounded-md border p-1.5 text-xs ${
                        canCreate ? 'cursor-pointer hover:bg-muted/30' : ''
                      } ${iso === today ? 'border-primary bg-primary/5' : 'border-border'}`}
                    >
                      <div className="font-semibold text-foreground">{Number(iso.slice(8))}</div>
                      <div className="mt-1 space-y-1">
                        {dayEvents.slice(0, 2).map((ev) => (
                          <button
                            key={ev.id}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (ev.canEdit) openEdit(ev);
                            }}
                            className="block w-full truncate rounded bg-primary/10 px-1 py-0.5 text-left text-[10px] font-medium text-primary hover:bg-primary/20"
                            title={ev.title}
                          >
                            {ev.title}
                          </button>
                        ))}
                        {dayEvents.length > 2 && (
                          <div className="text-[10px] text-muted-foreground">
                            +{dayEvents.length - 2} more
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        ) : view === 'week' ? (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-7">
            {weekDates.map((iso) => {
              const dayEvents = events.filter((ev) => ev.startDate === iso);
              return (
                <Card key={iso} className={iso === today ? 'border-primary' : ''}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">{iso}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {dayEvents.length === 0 ? (
                      <p className="text-xs text-muted-foreground">No events</p>
                    ) : (
                      dayEvents.map((ev) => (
                        <div key={ev.id} className="rounded border border-border p-2 text-xs">
                          <p className="font-semibold text-foreground">{ev.title}</p>
                          <Badge variant="default" className="mt-1">{ev.type}</Badge>
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : events.length === 0 ? (
          <EmptyState title="No events found" />
        ) : (
          <div className="space-y-3">
            {events.map((ev) => (
              <Card key={ev.id}>
                <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-foreground">{ev.title}</span>
                      <Badge variant="primary">{ev.type}</Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      <span>{ev.startDate}</span>
                      {!ev.allDay && ev.startTime && (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {ev.startTime}
                        </span>
                      )}
                      {ev.venue && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3" /> {ev.venue}
                        </span>
                      )}
                    </div>
                    {ev.description && <p className="text-xs text-foreground">{ev.description}</p>}
                  </div>
                  {ev.canEdit && (
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => openEdit(ev)}>
                        <Edit2 className="h-3.5 w-3.5" />
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => handleDelete(ev.id)}>
                        <Trash2 className="h-3.5 w-3.5 text-destructive" />
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Event' : 'Add Event'}
      >
        <form onSubmit={handleSave} className="space-y-3">
          <Input
            label="Title"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <Select
            label="Type"
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            options={EVENT_TYPES.filter((t) => t !== 'All').map((t) => ({ value: t, label: t }))}
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label="Start Date"
              type="date"
              required
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            />
            <Input
              label="End Date"
              type="date"
              value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            />
          </div>
          <Input
            label="Venue"
            value={form.venue}
            onChange={(e) => setForm({ ...form, venue: e.target.value })}
          />
          <Input
            label="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Event</Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
