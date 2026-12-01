import { useState } from 'react';
import { CheckCircle2, MessagesSquare } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLang } from '../i18n/LangContext';
import { trackEvent } from '../lib/track';

const ENDPOINT = (import.meta.env.VITE_LEAD_ENDPOINT || import.meta.env.VITE_WAITLIST_ENDPOINT) as string | undefined;

type Status = 'idle' | 'sending' | 'done' | 'error';

export default function ConsultantLead({
  source,
  context,
  className = '',
}: {
  source: string;
  /** Extra label sent with the lead, such as the company the visitor was reading. */
  context?: string;
  className?: string;
}) {
  const { t, lang } = useLang();
  const c = t.lead;
  const [status, setStatus] = useState<Status>('idle');

  if (!ENDPOINT) return null;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setStatus('sending');
    try {
      const res = await fetch(ENDPOINT!, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          form: 'consultant-lead',
          name: form.get('name'),
          email: form.get('email'),
          occupation: form.get('occupation'),
          note: form.get('note'),
          language: lang,
          source,
          context: context ?? '',
          _subject: `Consultant lead: ${form.get('occupation')}`,
        }),
      });
      if (res.ok) {
        setStatus('done');
        trackEvent('consultant_lead', { source, language: lang });
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  }

  return (
    <div className={`bg-white rounded-xl border border-indigo-200 shadow-sm p-4 sm:p-5 ${className}`}>
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-lg bg-indigo-100 text-indigo-700 shrink-0"><MessagesSquare className="w-4 h-4" /></div>
        <div>
          <h2 className="font-semibold text-gray-900 text-sm">{c.title}</h2>
          <p className="text-xs text-gray-500 mt-0.5">{c.desc}</p>
        </div>
      </div>

      {status === 'done' ? (
        <p className="flex items-center gap-2 text-sm text-emerald-700 bg-emerald-50 rounded-lg p-3 mt-4">
          <CheckCircle2 className="w-4 h-4 shrink-0" /> {c.success}
        </p>
      ) : (
        <form onSubmit={onSubmit} className="space-y-3 mt-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <label className="block text-sm">
              <span className="text-gray-700 font-medium">{c.name}</span>
              <input name="name" type="text" required autoComplete="name"
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </label>
            <label className="block text-sm">
              <span className="text-gray-700 font-medium">{c.email}</span>
              <input name="email" type="email" required autoComplete="email"
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </label>
          </div>
          <label className="block text-sm">
            <span className="text-gray-700 font-medium">{c.occupation}</span>
            <input name="occupation" type="text" required placeholder={c.occupationPlaceholder}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </label>
          <label className="block text-sm">
            <span className="text-gray-700 font-medium">{c.note}</span>
            <textarea name="note" rows={2} placeholder={c.notePlaceholder}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </label>
          <label className="flex items-start gap-2 text-xs text-gray-600">
            <input name="consent" type="checkbox" required className="mt-0.5" />
            <span>
              {c.consent}{' '}
              <Link to="/privacy" className="text-indigo-600 underline">{c.privacy}</Link>
            </span>
          </label>
          <div className="flex items-center gap-3">
            <button type="submit" disabled={status === 'sending'}
              className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 disabled:opacity-60 transition-colors">
              {status === 'sending' ? c.sending : c.submit}
            </button>
            {status === 'error' && <span className="text-sm text-red-600">{c.error}</span>}
          </div>
        </form>
      )}
    </div>
  );
}
