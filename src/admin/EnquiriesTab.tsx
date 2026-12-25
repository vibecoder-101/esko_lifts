import { useMemo, useState } from 'react';
import { Download, Mail, Phone, Search } from 'lucide-react';
import { useEskoStore, type EnquiryItem, type EnquiryStatus } from '../context/EskoStoreContext';
import { WhatsAppIcon } from '../components/WhatsApp';
import { telHref, whatsappHref } from '../lib/contact';
import { inputClass, quietButton, useAdminActions } from './actions';
import { DeleteButton } from './ui';

const STATUSES: EnquiryStatus[] = ['New', 'Contacted', 'Site Survey', 'Quoted', 'Won'];

const STATUS_STYLE: Record<EnquiryStatus, string> = {
  New: 'bg-blue-50 text-blue-700 border-blue-200',
  Contacted: 'bg-amber-50 text-amber-800 border-amber-200',
  'Site Survey': 'bg-purple-50 text-purple-700 border-purple-200',
  Quoted: 'bg-cyan-50 text-cyan-800 border-cyan-200',
  Won: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

function exportCsv(enquiries: EnquiryItem[]) {
  // A leading =, +, - or @ would be run as a formula by spreadsheet apps
  const cell = (value: string) => {
    const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
    return `"${safe.replace(/"/g, '""')}"`;
  };
  const header = ['Date', 'Name', 'Phone', 'Email', 'City', 'Lift', 'Capacity', 'Floors', 'Message', 'Status'];
  const lines = enquiries.map((e) =>
    [e.createdAt, e.name, e.phone, e.email, e.city, e.liftType, e.capacity, e.floors, e.message, e.status]
      .map((v) => cell(v ?? ''))
      .join(',')
  );
  const url = URL.createObjectURL(
    new Blob(['\uFEFF' + [header.join(','), ...lines].join('\r\n')], { type: 'text/csv;charset=utf-8' })
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = `esko-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export function EnquiryRow({ enquiry }: { enquiry: EnquiryItem }) {
  const { updateEnquiryStatus, deleteEnquiry } = useEskoStore();
  const { run } = useAdminActions();
  return (
    <li className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:items-center">
      <div className="lg:col-span-3">
        <p className="font-semibold text-[#0B1F3B]">{enquiry.name}</p>
        <p className="text-xs text-slate-500 mt-0.5">
          {enquiry.city} · {enquiry.createdAt}
        </p>
      </div>
      <div className="lg:col-span-4">
        <p className="text-sm font-medium text-[#0B1F3B]">{enquiry.liftType}</p>
        <p className="text-xs text-slate-600 mt-0.5">
          {[enquiry.capacity, enquiry.floors].filter(Boolean).join(' · ')}
        </p>
        {enquiry.message && <p className="text-xs text-slate-600 mt-1.5 break-words">{enquiry.message}</p>}
      </div>
      <div className="lg:col-span-5 flex flex-wrap items-center lg:justify-end gap-2">
        <a href={telHref(enquiry.phone)} className={quietButton}>
          <Phone className="w-3.5 h-3.5" /> {enquiry.phone}
        </a>
        <a
          href={whatsappHref(
            enquiry.phone,
            `Hello ${enquiry.name}, this is ESKO LIFTS about your enquiry for ${enquiry.liftType}.`
          )}
          target="_blank"
          rel="noreferrer"
          className={quietButton}
        >
          <WhatsAppIcon className="w-3.5 h-3.5 text-[#1FA855]" /> WhatsApp
        </a>
        {enquiry.email && (
          <a href={`mailto:${enquiry.email}`} className={quietButton}>
            <Mail className="w-3.5 h-3.5" /> Email
          </a>
        )}
        <select
          aria-label={`Status for ${enquiry.name}`}
          value={enquiry.status}
          onChange={(e) => {
            const status = e.target.value as EnquiryStatus;
            run(() => updateEnquiryStatus(enquiry.id, status), `${enquiry.name} marked as ${status}`);
          }}
          className={`px-3 py-2 rounded-lg text-xs font-semibold border cursor-pointer ${STATUS_STYLE[enquiry.status]}`}
        >
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <DeleteButton
          label={`enquiry from ${enquiry.name}`}
          onDelete={() => run(() => deleteEnquiry(enquiry.id), 'Enquiry deleted')}
        />
      </div>
    </li>
  );
}

export default function EnquiriesTab() {
  const { enquiries } = useEskoStore();
  const [status, setStatus] = useState<EnquiryStatus | 'All'>('All');
  const [query, setQuery] = useState('');

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enquiries.filter(
      (e) =>
        (status === 'All' || e.status === status) &&
        (!q || [e.name, e.phone, e.email, e.city, e.liftType, e.message].join(' ').toLowerCase().includes(q))
    );
  }, [enquiries, status, query]);

  const count = (s: EnquiryStatus | 'All') =>
    s === 'All' ? enquiries.length : enquiries.filter((e) => e.status === s).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {(['All', ...STATUSES] as const).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={status === s}
              onClick={() => setStatus(s)}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold cursor-pointer ${
                status === s
                  ? 'bg-[#0B1F3B] text-white'
                  : 'bg-white border border-slate-200 text-[#0B1F3B] hover:border-[#1E5EFF]/50'
              }`}
            >
              {s} ({count(s)})
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <div className="relative flex-1 lg:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              aria-label="Search enquiries"
              placeholder="Name, phone or city"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className={`${inputClass} pl-9`}
            />
          </div>
          <button type="button" onClick={() => exportCsv(shown)} disabled={!shown.length} className={quietButton}>
            <Download className="w-3.5 h-3.5" /> Excel (CSV)
          </button>
        </div>
      </div>
      {shown.length ? (
        <ul className="bg-white rounded-2xl border border-slate-200 shadow-sm divide-y divide-slate-100">
          {shown.map((e) => (
            <EnquiryRow key={e.id} enquiry={e} />
          ))}
        </ul>
      ) : (
        <p className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          {enquiries.length ? 'No enquiries match this search.' : 'New enquiries from the website will appear here.'}
        </p>
      )}
    </div>
  );
}
