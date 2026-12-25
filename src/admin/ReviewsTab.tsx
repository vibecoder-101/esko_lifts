import { useState } from 'react';
import { Eye, EyeOff, Plus, Star } from 'lucide-react';
import { useEskoStore, type ReviewItem } from '../context/EskoStoreContext';
import { inputClass, primaryButton, quietButton, useAdminActions } from './actions';
import { DeleteButton, EditButton, Field, Modal } from './ui';

type Draft = Omit<ReviewItem, 'id' | 'date'> & { id?: string };

function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex gap-0.5" role="img" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((s) => (
        <Star key={s} className={`w-4 h-4 ${s <= rating ? 'text-amber-500 fill-current' : 'text-slate-300'}`} />
      ))}
    </span>
  );
}

export default function ReviewsTab() {
  const { reviews, lifts, offices, addReview, updateReview, deleteReview } = useEskoStore();
  const { run } = useAdminActions();
  const [draft, setDraft] = useState<Draft | null>(null);
  const set = (patch: Partial<Draft>) => setDraft((d) => d && { ...d, ...patch });

  const blank = (): Draft => ({
    author: '',
    role: '',
    companyOrProject: '',
    city: offices[0]?.city ?? '',
    liftType: lifts[0]?.name ?? 'Passenger Lifts',
    rating: 5,
    quote: '',
    published: true,
    featured: true,
  });

  const save = async () => {
    if (!draft) return;
    const { id, ...review } = draft;
    const saved = await run(
      () => (id ? updateReview(id, review) : addReview(review)),
      id ? 'Review saved' : 'Review added to the website'
    );
    if (saved) setDraft(null);
  };

  return (
    <div className="space-y-5">
      <button type="button" onClick={() => setDraft(blank())} className={primaryButton}>
        <Plus className="w-4 h-4" /> Add review
      </button>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {reviews.map((r) => (
          <article key={r.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col">
            <div className="flex items-center justify-between">
              <Stars rating={r.rating} />
              {!r.published && <span className="text-xs font-semibold text-slate-500">Hidden</span>}
            </div>
            <p className="text-sm text-slate-700 leading-relaxed mt-3 flex-1">{r.quote}</p>
            <p className="text-sm font-semibold text-[#0B1F3B] mt-4">{r.author}</p>
            <p className="text-xs text-slate-500">
              {[r.role, r.companyOrProject, r.city].filter(Boolean).join(', ')}
            </p>
            <div className="flex items-center gap-2 mt-4">
              <button
                type="button"
                onClick={() =>
                  run(
                    () => updateReview(r.id, { published: !r.published }),
                    r.published ? 'Review hidden from the website' : 'Review is now on the website'
                  )
                }
                className={`${quietButton} flex-1`}
              >
                {r.published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {r.published ? 'Hide' : 'Show'}
              </button>
              <EditButton label={`review by ${r.author}`} onClick={() => setDraft({ ...r })} />
              <DeleteButton label={`review by ${r.author}`} onDelete={() => run(() => deleteReview(r.id), 'Review deleted')} />
            </div>
          </article>
        ))}
      </div>

      {draft && (
        <Modal title={draft.id ? 'Edit review' : 'Add review'} onClose={() => setDraft(null)} onSave={save}>
          <Field label="Customer name">
            <input required autoFocus value={draft.author} onChange={(e) => set({ author: e.target.value })} className={inputClass} />
          </Field>
          <Field label="Role">
            <input value={draft.role} onChange={(e) => set({ role: e.target.value })} placeholder="Homeowner" className={inputClass} />
          </Field>
          <Field label="Project or company">
            <input value={draft.companyOrProject} onChange={(e) => set({ companyOrProject: e.target.value })} className={inputClass} />
          </Field>
          <Field label="City">
            <input required value={draft.city} onChange={(e) => set({ city: e.target.value })} list="review-cities" className={inputClass} />
            <datalist id="review-cities">
              {offices.map((o) => (
                <option key={o.id} value={o.city} />
              ))}
            </datalist>
          </Field>
          <Field label="Lift type">
            <select value={draft.liftType} onChange={(e) => set({ liftType: e.target.value })} className={inputClass}>
              {lifts.map((l) => (
                <option key={l.id}>{l.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Rating">
            <select value={draft.rating} onChange={(e) => set({ rating: Number(e.target.value) })} className={inputClass}>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'star' : 'stars'}
                </option>
              ))}
            </select>
          </Field>
          <Field label="What they said" className="sm:col-span-2">
            <textarea required rows={4} value={draft.quote} onChange={(e) => set({ quote: e.target.value })} className={inputClass} />
          </Field>
        </Modal>
      )}
    </div>
  );
}
