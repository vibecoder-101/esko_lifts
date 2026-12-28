import { useMemo, useState, type DragEvent } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  Film,
  Info,
  Link2,
  Loader2,
  Play,
  Plus,
  Upload,
} from 'lucide-react';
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
import {
  extractVideoPosterAndDuration,
  formatBytes,
  MAX_UPLOAD_BYTES,
} from '../lib/mediaUpload';
import { inputClass, primaryButton, quietButton, useAdminActions } from './actions';
import { DeleteButton, EditButton, Field, ImageField, Modal, SectionHeader } from './ui';

type Draft = Omit<VideoItem, 'id' | 'createdAt'> & { id?: string };
type VideoSourceMode = 'device' | 'link';

const FALLBACK_COVER = '/images/hero-seamless.jpg';

const SOURCE_NAMES = {
  youtube: 'YouTube link found. The cover photo is added automatically.',
  instagram: 'Instagram link found. Choose a cover photo below; the post must be public.',
  vimeo: 'Vimeo link found.',
};

function linkHint(url: string) {
  if (!url) {
    return 'Paste a local /videos/… MP4 path, YouTube, YouTube Shorts, Vimeo, or Instagram Reel link.';
  }
  const { type } = parseVideoUrl(url);
  if (type !== 'direct') return SOURCE_NAMES[type];
  return /\.(mp4|webm|mov)(\?|$)/i.test(url) || url.startsWith('/api/media/')
    ? 'Direct video file found (works on all placements including Home Hero).'
    : 'This does not look like a video link. Use a /videos/*.mp4 path or copy a Share link from YouTube or Instagram.';
}

const getPlacementMeta = (value: VideoPlacement) =>
  VIDEO_PLACEMENTS.find((p) => p.value === value) ?? VIDEO_PLACEMENTS[0];

const isStoredUploadUrl = (url: string) =>
  url.startsWith('/api/media/') || url.startsWith('/uploads/');

