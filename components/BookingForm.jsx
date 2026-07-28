'use client';

import { useState } from 'react';

const CATEGORIES = ['Meeting', 'Interview', 'Discussion', 'Important Meeting', 'Consultation'];

const emptyForm = {
  name: '',
  date: '',
  start_time: '',
  end_time: '',
  category: CATEGORIES[0],
  note: '',
};

export default function BookingForm({ onCreated }) {
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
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
            value={form.category}
            onChange={(e) => update('category', e.target.value)}
            className="input"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </Field>

        <Field label="Date">
          <input
            required
            type="date"
            value={form.date}
            onChange={(e) => update('date', e.target.value)}
            className="input"
          />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Start time">
            <input
              required
              type="time"
              value={form.start_time}
              onChange={(e) => update('start_time', e.target.value)}
              className="input"
            />
          </Field>
          <Field label="End time">
            <input
              required
              type="time"
              value={form.end_time}
              onChange={(e) => update('end_time', e.target.value)}
              className="input"
            />
          </Field>
        </div>
      </div>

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
          border: 1px solid rgba(15, 61, 62, 0.15);
          border-radius: 0.75rem;
          padding: 0.5rem 0.75rem;
          font-size: 0.9rem;
          background: #fff;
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
