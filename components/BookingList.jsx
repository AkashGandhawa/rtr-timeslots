'use client';

import { useState } from 'react';
import { formatTime12h } from '@/lib/slots';
import { CATEGORIES } from './BookingForm';

export default function BookingList({ bookings, filters, onFiltersChange, onChanged }) {
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState(null);
  const [error, setError] = useState('');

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
  }

  async function remove(id) {
    if (!confirm('Cancel this booking?')) return;
    await fetch(`/api/bookings/${id}`, { method: 'DELETE' });
    onChanged?.();
  }

  return (
    <div className="bg-white rounded-2xl border border-teal/10 shadow-sm p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h2 className="font-display text-lg font-semibold text-teal">All bookings</h2>
        <div className="flex flex-wrap gap-2 text-sm">
          <input
            type="date"
            value={filters.date}
            onChange={(e) => onFiltersChange({ ...filters, date: e.target.value })}
            className="border border-teal/15 rounded-lg px-2 py-1"
          />
          <select
            value={filters.category}
            onChange={(e) => onFiltersChange({ ...filters, category: e.target.value })}
            className="border border-teal/15 rounded-lg px-2 py-1"
          >
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          {(filters.date || filters.category) && (
            <button
              onClick={() => onFiltersChange({ date: '', category: '' })}
              className="text-teal underline underline-offset-2"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {error && <p className="text-sm text-rose mb-3">{error}</p>}

      {bookings.length === 0 ? (
        <p className="text-sm text-ink/50">No bookings match yet. Reserve the first slot on the left.</p>
      ) : (
        <ul className="divide-y divide-teal/10">
          {bookings.map((b) => (
            <li key={b.id} className="py-3">
              {editingId === b.id ? (
                <EditRow draft={editDraft} setDraft={setEditDraft} onSave={saveEdit} onCancel={cancelEdit} />
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-medium text-ink">{b.name} <span className="text-ink/40 font-normal">· {b.category}</span></p>
                    <p className="text-sm font-mono text-ink/60">
                      {b.date} · {formatTime12h(b.start_time)}–{formatTime12h(b.end_time)}
                    </p>
                    {b.note && <p className="text-sm text-ink/50 mt-0.5">{b.note}</p>}
                  </div>
                  <div className="flex gap-3 text-sm">
                    <button onClick={() => startEdit(b)} className="text-teal underline underline-offset-2">Edit</button>
                    <button onClick={() => remove(b.id)} className="text-rose underline underline-offset-2">Delete</button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function EditRow({ draft, setDraft, onSave, onCancel }) {
  return (
    <div className="grid sm:grid-cols-5 gap-2 items-center">
      <input
        value={draft.name}
        onChange={(e) => setDraft({ ...draft, name: e.target.value })}
        className="border border-teal/15 rounded-lg px-2 py-1 text-sm sm:col-span-1"
      />
      <input
        type="date"
        value={draft.date}
        onChange={(e) => setDraft({ ...draft, date: e.target.value })}
        className="border border-teal/15 rounded-lg px-2 py-1 text-sm"
      />
      <input
        type="time"
        value={draft.start_time}
        onChange={(e) => setDraft({ ...draft, start_time: e.target.value })}
        className="border border-teal/15 rounded-lg px-2 py-1 text-sm"
      />
      <input
        type="time"
        value={draft.end_time}
        onChange={(e) => setDraft({ ...draft, end_time: e.target.value })}
        className="border border-teal/15 rounded-lg px-2 py-1 text-sm"
      />
      <div className="flex gap-2 text-sm">
        <button onClick={onSave} className="text-teal font-medium">Save</button>
        <button onClick={onCancel} className="text-ink/50">Cancel</button>
      </div>
    </div>
  );
}