export default function VideosTab() {
  const { videos, lifts, addVideo, updateVideo, deleteVideo, uploadFile } = useEskoStore();
  const { run, busy } = useAdminActions();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [sourceMode, setSourceMode] = useState<VideoSourceMode>('device');
  const [preview, setPreview] = useState<VideoItem | null>(null);
  const [activeFilter, setActiveFilter] = useState<'all' | VideoPlacement>('all');

  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [saveError, setSaveError] = useState('');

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

  /** Published video IDs ordered per placement so we can flag active vs backup on single-slot sections. */
  const publishedByPlacement = useMemo(() => {
    const map = {} as Record<VideoPlacement, VideoItem[]>;
    for (const p of VIDEO_PLACEMENTS) map[p.value] = [];
    for (const v of sortedVideos) {
      if (v.published) map[v.placement].push(v);
    }
    return map;
  }, [sortedVideos]);

  const activePlacementMeta =
    activeFilter === 'all' ? null : getPlacementMeta(activeFilter);
  const activePublishedCount = activePlacementMeta
    ? publishedByPlacement[activePlacementMeta.value].length
    : 0;

  const filteredVideos = useMemo(
    () =>
      activeFilter === 'all'
        ? sortedVideos
        : sortedVideos.filter((v) => v.placement === activeFilter),
    [activeFilter, sortedVideos]
  );

  const openNew = () => {
    const targetPlacement = activeFilter === 'all' ? 'showcase' : activeFilter;
    const nextOrder =
      sortedVideos
        .filter((v) => v.placement === targetPlacement)
        .reduce((max, v) => Math.max(max, v.sortOrder ?? 0), 0) + 1;
    setDraft({
      title: '',
      category: lifts[0]?.name ?? 'Passenger Lifts',
      location: '',
      description: '',
      url: '',
      thumbnail: '',
      placement: targetPlacement,
      duration: '',
      sortOrder: nextOrder,
      published: true,
    });
    setSourceMode('device');
    setUploadStatus('');
    setUploadError('');
    setSaveError('');
  };

  const openEdit = (video: VideoItem) => {
    setDraft({ ...video });
    setSourceMode(isStoredUploadUrl(video.url) ? 'device' : 'link');
    setUploadStatus('');
    setUploadError('');
    setSaveError('');
  };

  const closeModal = () => {
    setDraft(null);
    setUploadStatus('');
    setUploadError('');
    setSaveError('');
  };

  const save = async () => {
    if (!draft) return;
    const url = draft.url.trim();
    if (!url) {
      setSaveError(
        sourceMode === 'device'
          ? 'Please upload a video from your device first, or switch to "Paste link".'
          : 'Please enter a valid video link or /videos/*.mp4 path.'
      );
      return;
    }
    setSaveError('');

    const { id, ...video } = draft;
    const orderVal = Number.isFinite(Number(video.sortOrder))
      ? Math.trunc(Number(video.sortOrder))
      : 0;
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
    if (saved) closeModal();
  };

  const movePlacement = (video: VideoItem, nextPlacement: VideoPlacement) => {
    if (nextPlacement === video.placement) return;
    const label = VIDEO_PLACEMENT_LABEL[nextPlacement] ?? nextPlacement;
    run(() => updateVideo(video.id, { placement: nextPlacement }), `Moved to ${label}`);
  };

  const handleVideoFile = async (file: File | undefined) => {
    if (!file || !draft) return;
    setUploadError('');
    setSaveError('');
    setUploadStatus('');

    const validType =
      file.type.startsWith('video/') || /\.(mp4|webm|mov)$/i.test(file.name);
    if (!validType) {
      setUploadError('Please choose an MP4, WebM, or MOV video file.');
      return;
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      setUploadError(
        `This video is ${formatBytes(file.size)}. Maximum upload is 4 MB — trim or compress below 4 MB, or switch to "Paste link".`
      );
      return;
    }

    setUploadingVideo(true);
    try {
      const [uploadedUrl, meta] = await Promise.all([
        uploadFile(file),
        extractVideoPosterAndDuration(file),
      ]);

      let posterUrl = draft.thumbnail;
      if (!posterUrl && meta.poster) {
        try {
          posterUrl = await uploadFile(meta.poster);
        } catch {
          // Keep going gracefully if poster upload fails.
        }
      }

      setDraft((prev) =>
        prev
          ? {
              ...prev,
              url: uploadedUrl,
              duration: prev.duration || meta.duration,
              thumbnail: prev.thumbnail || posterUrl,
            }
          : prev
      );
      setUploadStatus(file.name);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Video upload failed.');
    } finally {
      setUploadingVideo(false);
    }
  };

  const onDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragActive(false);
    void handleVideoFile(e.dataTransfer.files?.[0]);
  };

  const previewDraft = () => {
    if (!draft || !draft.url.trim()) return;
    setPreview({
      id: draft.id ?? 'preview',
      title: draft.title || 'Video preview',
      category: draft.category,
      location: draft.location,
      description: draft.description,
      url: draft.url.trim(),
      thumbnail: draft.thumbnail || getYoutubeThumb(draft.url) || FALLBACK_COVER,
      placement: draft.placement,
      duration: draft.duration,
      sortOrder: draft.sortOrder,
      published: draft.published,
      createdAt: '',
    });
  };

  const draftPlacementMeta = draft ? getPlacementMeta(draft.placement) : null;
  const draftOtherPublishedCount = draft
    ? publishedByPlacement[draft.placement].filter((v) => v.id !== draft.id).length
    : 0;
  const draftExceedsCapacity =
    Boolean(draft && draftPlacementMeta) &&
    draft!.published &&
    draftOtherPublishedCount >= draftPlacementMeta!.recommendedMax;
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
          <button type="button" onClick={openNew} className={primaryButton}>
            <Plus className="w-4 h-4" /> Add video
          </button>
          <p className="text-xs text-slate-500 leading-snug max-w-md">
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
            const pubCount = publishedByPlacement[p.value].length;
            const over = pubCount > p.recommendedMax;
            return (
              <button
                key={p.value}
                type="button"
                onClick={() => setActiveFilter(p.value)}
                title={`${p.description} (${pubCount}/${p.recommendedMax} published)`}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1E5EFF] text-white border-[#1E5EFF]'
                    : over
                    ? 'bg-amber-50 text-amber-900 border-amber-300 hover:border-amber-400'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-[#1E5EFF] hover:text-[#0B1F3B]'
                }`}
              >
                <span>{p.shortLabel}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                    active
                      ? 'bg-white/20 text-white'
                      : over
                      ? 'bg-amber-200/80 text-amber-900'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {counts[p.value] || 0}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Section Space & Where-to-Find Banner */}
        {activePlacementMeta && (() => {
          const isOver = activePublishedCount > activePlacementMeta.recommendedMax;
          const isFull = activePublishedCount === activePlacementMeta.recommendedMax;
          return (
            <div
              className={`rounded-xl border px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                isOver
                  ? 'bg-amber-50 border-amber-200 text-amber-900'
                  : 'bg-[#FAFBFD] border-slate-200/90 text-slate-700'
              }`}
            >
              <div className="flex items-start gap-2.5 min-w-0">
                {isOver ? (
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                ) : (
                  <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#1E5EFF]" />
                )}
                <div className="space-y-0.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-[#0B1F3B]">
                      {activePlacementMeta.label}
                    </span>
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                        isOver
                          ? 'bg-amber-200/80 text-amber-900'
                          : isFull
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200/70 text-slate-700'
                      }`}
                    >
                      {activePublishedCount} / {activePlacementMeta.recommendedMax}{' '}
                      {activePlacementMeta.recommendedMax === 1 ? 'slot used' : 'recommended'}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed">
                    {isOver
                      ? `More than ${activePlacementMeta.recommendedMax} published ${
                          activePlacementMeta.recommendedMax === 1 ? 'video is' : 'videos are'
                        } assigned here. ${activePlacementMeta.layoutHint}`
                      : activePlacementMeta.layoutHint}{' '}
                    <span className="text-slate-500">
                      Where to view: {activePlacementMeta.whereToFind}
                    </span>
                  </p>
                </div>
              </div>
              <a
                href={activePlacementMeta.livePath}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-[#1E5EFF] text-xs font-semibold text-[#0B1F3B] shrink-0 self-start sm:self-center transition-colors"
              >
                <span>Open {activePlacementMeta.section}</span>
                <ExternalLink className="w-3 h-3 text-[#1E5EFF]" />
              </a>
            </div>
          );
        })()}
      </div>

      {/* Filtered Empty State */}
      {filteredVideos.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 px-6 py-12 sm:py-14 text-center">
          <div className="w-12 h-12 rounded-xl bg-[#F3F5F8] text-[#1E5EFF] flex items-center justify-center mx-auto mb-3">
            <Film className="w-6 h-6" />
          </div>
          <p className="font-semibold text-[#0B1F3B]">
            No videos assigned to{' '}
            {activeFilter === 'all' ? 'the website yet' : VIDEO_PLACEMENT_LABEL[activeFilter]}
          </p>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto leading-relaxed">
            {activePlacementMeta
              ? `${activePlacementMeta.layoutHint} Add one below or move an existing video here using its inline section switcher.`
              : 'Add your first video to display it dynamically across the website.'}
          </p>
          <button
            type="button"
            onClick={openNew}
            className={`${primaryButton} mt-5`}
          >
            <Plus className="w-4 h-4" />
            <span>
              {activePlacementMeta
                ? `Add video to ${activePlacementMeta.shortLabel}`
                : 'Add video'}
            </span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredVideos.map((v) => {
            const thumb = v.thumbnail || getYoutubeThumb(v.url) || FALLBACK_COVER;
            const placementMeta = getPlacementMeta(v.placement);
            const nonDirectHero =
              v.placement === 'hero' && parseVideoUrl(v.url).type !== 'direct';
            const slotRank = publishedByPlacement[v.placement].findIndex((x) => x.id === v.id);
            const isBackupSlot =
              Boolean(placementMeta.singleSlot) && v.published && slotRank > 0;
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
                  <span
                    title={placementMeta.label}
                    className="absolute top-3 left-3 z-[2] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#061224]/84 backdrop-blur-sm text-[10px] font-bold uppercase tracking-[0.12em] text-white border border-white/15"
                  >
                    <span className="text-[#00B4FF] tabular-nums">#{v.sortOrder ?? 0}</span>
                    <span>{placementMeta.shortLabel}</span>
                  </span>
                  {v.duration && (
                    <span className="absolute top-3 right-3 z-[2] px-2 py-0.5 rounded bg-[#061224]/84 backdrop-blur-sm text-[11px] font-semibold text-white tabular-nums">
                      {v.duration}
                    </span>
                  )}
                  <span className="absolute inset-0 z-[2] m-auto w-11 h-11 rounded-full bg-white/95 group-hover:bg-[#1E5EFF] text-[#0B1F3B] group-hover:text-white flex items-center justify-center shadow-lg transition-colors">
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  </span>
                  {!v.published ? (
                    <span className="absolute bottom-3 left-3 z-[2] px-2.5 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-bold uppercase tracking-wider">
                      Hidden
                    </span>
                  ) : isBackupSlot ? (
                    <span className="absolute bottom-3 left-3 z-[2] px-2.5 py-0.5 rounded-full bg-amber-500/95 text-white text-[10px] font-bold uppercase tracking-wider">
                      Backup · not shown
                    </span>
                  ) : null}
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
                      {VIDEO_PLACEMENTS.map((p) => {
                        const used = publishedByPlacement[p.value].filter((x) => x.id !== v.id).length;
                        const status = used >= p.recommendedMax ? 'full' : `${used}/${p.recommendedMax}`;
                        return (
                          <option key={p.value} value={p.value}>
                            {p.label} ({status}){p.directOnly ? ' · MP4 only' : ''}
                          </option>
                        );
                      })}
                    </select>
                  </label>

                  {nonDirectHero && (
                    <p className="flex items-start gap-1.5 text-[11px] font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-2">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600" />
                      <span>
                        Hero background only plays direct MP4/WebM files. Switch section or replace URL.
                      </span>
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
                      {v.published ? (
                        <EyeOff className="w-3.5 h-3.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
                      {v.published ? 'Hide' : 'Show'}
                    </button>
                    <EditButton label={v.title} onClick={() => openEdit(v)} />
                    <DeleteButton
                      label={v.title}
                      onDelete={() => run(() => deleteVideo(v.id), 'Video deleted')}
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {draft && (
        <Modal
          title={draft.id ? 'Edit video' : 'Add video'}
          onClose={closeModal}
          onSave={save}
          saveDisabled={uploadingVideo}
        >
          {/* Prominent Video Source Selector */}
          <div className="sm:col-span-2 rounded-xl bg-[#FAFBFD] border border-slate-200 p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <span className="text-xs font-semibold text-slate-700">Video source</span>
              <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-200/70 gap-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setSourceMode('device');
                    setSaveError('');
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                    sourceMode === 'device'
                      ? 'bg-white text-[#0B1F3B] shadow-sm'
                      : 'text-slate-600 hover:text-[#0B1F3B]'
                  }`}
                >
                  <Upload className="w-3.5 h-3.5" />
                  From device
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSourceMode('link');
                    setUploadError('');
                    setSaveError('');
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                    sourceMode === 'link'
                      ? 'bg-white text-[#0B1F3B] shadow-sm'
                      : 'text-slate-600 hover:text-[#0B1F3B]'
                  }`}
                >
                  <Link2 className="w-3.5 h-3.5" />
                  Paste link
                </button>
              </div>
            </div>

            {sourceMode === 'device' ? (
              <div className="space-y-3">
                <label
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={onDrop}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-4 rounded-xl border-2 border-dashed transition-colors cursor-pointer ${
                    dragActive
                      ? 'border-[#1E5EFF] bg-[#1E5EFF]/5'
                      : 'border-slate-300 bg-white hover:border-[#1E5EFF]'
                  } ${uploadingVideo ? 'opacity-75 pointer-events-none' : ''}`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-11 h-11 rounded-xl bg-[#1E5EFF]/10 text-[#1E5EFF] flex items-center justify-center shrink-0">
                      {uploadingVideo ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <Upload className="w-5 h-5" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0B1F3B]">
                        {uploadingVideo
                          ? 'Uploading video & extracting cover…'
                          : draft.url && isStoredUploadUrl(draft.url)
                          ? 'Replace video from device'
                          : 'Add video from device'}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        MP4, WebM, MOV · Max 4 MB · Plays muted (no music)
                      </p>
                    </div>
                  </div>
                  <span className="self-start sm:self-center px-4 py-2 rounded-lg bg-[#0B1F3B] text-white text-xs font-semibold shrink-0">
                    Choose file
                  </span>
                  <input
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      void handleVideoFile(file);
                    }}
                    className="sr-only"
                  />
                </label>

                {draft.url && (
                  <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-lg bg-emerald-50 border border-emerald-200 px-3.5 py-2.5">
                    <div className="flex items-center gap-2 min-w-0 text-xs font-medium text-emerald-800">
                      <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                      <span className="truncate">
                        {uploadStatus ? `${uploadStatus} ready` : 'Video linked'} · {draft.url}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={previewDraft}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-emerald-200 text-xs font-semibold text-[#0B1F3B] hover:border-[#1E5EFF] cursor-pointer shrink-0"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      Preview
                    </button>
                  </div>
                )}

                {uploadError && (
                  <p role="alert" className="text-xs font-medium text-red-600">
                    {uploadError}
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                <input
                  autoFocus
                  value={draft.url}
                  onChange={(e) => {
                    setSaveError('');
                    set({ url: e.target.value });
                  }}
                  placeholder="/videos/example.mp4 or https://www.instagram.com/reel/…"
                  className={inputClass}
                />
                <p className="text-xs text-slate-500">{linkHint(draft.url)}</p>
              </div>
            )}

            {saveError && (
              <p role="alert" className="text-xs font-medium text-red-600">
                {saveError}
              </p>
            )}
          </div>

          <SectionHeader title="Video Details" />

          <Field label="Title" className="sm:col-span-2">
            <input
              required
              value={draft.title}
              onChange={(e) => set({ title: e.target.value })}
              placeholder="e.g. Glass-Door Villa Home Lift"
              className={inputClass}
            />
          </Field>
          <Field label="Lift type">
            <select
              value={draft.category}
              onChange={(e) => set({ category: e.target.value })}
              className={inputClass}
            >
              {lifts.map((l) => (
                <option key={l.id}>{l.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Place">
            <input
              required
              value={draft.location}
              onChange={(e) => set({ location: e.target.value })}
              placeholder="Private Residence"
              className={inputClass}
            />
          </Field>

          <SectionHeader title="Placement & Order" />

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
              {VIDEO_PLACEMENTS.map((p) => {
                const used = publishedByPlacement[p.value].filter((x) => x.id !== draft.id).length;
                const status = used >= p.recommendedMax ? `${used}/${p.recommendedMax} full` : `${used}/${p.recommendedMax}`;
                return (
                  <option key={p.value} value={p.value}>
                    {p.label} ({status}){p.directOnly ? ' · MP4 only' : ''}
                  </option>
                );
              })}
            </select>
          </Field>

          {draftExceedsCapacity && draftPlacementMeta && (
            <div className="sm:col-span-2 flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-900">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
              <span>
                <strong>Heads up:</strong> {draftPlacementMeta.shortLabel} already has{' '}
                {draftOtherPublishedCount} published{' '}
                {draftOtherPublishedCount === 1 ? 'video' : 'videos'} (recommended max:{' '}
                {draftPlacementMeta.recommendedMax}). {draftPlacementMeta.layoutHint}
              </span>
            </div>
          )}

          {draftIsNonDirectHero && (
            <div className="sm:col-span-2 flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-800">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
              <span>
                The Home page hero background requires a direct <code>.mp4</code> or{' '}
                <code>.webm</code> file (YouTube/Instagram/Vimeo links will not autoplay as a
                background video).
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
          <Field label="Length (optional)" hint="Auto-filled for device uploads when supported.">
            <input
              value={draft.duration}
              onChange={(e) => set({ duration: e.target.value })}
              placeholder="0:38"
              className={inputClass}
            />
          </Field>

          <SectionHeader title="Cover Photo" />

          <ImageField
            key={draft.id ?? 'new'}
            label="Cover photo"
            value={draft.thumbnail}
            onChange={(thumbnail) => set({ thumbnail })}
            automatic="Automatic"
          />

          <Field label="Description (optional)" className="sm:col-span-2">
            <textarea
              rows={2}
              value={draft.description}
              onChange={(e) => set({ description: e.target.value })}
              className={inputClass}
            />
          </Field>
        </Modal>
      )}

      <VideoLightboxModal video={preview} onClose={() => setPreview(null)} />
    </div>
  );
}
