import { useState, type ChangeEvent } from 'react';
import { Eye, EyeOff, Play, Plus, Upload } from 'lucide-react';
import VideoLightboxModal from '../components/VideoLightboxModal';
import {
  getYoutubeThumb,
  parseVideoUrl,
  useEskoStore,
  type VideoItem,
  type VideoPlacement,
} from '../context/EskoStoreContext';
import { inputClass, primaryButton, quietButton, useAdminActions } from './actions';
import { DeleteButton, EditButton, Field, ImageField, Modal } from './ui';

type Draft = Omit<VideoItem, 'id' | 'createdAt'> & { id?: string };

const FALLBACK_COVER = '/images/hero-seamless.jpg';

const SOURCE_NAMES = {
  youtube: 'YouTube link found. The cover photo is added automatically.',
  instagram: 'Instagram link found. Choose a cover photo below; the post must be public.',
  vimeo: 'Vimeo link found.',
};

function linkHint(url: string) {
  if (!url) return 'Paste a YouTube, YouTube Shorts or Instagram Reel link.';
  const { type } = parseVideoUrl(url);
  if (type !== 'direct') return SOURCE_NAMES[type];
  return /\.(mp4|webm|mov)(\?|$)/i.test(url)
    ? 'Video file found.'
    : 'This does not look like a video link. Copy it from the Share button on YouTube or Instagram.';
}

export default function VideosTab() {
  const { videos, lifts, addVideo, updateVideo, deleteVideo, uploadFile } = useEskoStore();
  const { run, busy } = useAdminActions();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [preview, setPreview] = useState<VideoItem | null>(null);
  const set = (patch: Partial<Draft>) => setDraft((d) => d && { ...d, ...patch });

  const blank = (): Draft => ({
    title: '',
    category: lifts[0]?.name ?? 'Passenger Lifts',
    location: '',
    description: '',
    url: '',
    thumbnail: '',
    placement: 'showcase',
    duration: '',
    published: true,
  });

  const save = async () => {
    if (!draft) return;
    const { id, ...video } = draft;
    const url = video.url.trim();
    const payload = { ...video, url, thumbnail: video.thumbnail || getYoutubeThumb(url) || FALLBACK_COVER };
    const saved = await run(
      () => (id ? updateVideo(id, payload) : addVideo(payload)),
      id ? 'Video saved' : 'Video added to the website'
    );
    if (saved) setDraft(null);
  };

  const upload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) run(async () => set({ url: await uploadFile(file) }), `${file.name} uploaded`);
  };

  return (
    <div className="space-y-5">
      <button type="button" onClick={() => setDraft(blank())} className={primaryButton}>
        <Plus className="w-4 h-4" /> Add video
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {videos.map((v) => (
          <article key={v.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <button
              type="button"
              onClick={() => setPreview(v)}
              aria-label={`Play ${v.title}`}
              className="relative aspect-video bg-slate-900 cursor-pointer"
            >
              <img src={v.thumbnail || FALLBACK_COVER} alt="" className={`w-full h-full object-cover ${v.published ? '' : 'opacity-40'}`} />
              <span className="absolute inset-0 m-auto w-11 h-11 rounded-full bg-white text-[#0B1F3B] flex items-center justify-center">
                <Play className="w-4 h-4 fill-current ml-0.5" />
              </span>
            </button>
            <div className="p-5 flex-1 flex flex-col">
              <p className="text-xs text-slate-500">
                {[v.category, v.location, v.published ? '' : 'Hidden'].filter(Boolean).join(' · ')}
              </p>
              <h3 className="font-semibold text-[#0B1F3B] mt-1 flex-1">{v.title}</h3>
              <div className="flex items-center gap-2 mt-4">
                <button
                  type="button"
                  onClick={() =>
                    run(
                      () => updateVideo(v.id, { published: !v.published }),
                      v.published ? 'Video hidden from the website' : 'Video is now on the website'
                    )
                  }
                  className={`${quietButton} flex-1`}
                >
                  {v.published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  {v.published ? 'Hide' : 'Show'}
                </button>
                <EditButton label={v.title} onClick={() => setDraft({ ...v })} />
                <DeleteButton label={v.title} onDelete={() => run(() => deleteVideo(v.id), 'Video deleted')} />
              </div>
            </div>
          </article>
        ))}
      </div>

      {draft && (
        <Modal title={draft.id ? 'Edit video' : 'Add video'} onClose={() => setDraft(null)} onSave={save}>
          <Field label="Video link" hint={linkHint(draft.url)} className="sm:col-span-2">
            <input required autoFocus value={draft.url} onChange={(e) => set({ url: e.target.value })} placeholder="https://www.instagram.com/reel/…" className={inputClass} />
          </Field>
          <Field label="Title" className="sm:col-span-2">
            <input required value={draft.title} onChange={(e) => set({ title: e.target.value })} className={inputClass} />
          </Field>
          <Field label="Lift type">
            <select value={draft.category} onChange={(e) => set({ category: e.target.value })} className={inputClass}>
              {lifts.map((l) => (
                <option key={l.id}>{l.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Place">
            <input required value={draft.location} onChange={(e) => set({ location: e.target.value })} placeholder="Anantapur" className={inputClass} />
          </Field>
          <Field label="Where it shows">
            <select value={draft.placement} onChange={(e) => set({ placement: e.target.value as VideoPlacement })} className={inputClass}>
              <option value="showcase">Installations section</option>
              <option value="story">Brand story</option>
              <option value="hero">Home page background</option>
            </select>
          </Field>
          <Field label="Length (optional)">
            <input value={draft.duration} onChange={(e) => set({ duration: e.target.value })} placeholder="01:30" className={inputClass} />
          </Field>
          <ImageField key={draft.id ?? 'new'} label="Cover photo" value={draft.thumbnail} onChange={(thumbnail) => set({ thumbnail })} automatic="Automatic" />
          <Field label="Description (optional)" className="sm:col-span-2">
            <textarea rows={2} value={draft.description} onChange={(e) => set({ description: e.target.value })} className={inputClass} />
          </Field>
          <label className={`${quietButton} sm:col-span-2 justify-self-start`}>
            <Upload className="w-3.5 h-3.5" />
            {busy ? 'Please wait…' : 'Or upload a video file'}
            <input type="file" accept="video/mp4,video/webm,video/quicktime" onChange={upload} className="sr-only" />
          </label>
        </Modal>
      )}

      <VideoLightboxModal video={preview} onClose={() => setPreview(null)} />
    </div>
  );
}
