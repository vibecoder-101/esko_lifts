import { useMemo, useState, type ChangeEvent } from 'react';
import { AlertTriangle, Eye, EyeOff, Film, Play, Plus, Upload } from 'lucide-react';
import VideoLightboxModal from '../components/VideoLightboxModal';
import {
  getYoutubeThumb,
  parseVideoUrl,
  useEskoStore,
  VIDEO_PLACEMENT_LABEL,
  VIDEO_PLACEMENTS,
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
  if (!url) return 'Paste a local /videos/… MP4 path, YouTube, YouTube Shorts, Vimeo, or Instagram Reel link.';
  const { type } = parseVideoUrl(url);
  if (type !== 'direct') return SOURCE_NAMES[type];
  return /\.(mp4|webm|mov)(\?|$)/i.test(url)
    ? 'Direct video file link found (works on all placements including Home Hero).'
    : 'This does not look like a video link. Use a /videos/*.mp4 path or copy a Share link from YouTube or Instagram.';
}

const getPlacementMeta = (value: VideoPlacement) =>
  VIDEO_PLACEMENTS.find((p) => p.value === value) ?? VIDEO_PLACEMENTS[0];

export default function VideosTab() {
  const { videos, lifts, addVideo, updateVideo, deleteVideo, uploadFile } = useEskoStore();
  const { run, busy } = useAdminActions();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [preview, setPreview] = useState<VideoItem | null>(null);
  const [activeFilter, setActiveFilter] = useState<'all' | VideoPlacement>('all');

  const set = (patch: Partial<Draft>) => setDraft((d) => d && { ...d, ...patch });

  const sortedVideos = useMemo(
    () =>
      [...videos].sort(
        (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || b.createdAt.localeCompare(a.createdAt)
      ),
    [videos]
  );

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: videos.length };
    for (const p of VIDEO_PLACEMENTS) map[p.value] = 0;
    for (const v of videos) map[v.placement] = (map[v.placement] || 0) + 1;
    return map;
  }, [videos]);

  const filteredVideos = useMemo(
    () => (activeFilter === 'all' ? sortedVideos : sortedVideos.filter((v) => v.placement === activeFilter)),
    [activeFilter, sortedVideos]
  );

  const blank = (): Draft => ({
    title: '',
    category: lifts[0]?.name ?? 'Passenger Lifts',
    location: '',
    description: '',
    url: '',
    thumbnail: '',
    placement: activeFilter === 'all' ? 'showcase' : activeFilter,
    duration: '',
    sortOrder:
      sortedVideos
        .filter((v) => v.placement === (activeFilter === 'all' ? 'showcase' : activeFilter))
        .reduce((max, v) => Math.max(max, v.sortOrder ?? 0), 0) + 1,
    published: true,
  });

  const save = async () => {
    if (!draft) return;
    const { id, ...video } = draft;
    const url = video.url.trim();
    const orderVal = Number.isFinite(Number(video.sortOrder)) ? Math.trunc(Number(video.sortOrder)) : 0;
    const payload = {
      ...video,
      url,
      sortOrder: orderVal,
      thumbnail: video.thumbnail || getYoutubeThumb(url) || FALLBACK_COVER,
    };
    const saved = await run(
      () => (id ? updateVideo(id, payload) : addVideo(payload)),
      id ? 'Video saved' : 'Video added to the website'
    );
    if (saved) setDraft(null);
  };

  const movePlacement = (video: VideoItem, nextPlacement: VideoPlacement) => {
    if (nextPlacement === video.placement) return;
    const label = VIDEO_PLACEMENT_LABEL[nextPlacement] ?? nextPlacement;
    run(() => updateVideo(video.id, { placement: nextPlacement }), `Moved to ${label}`);
  };

  const upload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) run(async () => set({ url: await uploadFile(file) }), `${file.name} uploaded`);
  };

  const draftPlacementMeta = draft ? getPlacementMeta(draft.placement) : null;
  const draftIsNonDirectHero =
    Boolean(draft) &&
    draft!.placement === 'hero' &&
    draft!.url.trim().length > 0 &&
    parseVideoUrl(draft!.url).type !== 'direct';

  return (
    <div className="space-y-5">
      {/* Top Action + Filter Pills */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button type="button" onClick={() => setDraft(blank())} className={primaryButton}>
            <Plus className="w-4 h-4" /> Add video
          </button>
          <p className="text-xs text-slate-500">
            Use the <span className="font-semibold text-[#0B1F3B]">Show on…</span> switcher on any card to move videos between pages instantly.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveFilter('all')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
              activeFilter === 'all'
                ? 'bg-[#0B1F3B] text-white border-[#0B1F3B]'
                : 'bg-white text-slate-600 border-slate-200 hover:border-[#1E5EFF] hover:text-[#0B1F3B]'
            }`}
          >
            <span>All</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                activeFilter === 'all' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {counts.all}
            </span>
          </button>

          {VIDEO_PLACEMENTS.map((p) => {
            const active = activeFilter === p.value;
            return (
              <button
                key={p.value}
                type="button"
                onClick={() => setActiveFilter(p.value)}
                title={p.description}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1E5EFF] text-white border-[#1E5EFF]'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-[#1E5EFF] hover:text-[#0B1F3B]'
                }`}
              >
                <span>{p.shortLabel}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                    active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {counts[p.value] || 0}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filtered Empty State */}
      {filteredVideos.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
          <div className="w-12 h-12 rounded-xl bg-[#F3F5F8] text-[#1E5EFF] flex items-center justify-center mx-auto mb-3">
            <Film className="w-6 h-6" />
          </div>
          <p className="font-semibold text-[#0B1F3B]">
            No videos assigned to {activeFilter === 'all' ? 'the website yet' : VIDEO_PLACEMENT_LABEL[activeFilter]}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Add a new video or move an existing one here using its inline section switcher.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredVideos.map((v) => {
            const thumb = v.thumbnail || getYoutubeThumb(v.url) || FALLBACK_COVER;
            const placementLabel = VIDEO_PLACEMENT_LABEL[v.placement] ?? v.placement;
            const nonDirectHero = v.placement === 'hero' && parseVideoUrl(v.url).type !== 'direct';
            return (
              <article
                key={v.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => setPreview(v)}
                  aria-label={`Play ${v.title}`}
                  className="group relative aspect-video bg-[#0B1F3B] overflow-hidden cursor-pointer"
                >
                  {/* Soft blurred backdrop so portrait Reels look intentional alongside landscape clips */}
                  <img
                    src={thumb}
                    alt=""
                    aria-hidden="true"
                    className={`absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-45 ${
                      v.published ? '' : 'grayscale'
                    }`}
                  />
                  <img
                    src={thumb}
                    alt=""
                    className={`relative z-[1] w-full h-full object-contain transition-transform duration-500 group-hover:scale-105 ${
                      v.published ? '' : 'opacity-40'
                    }`}
                  />
                  <span className="absolute top-3 left-3 z-[2] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#061224]/82 backdrop-blur-sm text-[10px] font-bold uppercase tracking-[0.12em] text-white border border-white/15">
                    <span className="text-[#00B4FF] tabular-nums">#{v.sortOrder ?? 0}</span>
                    <span className="truncate max-w-[170px]">{placementLabel}</span>
                  </span>
                  {v.duration && (
                    <span className="absolute top-3 right-3 z-[2] px-2 py-0.5 rounded bg-[#061224]/82 backdrop-blur-sm text-[11px] font-semibold text-white tabular-nums">
                      {v.duration}
                    </span>
                  )}
                  <span className="absolute inset-0 z-[2] m-auto w-11 h-11 rounded-full bg-white/95 group-hover:bg-[#1E5EFF] text-[#0B1F3B] group-hover:text-white flex items-center justify-center shadow-lg transition-colors">
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  </span>
                  {!v.published && (
                    <span className="absolute bottom-3 left-3 z-[2] px-2.5 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-bold uppercase tracking-wider">
                      Hidden
                    </span>
                  )}
                </button>

                <div className="p-5 flex-1 flex flex-col gap-3">
                  <div>
                    <p className="text-xs text-slate-500">
                      {[v.category, v.location].filter(Boolean).join(' · ')}
                    </p>
                    <h3 className="font-semibold text-[#0B1F3B] mt-1 leading-snug">{v.title}</h3>
                  </div>

                  {/* Inline 1-Click Section Switcher */}
                  <label className="mt-auto block pt-3 border-t border-slate-100">
                    <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 mb-1.5">
                      Show on…
                    </span>
                    <select
                      aria-label={`Section placement for ${v.title}`}
                      value={v.placement}
                      disabled={busy}
                      onChange={(e) => movePlacement(v, e.target.value as VideoPlacement)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-[#FAFBFD] text-xs font-semibold text-[#0B1F3B] outline-none focus:border-[#1E5EFF] focus:ring-2 focus:ring-[#1E5EFF]/15 cursor-pointer disabled:opacity-60"
                    >
                      {VIDEO_PLACEMENTS.map((p) => (
                        <option key={p.value} value={p.value}>
                          {p.label}
                          {p.directOnly ? ' (MP4 only)' : ''}
                        </option>
                      ))}
                    </select>
                  </label>

                  {nonDirectHero && (
                    <p className="flex items-start gap-1.5 text-[11px] font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-2">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600" />
                      <span>Hero background only plays direct MP4/WebM files. Switch section or replace URL.</span>
                    </p>
                  )}

                  <div className="flex items-center gap-2 pt-1">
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
            );
          })}
        </div>
      )}

      {draft && (
        <Modal title={draft.id ? 'Edit video' : 'Add video'} onClose={() => setDraft(null)} onSave={save}>
          <Field label="Video link or path" hint={linkHint(draft.url)} className="sm:col-span-2">
            <input
              required
              autoFocus
              value={draft.url}
              onChange={(e) => set({ url: e.target.value })}
              placeholder="/videos/example.mp4 or https://www.instagram.com/reel/…"
              className={inputClass}
            />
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
          <Field
            label="Where it shows"
            hint={draftPlacementMeta?.description}
            className="sm:col-span-2"
          >
            <select
              value={draft.placement}
              onChange={(e) => set({ placement: e.target.value as VideoPlacement })}
              className={inputClass}
            >
              {VIDEO_PLACEMENTS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                  {p.directOnly ? ' (direct MP4 only)' : ''}
                </option>
              ))}
            </select>
          </Field>

          {draftIsNonDirectHero && (
            <div className="sm:col-span-2 flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-800">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
              <span>
                The Home page hero background requires a direct <code>.mp4</code> or <code>.webm</code> file (YouTube/Instagram/Vimeo links will not autoplay as a background video).
              </span>
            </div>
          )}

          <Field label="Display order" hint="Lower numbers appear first within each section.">
            <input
              type="number"
              step={1}
              value={draft.sortOrder}
              onChange={(e) => set({ sortOrder: Number(e.target.value) })}
              className={inputClass}
            />
          </Field>
          <Field label="Length (optional)">
            <input value={draft.duration} onChange={(e) => set({ duration: e.target.value })} placeholder="01:30" className={inputClass} />
          </Field>
          <ImageField
            key={draft.id ?? 'new'}
            label="Cover photo"
            value={draft.thumbnail}
            onChange={(thumbnail) => set({ thumbnail })}
            automatic="Automatic"
          />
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
