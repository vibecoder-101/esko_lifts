import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useEskoStore, type ProjectItem } from '../context/EskoStoreContext';
import { inputClass, primaryButton, useAdminActions } from './actions';
import { DeleteButton, EditButton, Field, ImageField, Modal } from './ui';

type Draft = Omit<ProjectItem, 'id'> & { id?: string };

export default function ProjectsTab() {
  const { projects, lifts, addProject, updateProject, deleteProject } = useEskoStore();
  const { run } = useAdminActions();
  const [draft, setDraft] = useState<Draft | null>(null);
  const set = (patch: Partial<Draft>) => setDraft((d) => d && { ...d, ...patch });

  const blank = (): Draft => ({
    title: '',
    location: '',
    category: lifts[0]?.name ?? 'Passenger Lifts',
    specs: '',
    image: lifts[0]?.heroImage ?? '/images/lift-commercial.jpg',
    description: '',
  });

  const save = async () => {
    if (!draft) return;
    const { id, ...project } = draft;
    const saved = await run(
      () => (id ? updateProject(id, project) : addProject(project)),
      id ? 'Project saved' : 'Project added to the website'
    );
    if (saved) setDraft(null);
  };

  return (
    <div className="space-y-5">
      <button type="button" onClick={() => setDraft(blank())} className={primaryButton}>
        <Plus className="w-4 h-4" /> Add project
      </button>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {projects.map((p) => (
          <article key={p.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <img src={p.image} alt="" className="h-40 w-full object-cover" />
            <div className="p-5 flex-1 flex flex-col">
              <p className="text-xs text-slate-500">
                {p.category} · {p.location}
              </p>
              <h3 className="font-semibold text-[#0B1F3B] mt-1">{p.title}</h3>
              <p className="text-xs text-slate-600 mt-1 flex-1">{p.specs}</p>
              <div className="flex items-center justify-between gap-2 mt-4">
                <EditButton label={p.title} onClick={() => setDraft({ ...p })} />
                <DeleteButton label={p.title} onDelete={() => run(() => deleteProject(p.id), 'Project deleted')} />
              </div>
            </div>
          </article>
        ))}
      </div>

      {draft && (
        <Modal title={draft.id ? 'Edit project' : 'Add project'} onClose={() => setDraft(null)} onSave={save}>
          <Field label="Project name" className="sm:col-span-2">
            <input required autoFocus value={draft.title} onChange={(e) => set({ title: e.target.value })} className={inputClass} />
          </Field>
          <Field label="Place">
            <input required value={draft.location} onChange={(e) => set({ location: e.target.value })} placeholder="Anantapur" className={inputClass} />
          </Field>
          <Field label="Lift type">
            <select value={draft.category} onChange={(e) => set({ category: e.target.value })} className={inputClass}>
              {lifts.map((l) => (
                <option key={l.id}>{l.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Details" className="sm:col-span-2">
            <input value={draft.specs} onChange={(e) => set({ specs: e.target.value })} placeholder="8 Persons · G+4 · MRL" className={inputClass} />
          </Field>
          <ImageField key={draft.id ?? 'new'} label="Photo" value={draft.image} onChange={(image) => set({ image })} />
          <Field label="Description" className="sm:col-span-2">
            <textarea rows={3} value={draft.description} onChange={(e) => set({ description: e.target.value })} className={inputClass} />
          </Field>
        </Modal>
      )}
    </div>
  );
}
