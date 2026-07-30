'use client';

import { useState } from 'react';
import {
  Pencil, Trash2, Save, X, CalendarDays, Filter, Loader2,
  TriangleAlert, Ban, ListChecks,
} from 'lucide-react';
import { formatTime12h, snapToStep, GRID_STEP_MINUTES } from '@/lib/slots';
import { CATEGORIES } from './BookingForm';

const GRID_STEP_SECONDS = GRID_STEP_MINUTES * 60;
const TODAY = new Date().toISOString().slice(0, 10);

export default function BookingList({ bookings, filters, onFiltersChange, onChanged }) {
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null); // booking object or null
  const [deleting, setDeleting] = useState(false);

  function startEdit(b) {
    setEditingId(b.id);
    setEditDraft({ ...b });
    setError('');
  }

  function cancelEdit() {
    setEditingId(null);
    setEditDraft(null);
  }

  async function saveEdit() {
    setError('');
    setSaving(true);
    try {
      const res = await fetch(`/api/bookings/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editDraft),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not save changes.');
        return;
      }
      setEditingId(null);
      onChanged?.();
    } finally {
      setSaving(false);
    }
  }

  // Try the styled dialog first. If anything about showing it goes wrong,
  // fall back to the browser's native confirm() so deletion still works.
  function askDelete(booking) {
    try {
      setPendingDelete(booking);
    } catch (err) {
      if (confirm(`Cancel the booking for ${booking.name}?`)) {
        remove(booking.id);
      }
    }
  }

  async function remove(id) {
    setDeleting(true);
    try {
      const res = await fetch(`/api/bookings/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Delete failed.');
      }
      onChanged?.();
    } catch (err) {
      // Dialog-driven delete failed — fall back to a plain alert so the
      // person still knows what happened, even if nothing else renders.
      alert(err.message || 'Could not delete this booking. Please try again.');
    } finally {
      setDeleting(false);
      setPendingDelete(null);
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-teal/10 shadow-sm p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h2 className="font-display text-lg font-semibold text-teal flex items-center gap-2">
          <ListChecks size={18} />
          All bookings
        </h2>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="flex items-center gap-1.5 border border-teal/15 rounded-lg px-2 py-1">
            <CalendarDays size={14} className="text-ink/40" />
            <input
              type="date"
              value={filters.date}
              onChange={(e) => onFiltersChange({ ...filters, date: e.target.value })}
              className="outline-none"
            />
          </span>
          <span className="flex items-center gap-1.5 border border-teal/15 rounded-lg px-2 py-1">
            <Filter size={14} className="text-ink/40" />
            <select
              value={filters.category}
              onChange={(e) => onFiltersChange({ ...filters, category: e.target.value })}
              className="outline-none bg-transparent"
            >
              <option value="">All categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </span>
          {(filters.date || filters.category) && (
            <button
              onClick={() => onFiltersChange({ date: '', category: '' })}
              className="flex items-center gap-1 text-teal underline underline-offset-2"
            >
              <X size={14} />
              Clear
            </button>
          )}
        </div>
      </div>

      {error && (
        <p className="flex items-center gap-2 text-sm text-rose mb-3">
          <TriangleAlert size={15} />
          {error}
        </p>
      )}

      {bookings.length === 0 ? (
        <p className="text-sm text-ink/50">No bookings match yet. Reserve the first slot on the left.</p>
      ) : (
        <ul className="divide-y divide-teal/10">
          {bookings.map((b) => (
            <li
              key={b.id}
              className={
                editingId === b.id
                  ? 'py-1'
                  : 'py-3 -mx-3 px-3 transition-colors hover:bg-sage/40 cursor-pointer'
              }
              onDoubleClick={() => editingId !== b.id && startEdit(b)}
            >
              {editingId === b.id ? (
                <EditRow
                  draft={editDraft}
                  setDraft={setEditDraft}
                  onSave={saveEdit}
                  onCancel={cancelEdit}
                  saving={saving}
                />
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-medium text-ink">{b.name} <span className="text-ink/40 font-normal">· {b.category}</span></p>
                    <p className="text-sm font-mono text-ink/60">
                      {b.date} · {formatTime12h(b.start_time)}–{formatTime12h(b.end_time)}
                    </p>
                    {b.note && <p className="text-sm text-ink/50 mt-0.5">{b.note}</p>}
                  </div>
                  <div className="flex gap-4 text-sm">
                    <button onClick={() => startEdit(b)} className="flex items-center gap-1 text-teal underline underline-offset-2">
                      <Pencil size={14} />
                      Edit
                    </button>
                    <button onClick={() => askDelete(b)} className="flex items-center gap-1 text-rose underline underline-offset-2">
                      <Trash2 size={14} />
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {pendingDelete && (
        <DeleteConfirmDialog
          booking={pendingDelete}
          deleting={deleting}
          onConfirm={() => remove(pendingDelete.id)}
          onCancel={() => setPendingDelete(null)}
        />
      )}
    </div>
  );
}

function DeleteConfirmDialog({ booking, deleting, onConfirm, onCancel }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 backdrop-blur-sm px-4"
      onClick={onCancel}
    >
      <div
        className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 border border-teal/10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-10 rounded-full bg-rose/10 flex items-center justify-center mb-4">
          <Trash2 size={18} className="text-rose" />
        </div>
        <h3 className="font-display text-lg font-semibold text-ink">Cancel this booking?</h3>
        <p className="text-sm text-ink/60 mt-1.5">
          {booking.name} · {booking.date} · {formatTime12h(booking.start_time)}–{formatTime12h(booking.end_time)}. This can't be undone.
        </p>
        <div className="flex gap-3 mt-6">
          <button
            onClick={onCancel}
            disabled={deleting}
            className="flex-1 rounded-xl border border-teal/15 py-2 text-sm font-medium text-ink/70 hover:bg-sage/40 transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5"
          >
            <Ban size={15} />
            Keep it
          </button>
          <button
            onClick={onConfirm}
            disabled={deleting}
            className="flex-1 rounded-xl bg-rose py-2 text-sm font-medium text-white hover:bg-rose/90 transition-colors disabled:opacity-60 flex items-center justify-center gap-1.5"
          >
            {deleting ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
            {deleting ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}

function EditRow({ draft, setDraft, onSave, onCancel, saving }) {
  function handleTimeBlur(field, value) {
    if (!value) return;
    const snapped = snapToStep(value);
    if (snapped !== value) setDraft({ ...draft, [field]: snapped });
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-2 items-center bg-gold/10 border border-gold/40 rounded-xl p-3">
      <input
        value={draft.name}
        onChange={(e) => setDraft({ ...draft, name: e.target.value })}
        className="border border-teal/15 rounded-lg px-2 py-1 text-sm bg-white"
      />
      <input
        type="date"
        min={TODAY}
        value={draft.date}
        onChange={(e) => setDraft({ ...draft, date: e.target.value })}
        className="border border-teal/15 rounded-lg px-2 py-1 text-sm bg-white"
      />
      <input
        type="time"
        step={GRID_STEP_SECONDS}
        value={draft.start_time}
        onChange={(e) => setDraft({ ...draft, start_time: e.target.value })}
        onBlur={(e) => handleTimeBlur('start_time', e.target.value)}
        className="border border-teal/15 rounded-lg px-2 py-1 text-sm bg-white"
      />
      <input
        type="time"
        step={GRID_STEP_SECONDS}
        value={draft.end_time}
        onChange={(e) => setDraft({ ...draft, end_time: e.target.value })}
        onBlur={(e) => handleTimeBlur('end_time', e.target.value)}
        className="border border-teal/15 rounded-lg px-2 py-1 text-sm bg-white"
      />
      <div className="flex gap-3 text-sm md:col-span-2 lg:col-span-1 justify-end lg:justify-start pt-1 lg:pt-0">
        <button onClick={onSave} disabled={saving} className="flex items-center gap-1 text-teal font-medium disabled:opacity-60">
          {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
          {saving ? 'Saving…' : 'Save'}
        </button>
        <button onClick={onCancel} disabled={saving} className="flex items-center gap-1 text-ink/50 disabled:opacity-60">
          <X size={14} />
          Cancel
        </button>
      </div>
    </div>
  );
}
