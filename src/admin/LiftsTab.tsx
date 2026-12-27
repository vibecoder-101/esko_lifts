import { useState } from 'react';
import { useEskoStore } from '../context/EskoStoreContext';
import type { LiftCategory } from '../data/eskoData';
import { inputClass, useAdminActions } from './actions';
import { EditButton, Field, ImageField, Modal, SectionHeader } from './ui';

type Draft = Pick<
  LiftCategory,
  'id' | 'name' | 'tagline' | 'cardDescription' | 'capacityRange' | 'speedRange' | 'overview' | 'heroImage'
> & { highlights: string; specifications: string };

const toDraft = (l: LiftCategory): Draft => ({
  id: l.id,
  name: l.name,
  tagline: l.tagline,
  cardDescription: l.cardDescription,
  capacityRange: l.capacityRange,
  speedRange: l.speedRange,
  overview: l.overview,
  heroImage: l.heroImage,
  highlights: l.highlights.join('\n'),
  specifications: l.specifications.map((s) => `${s.label}: ${s.value}`).join('\n'),
});

const lines = (text: string) =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

export default function LiftsTab() {
  const { lifts, updateLift } = useEskoStore();
  const { run } = useAdminActions();
  const [draft, setDraft] = useState<Draft | null>(null);
  const set = (patch: Partial<Draft>) => setDraft((d) => d && { ...d, ...patch });

  const save = async () => {
    if (!draft) return;
    const { id, highlights, specifications, ...rest } = draft;
    const saved = await run(
      () =>
        updateLift(id, {
          ...rest,
          highlights: lines(highlights),
          specifications: lines(specifications).map((line) => {
            const at = line.indexOf(':');
            return at < 0
              ? { label: line, value: '' }
              : { label: line.slice(0, at).trim(), value: line.slice(at + 1).trim() };
          }),
        }),
      `${draft.name} saved`
    );
    if (saved) setDraft(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-[#0B1F3B]">
          {lifts.length} lift categories
        </p>
        <p className="text-xs text-slate-500">
          Edit copy, upload a new photo from your device, or update key points and specs.
        </p>
      </div>

      <ul className="bg-white rounded-2xl border border-slate-200 shadow-sm divide-y divide-slate-100">
        {lifts.map((lift) => (
          <li key={lift.id} className="p-4 sm:p-5 flex items-center gap-4">
            <img
              src={lift.heroImage}
              alt=""
              className="w-20 h-14 rounded-lg object-cover border border-slate-100 shrink-0"
            />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-[#0B1F3B]">{lift.name}</p>
              <p className="text-xs text-slate-600 mt-0.5">
                {lift.capacityRange} · {lift.speedRange}
              </p>
            </div>
            <EditButton label={lift.name} onClick={() => setDraft(toDraft(lift))} />
          </li>
        ))}
      </ul>

      {draft && (
        <Modal title={`Edit ${draft.name}`} onClose={() => setDraft(null)} onSave={save}>
          <SectionHeader title="Lift Details" />

          <Field label="Capacity">
            <input
              required
              value={draft.capacityRange}
              onChange={(e) => set({ capacityRange: e.target.value })}
              className={inputClass}
            />
          </Field>
          <Field label="Speed">
            <input
              required
              value={draft.speedRange}
              onChange={(e) => set({ speedRange: e.target.value })}
              className={inputClass}
            />
          </Field>
          <Field label="Main line" className="sm:col-span-2">
            <input
              required
              value={draft.tagline}
              onChange={(e) => set({ tagline: e.target.value })}
              className={inputClass}
            />
          </Field>
          <Field label="Short line on the home page card" className="sm:col-span-2">
            <input
              required
              value={draft.cardDescription}
              onChange={(e) => set({ cardDescription: e.target.value })}
              className={inputClass}
            />
          </Field>

          <SectionHeader title="Hero Photo" />

          <ImageField
            key={draft.id}
            label="Main photo"
            value={draft.heroImage}
            onChange={(heroImage) => set({ heroImage })}
          />

          <SectionHeader title="Overview & Specs" />

          <Field label="Overview" className="sm:col-span-2">
            <textarea
              required
              rows={4}
              value={draft.overview}
              onChange={(e) => set({ overview: e.target.value })}
              className={inputClass}
            />
          </Field>
          <Field label="Key points" hint="One per line" className="sm:col-span-2">
            <textarea
              rows={5}
              value={draft.highlights}
              onChange={(e) => set({ highlights: e.target.value })}
              className={inputClass}
            />
          </Field>
          <Field
            label="Specifications"
            hint="One per line, written as Name: value"
            className="sm:col-span-2"
          >
            <textarea
              rows={7}
              value={draft.specifications}
              onChange={(e) => set({ specifications: e.target.value })}
              className={inputClass}
            />
          </Field>
        </Modal>
      )}
    </div>
  );
}
