import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useEskoStore } from '../context/EskoStoreContext';
import type { OfficeLocation } from '../data/eskoData';
import { inputClass, primaryButton, useAdminActions } from './actions';
import { DeleteButton, EditButton, Field, Modal } from './ui';

type Draft = Omit<OfficeLocation, 'id'> & { id?: string };

const BLANK: Draft = { type: 'Branch Office', city: '', state: 'Andhra Pradesh', address: '', serviceArea: '' };

export default function OfficesTab() {
  const { offices, addOffice, updateOffice, deleteOffice } = useEskoStore();
  const { run } = useAdminActions();
  const [draft, setDraft] = useState<Draft | null>(null);
  const set = (patch: Partial<Draft>) => setDraft((d) => d && { ...d, ...patch });

  const save = async () => {
    if (!draft) return;
    const { id, ...office } = draft;
    const saved = await run(
      () => (id ? updateOffice(id, office) : addOffice(office)),
      id ? 'Office saved' : 'Office added to the website'
    );
    if (saved) setDraft(null);
  };

  return (
    <div className="space-y-5">
      <button type="button" onClick={() => setDraft(BLANK)} className={primaryButton}>
        <Plus className="w-4 h-4" /> Add office
      </button>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {offices.map((o) => (
          <article key={o.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col">
            <p className="text-xs text-slate-500">{o.type}</p>
            <h3 className="text-lg font-semibold text-[#0B1F3B] mt-1">{o.city}</h3>
            <p className="text-sm text-slate-600 mt-2 flex-1">{o.address}</p>
            <div className="flex items-center justify-between gap-2 mt-4">
              <EditButton label={o.city} onClick={() => setDraft({ ...o })} />
              <DeleteButton label={`${o.city} office`} onDelete={() => run(() => deleteOffice(o.id), 'Office deleted')} />
            </div>
          </article>
        ))}
      </div>

      {draft && (
        <Modal title={draft.id ? 'Edit office' : 'Add office'} onClose={() => setDraft(null)} onSave={save}>
          <Field label="City">
            <input required autoFocus value={draft.city} onChange={(e) => set({ city: e.target.value })} className={inputClass} />
          </Field>
          <Field label="State">
            <input required value={draft.state} onChange={(e) => set({ state: e.target.value })} className={inputClass} />
          </Field>
          <Field label="Type">
            <select value={draft.type} onChange={(e) => set({ type: e.target.value as Draft['type'] })} className={inputClass}>
              <option>Head Office</option>
              <option>Branch Office</option>
            </select>
          </Field>
          <Field label="Area served">
            <input value={draft.serviceArea} onChange={(e) => set({ serviceArea: e.target.value })} className={inputClass} />
          </Field>
          <Field label="Full address" className="sm:col-span-2">
            <textarea required rows={3} value={draft.address} onChange={(e) => set({ address: e.target.value })} className={inputClass} />
          </Field>
        </Modal>
      )}
    </div>
  );
}
