'use client';

import { useState } from 'react';
import { DAY_START, DAY_END, GRID_STEP_MINUTES, snapToStep } from '@/lib/slots';

const CATEGORIES = ['Meeting', 'Interview', 'Discussion', 'Important Meeting', 'Consultation'];

// <input type="time"> doesn't accept "24:00" as a max, so cap the visible
// max at 23:59 — the API still treats end-of-day as 24:00 internally.
const TIME_MIN = DAY_START;
const TIME_MAX = DAY_END === '24:00' ? '23:59' : DAY_END;
const TIME_STEP_SECONDS = GRID_STEP_MINUTES * 60;
const TODAY = new Date().toISOString().slice(0, 10);

const emptyForm = {
  name: '',
  date: '',
  start_time: '',
  end_time: '',
  category: '',
  note: '',
};

export default function BookingForm({ onCreated, onDateChange }) {
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
    if (field === 'date') onDateChange?.(value);
  }

  function handleTimeBlur(field, value) {
    if (!value) return;
    const snapped = snapToStep(value);
    if (snapped !== value) update(field, snapped);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      const payload = {
        ...form,
        start_time: snapToStep(form.start_time),
        end_time: snapToStep(form.end_time),
      };
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Something went wrong.');
      } else {
        setSuccess('Slot booked. It now shows on the board below.');
        setForm(emptyForm);
        onCreated?.(data.booking);
      }
    } catch (err) {
      setError('Could not reach the server. Try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-teal/10 shadow-sm p-6 space-y-5">
      <div>
        <h2 className="font-display text-lg font-semibold text-teal">Reserve a slot</h2>
        <p className="text-sm text-ink/60 mt-1">Fill in your details — the board updates the moment it's saved.</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Your name">
          <input
            required
            type="text"
            value={form.name}
            onChange={(e) => update('name', e.target.value)}
            placeholder="e.g. Nadeesha Perera"
            className="input"
          />
        </Field>

        <Field label="Category">
          <select
            required
            value={form.category}
            onChange={(e) => update('category', e.target.value)}
            className="input select"
          >
            <option value="" disabled>Select category</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Date">
          <input
            required
            type="date"
            min={TODAY}
            value={form.date}
            onChange={(e) => update('date', e.target.value)}
            className="input"
          />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Start time">
          <input
            required
            type="time"
            min={TIME_MIN}
            max={TIME_MAX}
            step={TIME_STEP_SECONDS}
            value={form.start_time}
            onChange={(e) => update('start_time', e.target.value)}
            onBlur={(e) => handleTimeBlur('start_time', e.target.value)}
            className="input"
          />
        </Field>
        <Field label="End time">
          <input
            required
            type="time"
            min={TIME_MIN}
            max={TIME_MAX}
            step={TIME_STEP_SECONDS}
            value={form.end_time}
            onChange={(e) => update('end_time', e.target.value)}
            onBlur={(e) => handleTimeBlur('end_time', e.target.value)}
            className="input"
          />
        </Field>
      </div>
      <p className="text-sm text-ink/40 -mt-5">
        Bookable between {TIME_MIN} and {TIME_MAX}. Times are automatically snapped to the nearest 30 minutes.
      </p>

      <Field label="Note (optional)">
        <textarea
          value={form.note}
          onChange={(e) => update('note', e.target.value)}
          placeholder="What's this slot for?"
          rows={2}
          className="input resize-none"
        />
      </Field>

      {error && (
        <p className="text-sm text-rose bg-rose/10 border border-rose/30 rounded-lg px-3 py-2">{error}</p>
      )}
      {success && (
        <p className="text-sm text-teal bg-sage/60 border border-teal/20 rounded-lg px-3 py-2">{success}</p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto bg-teal hover:bg-teal-light text-paper font-display font-semibold px-6 py-2.5 rounded-xl transition-colors disabled:opacity-60"
      >
        {submitting ? 'Booking…' : 'Book this slot'}
      </button>

      <style jsx>{`
        .input {
          width: 100%;
          box-sizing: border-box;
          height: 2.6rem;
          border: 1px solid rgba(15, 61, 62, 0.15);
          border-radius: 0.75rem;
          padding: 0.5rem 0.75rem;
          font-size: 0.9rem;
          line-height: 1.5rem;
          background: #fff;
        }
        textarea.input {
          height: auto;
        }
        select.input {
          appearance: none;
          -webkit-appearance: none;
          -moz-appearance: none;
          padding-right: 2.25rem;
          background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='%2312211F'%3e%3cpath fill-rule='evenodd' d='M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.24 4.25a.75.75 0 01-1.06 0L5.21 8.29a.75.75 0 01.02-1.08z' clip-rule='evenodd'/%3e%3c/svg%3e");
          background-repeat: no-repeat;
          background-position: right 0.65rem center;
          background-size: 1.1rem;
        }
        .input:focus {
          outline: 2px solid #c99a3e;
          outline-offset: 1px;
        }
      `}</style>
    </form>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="text-xs font-medium uppercase tracking-wide text-ink/50">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}

export { CATEGORIES };