/* global React, Icon */
// SpatialChat Studio — Video playlists.
// Owns playlist UI only; the playlist list itself is owned by StudioPage (passed as
// `playlists` / `setPlaylists`) so the Studio nav count stays in sync.
// Mock only: YouTube playlist imports are simulated locally (no API calls).

const {
  useState: usePlState,
  useRef: usePlRef,
  useEffect: usePlEffect,
} = React;

const YT_VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
const YT_LIST_ID = /^[A-Za-z0-9_-]{10,64}$/;
const YT_HOSTS = ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtu.be', 'www.youtu.be'];
const PL_FALLBACK_THUMB = './assets/videos/frames/clip-0-04.jpg';

/**
 * Parse a YouTube URL into a playlist or single-video reference.
 * Returns { kind: 'playlist', listId, videoId? } | { kind: 'video', videoId } | { error }.
 */
function parseYouTubeUrl(raw) {
  const text = (raw || '').trim();
  if (!text) return { error: '' };
  let url;
  try {
    url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
  } catch {
    return { error: 'That doesn’t look like a valid link.' };
  }
  const host = url.hostname.toLowerCase();
  if (!YT_HOSTS.includes(host)) return { error: 'Paste a youtube.com or youtu.be link.' };

  const listId = url.searchParams.get('list');
  let videoId = url.searchParams.get('v');
  if (host.endsWith('youtu.be')) videoId = url.pathname.slice(1).split('/')[0];
  const pathMatch = url.pathname.match(/^\/(?:shorts|embed|live)\/([^/?#]+)/);
  if (pathMatch) videoId = pathMatch[1];

  if (listId) {
    if (!YT_LIST_ID.test(listId)) return { error: 'The playlist ID in this link looks incomplete.' };
    return { kind: 'playlist', listId, videoId: YT_VIDEO_ID.test(videoId || '') ? videoId : null };
  }
  if (videoId) {
    if (!YT_VIDEO_ID.test(videoId)) return { error: 'The video ID in this link looks incomplete.' };
    return { kind: 'video', videoId };
  }
  return { error: 'Add a playlist link (with “list=”) or a video link.' };
}

const ytThumb = (videoId) => `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
const plUid = (prefix) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

function durToSeconds(dur) {
  if (!dur) return 0;
  return dur.split(':').map(Number).reduce((acc, n) => acc * 60 + (Number.isFinite(n) ? n : 0), 0);
}
function formatTotal(seconds) {
  if (!seconds) return '—';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return h ? `${h}h ${m}m` : `${m}m ${seconds % 60}s`;
}
function moveItem(list, from, to) {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return list;
  const next = list.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

/** Mock import of a YouTube playlist — local frames stand in for the fetched videos. */
const MOCK_IMPORT_MEDIA = ['./assets/videos/filmed/studio-filmed-showreel.mp4', './assets/videos/filmed/woman-presenter.mp4', './assets/videos/filmed/remote-conversation.mp4', './assets/videos/filmed/instagram-presenter.mp4', './assets/videos/filmed/studio-virtual-showreel.mp4'];

function mockYouTubeImport(listId, firstVideoId) {
  const titles = [
    ['Event recap: highlights in 3 minutes', '3:12'],
    ['Keynote — the future of hybrid work', '24:48'],
    ['Panel: building community online', '31:05'],
    ['Customer story: scaling virtual summits', '6:40'],
    ['Behind the scenes with the production team', '8:22'],
  ];
  return titles.map(([title, dur], i) => ({
    id: plUid('yt'),
    kind: 'youtube',
    title,
    dur,
    meta: 'YouTube',
    ytId: i === 0 && firstVideoId ? firstVideoId : null,
    thumb: i === 0 && firstVideoId ? ytThumb(firstVideoId) : `./assets/videos/frames/clip-${i % 3}-0${(i % 9) + 1}.jpg`,
    // Mock import: no YouTube API, so non-first items play a local stand-in clip.
    src: i === 0 && firstVideoId ? null : MOCK_IMPORT_MEDIA[i % MOCK_IMPORT_MEDIA.length],
    listId,
  }));
}

function PlThumb({ src, alt }) {
  const [failed, setFailed] = usePlState(false);
  return <img src={failed ? PL_FALLBACK_THUMB : src} alt={alt} loading="lazy" onError={() => setFailed(true)}/>;
}

function PlModal({ title, sub, onClose, children, footer }) {
  usePlEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="plat-overlay" data-studio-quiet onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="plat-modal mid studio-pl-modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="plat-modal-head">
          <div>
            <div className="plat-modal-title">{title}</div>
            {sub && <div className="plat-modal-sub">{sub}</div>}
          </div>
          <button type="button" className="plat-modal-close" aria-label="Close" onClick={onClose}><Icon.close size={18}/></button>
        </div>
        <div className="plat-modal-body">{children}</div>
        {footer && <div className="plat-modal-foot">{footer}</div>}
      </div>
    </div>
  );
}

/** Pick videos from the Studio library (recordings + clips). */
function LibraryPicker({ library, selected, onToggle, excludeIds = [] }) {
  const [query, setQuery] = usePlState('');
  const q = query.trim().toLowerCase();
  const items = library.filter((v) => !excludeIds.includes(v.libId) && (!q || `${v.title} ${v.meta}`.toLowerCase().includes(q)));
  return (
    <div className="studio-pl-picker">
      <div className="studio-pl-search"><Icon.search size={14}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search recordings and clips"/></div>
      <div className="studio-pl-picker-list">
        {items.length === 0 && <div className="studio-pl-empty-line">No videos match.</div>}
        {items.map((v) => {
          const on = selected.includes(v.libId);
          return (
            <button type="button" key={v.libId} className={`studio-pl-pick ${on ? 'on' : ''}`} onClick={() => onToggle(v.libId)} aria-pressed={on}>
              <span className="studio-pl-check">{on && <Icon.check size={11}/>}</span>
              <span className="studio-pl-thumb sm"><PlThumb src={v.thumb} alt=""/></span>
              <span className="studio-pl-pick-text"><b>{v.title}</b><small>{v.kind === 'recording' ? 'Recording' : 'Clip'} · {v.dur} · {v.meta}</small></span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function CreatePlaylistModal({ library, onClose, onCreate }) {
  const [name, setName] = usePlState('');
  const [selected, setSelected] = usePlState([]);
  const toggle = (id) => setSelected((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : cur.concat(id)));
  const valid = name.trim().length > 0;
  const submit = () => { if (valid) onCreate(name.trim(), selected); };
  return (
    <PlModal title="New playlist" sub="Group recordings and clips into a playlist you can share or embed." onClose={onClose}
      footer={<>
        <button type="button" className="plat-cta ghost" onClick={onClose}>Cancel</button>
        <button type="button" className="plat-cta" disabled={!valid} onClick={submit}><Icon.plus size={14}/> Create playlist{selected.length ? ` · ${selected.length}` : ''}</button>
      </>}>
      <div className="plat-field">
        <label htmlFor="pl-name">Playlist name</label>
        <input id="pl-name" className="plat-field-input" autoFocus value={name} maxLength={80}
          onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} placeholder="e.g. Leadership Summit highlights"/>
      </div>
      <div className="plat-field">
        <label>Add videos <span className="studio-pl-optional">optional — you can add more later</span></label>
        <LibraryPicker library={library} selected={selected} onToggle={toggle}/>
      </div>
    </PlModal>
  );
}

function YouTubePlaylistModal({ onClose, onCreate }) {
  const [url, setUrl] = usePlState('');
  const [name, setName] = usePlState('');
  const [importing, setImporting] = usePlState(false);
  const parsed = parseYouTubeUrl(url);
  const valid = !parsed.error && parsed.kind && name.trim().length > 0;
  const submit = () => {
    if (!valid || importing) return;
    setImporting(true);
    window.setTimeout(() => onCreate(name.trim(), url.trim(), parsed), 700);
  };
  return (
    <PlModal title="Create from YouTube" sub="Paste a YouTube playlist or video link, then name your playlist." onClose={onClose}
      footer={<>
        <button type="button" className="plat-cta ghost" onClick={onClose}>Cancel</button>
        <button type="button" className="plat-cta" disabled={!valid || importing} onClick={submit}>{importing ? 'Importing…' : <><Icon.upload size={14}/> Import playlist</>}</button>
      </>}>
      <div className="plat-field">
        <label htmlFor="pl-yt-url">YouTube URL</label>
        <div className={`studio-pl-url ${parsed.error ? 'bad' : parsed.kind ? 'ok' : ''}`}>
          <span className="studio-pl-yt-mark" aria-hidden="true">▶</span>
          <input id="pl-yt-url" autoFocus value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()}
            placeholder="https://www.youtube.com/playlist?list=…" spellCheck={false}/>
        </div>
        {parsed.error && <div className="studio-pl-hint bad">{parsed.error}</div>}
        {parsed.kind === 'playlist' && <div className="studio-pl-hint ok"><Icon.check size={11}/> Playlist detected · <code>{parsed.listId}</code></div>}
        {parsed.kind === 'video' && <div className="studio-pl-hint ok"><Icon.check size={11}/> Single video detected — it will start a new playlist</div>}
      </div>
      {parsed.kind === 'video' && (
        <div className="studio-pl-yt-preview"><span className="studio-pl-thumb"><PlThumb src={ytThumb(parsed.videoId)} alt="Video thumbnail"/></span><span><b>YouTube video</b><small>{parsed.videoId}</small></span></div>
      )}
      <div className="plat-field">
        <label htmlFor="pl-yt-name">Playlist name</label>
        <input id="pl-yt-name" className="plat-field-input" value={name} maxLength={80} onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()} placeholder="e.g. Customer stories"/>
      </div>
    </PlModal>
  );
}

/** Resolve a list of YouTube link strings to unique video ids; `invalid` counts bad, playlist-only or duplicate rows. */
function collectYouTubeIds(links, excludeIds = []) {
  const ids = [];
  let invalid = 0;
  links.filter((l) => l.trim()).forEach((l) => {
    const p = parseYouTubeUrl(l);
    const id = (p.kind === 'video' || p.kind === 'playlist') && p.videoId;
    if (!id || ids.includes(id) || excludeIds.includes(id)) invalid += 1;
    else ids.push(id);
  });
  return { ids, invalid };
}

/** Multi-row YouTube link input: "+ Add another link", paste several links at once, per-row validation and duplicate checks. */
function YouTubeLinksField({ links, setLinks, hint = 'each link is added separately — paste several at once', excludeIds = [] }) {
  const update = (i, value) => setLinks((cur) => cur.map((v, j) => (j === i ? value : v)));
  const onPaste = (i, e) => {
    const text = e.clipboardData.getData('text');
    const parts = text.split(/[\s,]+/).map((s) => s.trim()).filter(Boolean);
    if (parts.length < 2) return;
    e.preventDefault();
    setLinks((cur) => cur.slice(0, i).concat(parts, cur.slice(i + 1)));
  };
  const seen = new Set(excludeIds);
  return (
    <div className="plat-field">
      <label>YouTube links <span className="studio-pl-optional">{hint}</span></label>
      <div className="studio-pod-links">
        {links.map((value, i) => {
          const p = parseYouTubeUrl(value);
          const vid = p.kind === 'video' || p.kind === 'playlist' ? p.videoId : null;
          const dup = vid && seen.has(vid);
          if (vid) seen.add(vid);
          const bad = p.error || (p.kind === 'playlist' && !p.videoId) || dup;
          return (
            <div key={i} className="studio-pod-link-row">
              <div className={`studio-pl-url ${bad ? 'bad' : vid ? 'ok' : ''}`}>
                {vid ? <span className="studio-pl-thumb xs"><PlThumb src={ytThumb(vid)} alt=""/></span> : <span className="studio-pl-yt-mark" aria-hidden="true">▶</span>}
                <input value={value} autoFocus={i === links.length - 1 && i > 0} onChange={(e) => update(i, e.target.value)} onPaste={(e) => onPaste(i, e)}
                  aria-label={`YouTube link ${i + 1}`} placeholder="https://www.youtube.com/watch?v=…" spellCheck={false}/>
              </div>
              <button type="button" className="studio-pod-row-btn" aria-label={`Remove link ${i + 1}`} disabled={links.length === 1 && !value}
                onClick={() => setLinks((cur) => (cur.length === 1 ? [''] : cur.filter((_, j) => j !== i)))}><Icon.close size={12}/></button>
              {(p.error || dup || (p.kind === 'playlist' && !p.videoId)) && (
                <div className="studio-pl-hint bad">{dup ? (excludeIds.includes(vid) ? 'Already in this list' : 'Duplicate link') : p.kind === 'playlist' ? 'Playlist links aren’t supported here — use a video link' : p.error}</div>
              )}
            </div>
          );
        })}
      </div>
      <button type="button" className="studio-pod-add-link" onClick={() => setLinks((cur) => cur.concat(''))}><Icon.plus size={13}/> Add another link</button>
    </div>
  );
}

function AddVideosModal({ library, playlist, onClose, onAdd }) {
  const [tab, setTab] = usePlState('library');
  const [selected, setSelected] = usePlState([]);
  const [links, setLinks] = usePlState(['']);
  const existing = playlist.items.map((i) => i.libId).filter(Boolean);
  const existingYt = playlist.items.map((i) => i.ytId).filter(Boolean);
  const yt = collectYouTubeIds(links, existingYt);
  const toggle = (id) => setSelected((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : cur.concat(id)));
  const count = tab === 'library' ? selected.length : yt.invalid ? 0 : yt.ids.length;
  const submit = () => {
    if (!count) return;
    onAdd(tab === 'library' ? { libIds: selected } : { ytVideoIds: yt.ids });
  };
  return (
    <PlModal title={`Add videos to “${playlist.name}”`} sub="Pick several library videos or paste multiple YouTube links." onClose={onClose}
      footer={<>
        <button type="button" className="plat-cta ghost" onClick={onClose}>Cancel</button>
        <button type="button" className="plat-cta" disabled={!count} onClick={submit}><Icon.plus size={14}/> Add{count ? ` ${count} video${count === 1 ? '' : 's'}` : ''}</button>
      </>}>
      <div className="studio-pl-seg" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'library'} className={tab === 'library' ? 'on' : ''} onClick={() => setTab('library')}>Studio library{selected.length ? <em>{selected.length}</em> : null}</button>
        <button type="button" role="tab" aria-selected={tab === 'youtube'} className={tab === 'youtube' ? 'on' : ''} onClick={() => setTab('youtube')}>YouTube links{yt.ids.length ? <em>{yt.ids.length}</em> : null}</button>
      </div>
      {tab === 'library'
        ? <LibraryPicker library={library} selected={selected} onToggle={toggle} excludeIds={existing}/>
        : <YouTubeLinksField links={links} setLinks={setLinks} excludeIds={existingYt}/>}
    </PlModal>
  );
}

/** Drag-and-drop + keyboard reorder for a vertical list. */
function useReorder(onMove) {
  const dragFrom = usePlRef(-1);
  const [overIndex, setOverIndex] = usePlState(-1);
  const bind = (index) => ({
    draggable: true,
    onDragStart: (e) => { dragFrom.current = index; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(index)); },
    onDragOver: (e) => { if (dragFrom.current < 0) return; e.preventDefault(); e.dataTransfer.dropEffect = 'move'; if (overIndex !== index) setOverIndex(index); },
    onDragLeave: () => setOverIndex((cur) => (cur === index ? -1 : cur)),
    onDrop: (e) => { e.preventDefault(); const from = dragFrom.current; dragFrom.current = -1; setOverIndex(-1); if (from >= 0) onMove(from, index); },
    onDragEnd: () => { dragFrom.current = -1; setOverIndex(-1); },
  });
  return { bind, overIndex, dragging: () => dragFrom.current };
}

function StudioPlaylists({ playlists, setPlaylists, library, onToast }) {
  const ping = (m) => onToast && onToast(m);
  const [selectedId, setSelectedId] = usePlState(playlists[0]?.id || null);
  const [modal, setModal] = usePlState(null); // 'create' | 'youtube' | 'add' | 'delete'
  const [renaming, setRenaming] = usePlState(false);
  const [draftName, setDraftName] = usePlState('');
  const renameRef = usePlRef(null);

  const selected = playlists.find((p) => p.id === selectedId) || playlists[0] || null;
  usePlEffect(() => { if (renaming) renameRef.current?.select(); }, [renaming]);
  usePlEffect(() => { setRenaming(false); }, [selected?.id]);

  const updatePlaylist = (id, patch) => setPlaylists((cur) => cur.map((p) => (p.id === id ? { ...p, ...patch(p), updated: 'Just now' } : p)));
  const libToItem = (libId) => {
    const v = library.find((x) => x.libId === libId);
    return v && { id: plUid('it'), libId, kind: v.kind, title: v.title, dur: v.dur, meta: v.meta, thumb: v.thumb, src: v.src || null };
  };

  const listReorder = useReorder((from, to) => { setPlaylists((cur) => moveItem(cur, from, to)); ping('Playlist order updated'); });
  const itemReorder = useReorder((from, to) => {
    if (!selected) return;
    updatePlaylist(selected.id, (p) => ({ items: moveItem(p.items, from, to) }));
    ping('Video order updated');
  });

  const createPlaylist = (name, libIds) => {
    const pl = { id: plUid('pl'), name, source: 'studio', updated: 'Just now', items: libIds.map(libToItem).filter(Boolean) };
    setPlaylists((cur) => [pl, ...cur]);
    setSelectedId(pl.id);
    setModal(null);
    ping(`Playlist “${name}” created`);
  };
  const createFromYouTube = (name, url, parsed) => {
    const items = parsed.kind === 'playlist'
      ? mockYouTubeImport(parsed.listId, parsed.videoId)
      : [{ id: plUid('yt'), kind: 'youtube', title: 'YouTube video', dur: '', meta: 'YouTube', ytId: parsed.videoId, thumb: ytThumb(parsed.videoId) }];
    const pl = { id: plUid('pl'), name, source: 'youtube', ytUrl: url, ytListId: parsed.listId || null, updated: 'Just now', items };
    setPlaylists((cur) => [pl, ...cur]);
    setSelectedId(pl.id);
    setModal(null);
    ping(`Imported ${items.length} video${items.length === 1 ? '' : 's'} into “${name}”`);
  };
  const addVideos = ({ libIds, ytVideoIds }) => {
    const added = libIds
      ? libIds.map(libToItem).filter(Boolean)
      : ytVideoIds.map((ytId) => ({ id: plUid('yt'), kind: 'youtube', title: 'YouTube video', dur: '', meta: 'YouTube', ytId, thumb: ytThumb(ytId) }));
    updatePlaylist(selected.id, (p) => ({ items: p.items.concat(added) }));
    setModal(null);
    ping(`${added.length} video${added.length === 1 ? '' : 's'} added`);
  };
  const commitRename = () => {
    const name = draftName.trim();
    if (!name) { setRenaming(false); ping('Playlist name can’t be empty'); return; }
    if (name !== selected.name) { updatePlaylist(selected.id, () => ({ name })); ping('Playlist renamed'); }
    setRenaming(false);
  };
  const removeItem = (itemId) => { updatePlaylist(selected.id, (p) => ({ items: p.items.filter((i) => i.id !== itemId) })); ping('Video removed from playlist'); };
  const moveSelectedItem = (from, to) => updatePlaylist(selected.id, (p) => ({ items: moveItem(p.items, from, to) }));
  const deletePlaylist = () => {
    const idx = playlists.findIndex((p) => p.id === selected.id);
    const rest = playlists.filter((p) => p.id !== selected.id);
    setPlaylists(rest);
    setSelectedId(rest[Math.min(idx, rest.length - 1)]?.id || null);
    setModal(null);
    ping(`“${selected.name}” deleted`);
  };

  return (
    <section className="content-studio-playlists" data-studio-quiet>
      <div className="content-studio-library-head">
        <div><h2>Video playlists</h2><p>Curate recordings, clips and YouTube videos into playlists you can reorder, share and embed.</p></div>
        <div className="studio-pl-head-actions">
          <button type="button" className="plat-cta ghost" onClick={() => setModal('youtube')}><span className="studio-pl-yt-mark" aria-hidden="true">▶</span> Create from YouTube</button>
          <button type="button" className="plat-cta" onClick={() => setModal('create')}><Icon.plus size={14}/> New playlist</button>
        </div>
      </div>

      {playlists.length === 0 ? (
        <div className="studio-pl-empty">
          <i><Icon.layers size={22}/></i>
          <h3>No playlists yet</h3>
          <p>Start from your Studio library or import an existing YouTube playlist.</p>
          <div><button type="button" className="plat-cta ghost" onClick={() => setModal('youtube')}>Create from YouTube</button><button type="button" className="plat-cta" onClick={() => setModal('create')}><Icon.plus size={14}/> New playlist</button></div>
        </div>
      ) : (
        <div className="studio-pl-workspace">
          <aside className="studio-pl-list" aria-label="Playlists">
            <div className="studio-pl-list-head"><span>PLAYLISTS · {playlists.length}</span><small>Drag to reorder</small></div>
            {playlists.map((p, i) => (
              <div key={p.id} {...listReorder.bind(i)}
                className={`studio-pl-list-row ${p.id === selected?.id ? 'active' : ''} ${listReorder.overIndex === i ? 'drop' : ''}`}>
                <span className="studio-pl-grip" aria-hidden="true">⋮⋮</span>
                <button type="button" className="studio-pl-list-main" onClick={() => setSelectedId(p.id)}>
                  <span className="studio-pl-thumb sm">{p.items[0] ? <PlThumb src={p.items[0].thumb} alt=""/> : <Icon.layers size={14}/>}</span>
                  <span className="studio-pl-list-text"><b>{p.name}</b><small>{p.source === 'youtube' ? 'YouTube · ' : ''}{p.items.length} video{p.items.length === 1 ? '' : 's'}</small></span>
                </button>
                <span className="studio-pl-move">
                  <button type="button" aria-label={`Move ${p.name} up`} disabled={i === 0} onClick={() => setPlaylists((cur) => moveItem(cur, i, i - 1))}>↑</button>
                  <button type="button" aria-label={`Move ${p.name} down`} disabled={i === playlists.length - 1} onClick={() => setPlaylists((cur) => moveItem(cur, i, i + 1))}>↓</button>
                </span>
              </div>
            ))}
          </aside>

          {selected && (
            <div className="studio-pl-detail">
              <div className="studio-pl-detail-head">
                <div className="studio-pl-title">
                  {renaming ? (
                    <input ref={renameRef} className="studio-pl-rename" value={draftName} maxLength={80} aria-label="Playlist name"
                      onChange={(e) => setDraftName(e.target.value)} onBlur={commitRename}
                      onKeyDown={(e) => { if (e.key === 'Enter') commitRename(); if (e.key === 'Escape') setRenaming(false); }}/>
                  ) : (
                    <h3><button type="button" onClick={() => { setDraftName(selected.name); setRenaming(true); }} title="Rename playlist">{selected.name}<Icon.pencil size={13}/></button></h3>
                  )}
                  <div className="studio-pl-meta">
                    <span className={`studio-pl-chip ${selected.source}`}>{selected.source === 'youtube' ? '▶ YouTube import' : 'Studio playlist'}</span>
                    <span>{selected.items.length} video{selected.items.length === 1 ? '' : 's'}</span>
                    <span>{formatTotal(selected.items.reduce((s, it) => s + durToSeconds(it.dur), 0))}</span>
                    <span>Updated {selected.updated}</span>
                  </div>
                  {selected.ytUrl && <a className="studio-pl-source" href={selected.ytUrl} target="_blank" rel="noopener noreferrer"><Icon.link size={11}/> {selected.ytUrl}</a>}
                </div>
                <div className="studio-pl-detail-actions">
                  <button type="button" className="plat-cta" onClick={() => setModal('add')}><Icon.plus size={14}/> Add videos</button>
                  <button type="button" className="plat-cta ghost" onClick={() => ping('Embed link copied')}><Icon.share size={13}/> Share</button>
                  <button type="button" className="plat-cta ghost studio-pl-danger" aria-label="Delete playlist" onClick={() => setModal('delete')}><Icon.close size={13}/></button>
                </div>
              </div>

              {selected.items.length === 0 ? (
                <div className="studio-pl-empty small">
                  <p>This playlist is empty.</p>
                  <button type="button" className="plat-cta" onClick={() => setModal('add')}><Icon.plus size={14}/> Add videos</button>
                </div>
              ) : (
                <ol className="studio-pl-items">
                  {selected.items.map((it, i) => (
                    <li key={it.id} {...itemReorder.bind(i)} className={`studio-pl-item ${itemReorder.overIndex === i ? 'drop' : ''}`}>
                      <span className="studio-pl-grip" aria-hidden="true">⋮⋮</span>
                      <span className="studio-pl-index">{i + 1}</span>
                      <span className="studio-pl-thumb">
                        <PlThumb src={it.thumb} alt=""/>
                        {it.dur && <em>{it.dur}</em>}
                      </span>
                      <span className="studio-pl-item-text">
                        <b>{it.title}</b>
                        <small>{it.kind === 'youtube' ? '▶ YouTube' : it.kind === 'recording' ? 'Recording' : 'Clip'}{it.meta && it.kind !== 'youtube' ? ` · ${it.meta}` : ''}{it.ytId ? ` · ${it.ytId}` : ''}</small>
                      </span>
                      <span className="studio-pl-move">
                        <button type="button" aria-label="Move video up" disabled={i === 0} onClick={() => moveSelectedItem(i, i - 1)}>↑</button>
                        <button type="button" aria-label="Move video down" disabled={i === selected.items.length - 1} onClick={() => moveSelectedItem(i, i + 1)}>↓</button>
                        <button type="button" aria-label="Remove video" className="rm" onClick={() => removeItem(it.id)}><Icon.close size={12}/></button>
                      </span>
                    </li>
                  ))}
                </ol>
              )}
              {selected.items.length > 0 && <button type="button" className="studio-pod-add-row" onClick={() => setModal('add')}><Icon.plus size={14}/> Add videos</button>}
            </div>
          )}
        </div>
      )}

      {modal === 'create' && <CreatePlaylistModal library={library} onClose={() => setModal(null)} onCreate={createPlaylist}/>}
      {modal === 'youtube' && <YouTubePlaylistModal onClose={() => setModal(null)} onCreate={createFromYouTube}/>}
      {modal === 'add' && selected && <AddVideosModal library={library} playlist={selected} onClose={() => setModal(null)} onAdd={addVideos}/>}
      {modal === 'delete' && selected && (
        <PlModal title="Delete playlist?" sub={`“${selected.name}” will be removed. The videos stay in your Studio library.`} onClose={() => setModal(null)}
          footer={<>
            <button type="button" className="plat-cta ghost" onClick={() => setModal(null)}>Cancel</button>
            <button type="button" className="plat-cta studio-pl-danger-solid" onClick={deletePlaylist}>Delete playlist</button>
          </>}/>
      )}
    </section>
  );
}

/** Seed playlists for the mock. Self-contained so the stage can read playlists before Studio has mounted. */
function seedStudioPlaylists() {
  const item = (libId, kind, title, dur, meta, thumb, src) => ({ id: plUid('it'), libId, kind, title, dur, meta, thumb, src });
  return [
    { id: 'pl-leadership', name: 'Leadership Summit highlights', source: 'studio', updated: '2 days ago', items: [
      item('clip-0', 'clip', 'Presence is the new leadership advantage', '0:34', 'Accenture Leadership Summit', './assets/recording-accenture-speaker-v3.png', './assets/videos/filmed/presenter-speaking.mp4'),
      item('clip-4', 'clip', 'The question that changed the room', '0:32', 'Accenture Leadership Summit', './assets/videos/frames/clip-0-04.jpg', './assets/videos/filmed/remote-audience.mp4'),
      item('rec-0', 'recording', 'Accenture Leadership Summit — Reinventing Work', '48:12', 'Ethan Carter', './assets/recording-accenture-virtual-v4.png', './assets/videos/filmed/studio-filmed-showreel.mp4'),
      item('clip-1', 'clip', 'Trust begins before the pitch', '0:28', 'Stanford Innovation Forum', './assets/recording-stanford-panel.png', './assets/videos/filmed/video-call.mp4'),
    ] },
    { id: 'pl-keynotes', name: 'Full keynotes', source: 'studio', updated: 'May 21', items: [
      item('rec-1', 'recording', 'Stanford Innovation Forum — Designing for Presence', '1:12:40', 'Dr. Priya Nair', './assets/recording-stanford-virtual-v4.png', './assets/videos/filmed/woman-presenter.mp4'),
      item('rec-2', 'recording', 'Sony Future of Media Keynote', '34:08', 'Maya Chen', './assets/recording-sony-virtual-v4.png', './assets/videos/filmed/studio-virtual-showreel.mp4'),
      item('rec-3', 'recording', 'HP Product Design Workshop', '52:31', 'Jordan Lee', './assets/recording-hp-virtual-v4.png', './assets/videos/filmed/senior-audience.mp4'),
    ] },
    { id: 'pl-youtube', name: 'Customer stories', source: 'youtube', ytUrl: 'https://www.youtube.com/playlist?list=PLmockCustomerStories01', ytListId: 'PLmockCustomerStories01', updated: 'Apr 30', items: mockYouTubeImport('PLmockCustomerStories01', null).slice(0, 4) },
  ];
}

/* ---------------- Shared playlist store ----------------
 * Single owner of playlist content for every surface (Studio page, stage room).
 * StudioPage unmounts when the user enters the stage, so component state can't own this. */
const studioPlaylistStore = { state: null, subscribers: new Set() };
function getStudioPlaylists() {
  if (!studioPlaylistStore.state) studioPlaylistStore.state = seedStudioPlaylists();
  return studioPlaylistStore.state;
}
function setStudioPlaylists(next) {
  const resolved = typeof next === 'function' ? next(getStudioPlaylists()) : next;
  if (!Array.isArray(resolved)) throw new TypeError('setStudioPlaylists expects an array of playlists');
  studioPlaylistStore.state = resolved;
  studioPlaylistStore.subscribers.forEach((fn) => fn(resolved));
}
/** React hook: [playlists, setPlaylists] backed by the shared store. */
function useStudioPlaylists() {
  const [playlists, setLocal] = usePlState(getStudioPlaylists);
  usePlEffect(() => {
    studioPlaylistStore.subscribers.add(setLocal);
    setLocal(getStudioPlaylists());
    return () => { studioPlaylistStore.subscribers.delete(setLocal); };
  }, []);
  return [playlists, setStudioPlaylists];
}

Object.assign(window, {
  StudioPlaylists,
  useStudioPlaylists,
  parseYouTubeUrl,
  // Shared building blocks reused by other Studio collections (e.g. studio-podcasts.jsx).
  StudioPlaylistKit: { parseYouTubeUrl, collectYouTubeIds, YouTubeLinksField, ytThumb, plUid, durToSeconds, formatTotal, moveItem, useReorder, PlModal, PlThumb },
});
