'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Calendar as CalendarIcon, MapPin, Clock, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';

const TYPE_DOT_COLORS = {
  Holiday: 'bg-emerald-500',
  Exam: 'bg-rose-500',
  Function: 'bg-purple-500',
  PTM: 'bg-amber-500',
  Meeting: 'bg-blue-500',
  Sports: 'bg-teal-500',
  Other: 'bg-slate-500',
};

function getTodayIST() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
}

function getRelativeBadge(dateStr, todayStr) {
  const d1 = new Date(`${todayStr}T00:00:00+05:30`);
  const d2 = new Date(`${dateStr}T00:00:00+05:30`);
  const diffDays = Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return { label: 'Today', variant: 'primary' };
  if (diffDays === 1) return { label: 'Tomorrow', variant: 'warning' };
  if (diffDays > 1) return { label: `In ${diffDays} days`, variant: 'default' };
  return null;
}

export function UpcomingEventsWidget({ role = 'admin' }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [selectedDateEvents, setSelectedDateEvents] = useState(null);

  const today = useMemo(() => getTodayIST(), []);
  const [year, month] = useMemo(() => {
    const parts = today.split('-').map(Number);
    return [parts[0], parts[1] - 1];
  }, [today]);

  useEffect(() => {
    let active = true;
    fetch('/api/events')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('Failed to load events'))))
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
  }, []);

  const upcoming = useMemo(
    () => events.filter((e) => (e.endDate || e.startDate) >= today).slice(0, 5),
    [events, today]
  );

  const eventsByDate = useMemo(() => {
    const map = new Map();
    for (const ev of events) {
      const list = map.get(ev.startDate) || [];
      list.push(ev);
      map.set(ev.startDate, list);
    }
    return map;
  }, [events]);

  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ day: d, iso });
    }
    return cells;
  }, [year, month]);

  const monthLabel = new Date(year, month, 1).toLocaleString('en-IN', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2">
              <CalendarIcon className="h-4 w-4 text-primary" />
              Upcoming Events &amp; Calendar
            </CardTitle>
            <CardDescription>{monthLabel}</CardDescription>
          </div>
          <Link
            href={`/${role}/calendar`}
            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            View full calendar
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="h-48 animate-pulse rounded-lg bg-muted/40" />
        ) : error ? (
          <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Mini Month Calendar */}
            <div>
              <div className="mb-2 grid grid-cols-7 text-center text-[11px] font-medium text-muted-foreground">
                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1 text-center text-xs">
                {calendarDays.map((cell, idx) => {
                  if (!cell) return <span key={`empty-${idx}`} />;
                  const dayEvents = eventsByDate.get(cell.iso) || [];
                  const isToday = cell.iso === today;
                  return (
                    <button
                      key={cell.iso}
                      type="button"
                      onClick={() =>
                        dayEvents.length > 0 &&
                        setSelectedDateEvents({ date: cell.iso, items: dayEvents })
                      }
                      className={`flex min-h-[34px] flex-col items-center justify-center rounded-md border text-xs transition-colors ${
                        isToday
                          ? 'border-primary bg-primary/10 font-bold text-primary'
                          : 'border-transparent hover:bg-muted/60'
                      } ${dayEvents.length > 0 ? 'cursor-pointer' : 'cursor-default'}`}
                    >
                      <span>{cell.day}</span>
                      {dayEvents.length > 0 && (
                        <span className="mt-0.5 flex gap-0.5">
                          {dayEvents.slice(0, 3).map((ev) => (
                            <span
                              key={ev.id}
                              className={`h-1.5 w-1.5 rounded-full ${
                                TYPE_DOT_COLORS[ev.type] || 'bg-primary'
                              }`}
                            />
                          ))}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Next 5 Upcoming Events */}
            <div>
              {upcoming.length === 0 ? (
                <EmptyState title="No upcoming events" />
              ) : (
                <ul className="space-y-2.5">
                  {upcoming.map((ev) => {
                    const badge = getRelativeBadge(ev.startDate, today);
                    return (
                      <li key={ev.id}>
                        <button
                          type="button"
                          onClick={() => setSelectedEvent(ev)}
                          className="w-full rounded-lg border border-border p-3 text-left transition-colors hover:bg-muted/40"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-foreground text-sm">
                              {ev.title}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <Badge variant="default">{ev.type}</Badge>
                              {badge && <Badge variant={badge.variant}>{badge.label}</Badge>}
                            </div>
                          </div>
                          <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                            <span>{ev.startDate}</span>
                            {!ev.allDay && ev.startTime && (
                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {ev.startTime}
                              </span>
                            )}
                            {ev.venue && (
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                {ev.venue}
                              </span>
                            )}
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        )}
      </CardContent>

      {/* Event Details Modal */}
      <Modal
        open={Boolean(selectedEvent)}
        onClose={() => setSelectedEvent(null)}
        title={selectedEvent?.title || 'Event Details'}
      >
        {selectedEvent && (
          <div className="space-y-3 text-sm">
            <div className="flex flex-wrap gap-2">
              <Badge variant="primary">{selectedEvent.type}</Badge>
              <Badge variant="default">
                {selectedEvent.startDate}
                {selectedEvent.endDate && selectedEvent.endDate !== selectedEvent.startDate
                  ? ` to ${selectedEvent.endDate}`
                  : ''}
              </Badge>
            </div>
            {selectedEvent.venue && (
              <p className="text-muted-foreground">
                <strong className="text-foreground">Venue:</strong> {selectedEvent.venue}
              </p>
            )}
            {!selectedEvent.allDay && selectedEvent.startTime && (
              <p className="text-muted-foreground">
                <strong className="text-foreground">Time:</strong> {selectedEvent.startTime}
                {selectedEvent.endTime ? ` - ${selectedEvent.endTime}` : ''}
              </p>
            )}
            {selectedEvent.description && (
              <p className="text-foreground">{selectedEvent.description}</p>
            )}
          </div>
        )}
      </Modal>

      {/* Date Events Modal */}
      <Modal
        open={Boolean(selectedDateEvents)}
        onClose={() => setSelectedDateEvents(null)}
        title={`Events on ${selectedDateEvents?.date || ''}`}
      >
        {selectedDateEvents && (
          <ul className="space-y-2.5 text-sm">
            {selectedDateEvents.items.map((ev) => (
              <li key={ev.id} className="rounded-lg border border-border p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-foreground">{ev.title}</span>
                  <Badge variant="primary">{ev.type}</Badge>
                </div>
                {ev.venue && <p className="mt-1 text-xs text-muted-foreground">Venue: {ev.venue}</p>}
                {ev.description && <p className="mt-1 text-xs text-foreground">{ev.description}</p>}
              </li>
            ))}
          </ul>
        )}
      </Modal>
    </Card>
  );
}
