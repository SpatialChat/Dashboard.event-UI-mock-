/* global React, Icon */
// SpatialChat Studio — Podcast series.
// Series state is owned by StudioPage (`series` / `setSeries`) so the Studio nav count stays live.
// Episodes come from three sources: local upload, a media/RSS URL, or one or more YouTube links.
// Mock only: RSS feeds are simulated locally; uploads stay in the browser as object URLs.

const { useState: usePodState, useRef: usePodRef, useEffect: usePodEffect } = React;

const PODCAST_MAX_UPLOAD_BYTES = 1024 * 1024 * 1024; // 1 GB per file
const PODCAST_AUDIO_EXT = /\.(mp3|m4a|aac|wav|ogg|oga|flac|opus|mp4|m4v|mov|webm)$/i;
const PODCAST_FEED_HINT = /(\.xml$|\.rss$|\/feed\b|\/rss\b|feeds\.|anchor\.fm\/s\/|podcasts\.apple\.com)/i;
const PODCAST_FALLBACK_COVER = './assets/videos/frames/clip-1-03.jpg';

function podKit() {
  if (!window.StudioPlaylistKit) throw new Error('studio-podcasts.jsx requires studio-playlists.jsx to load first');
  return window.StudioPlaylistKit;
}

function formatClock(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return '';
  const s = Math.round(seconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
}
function formatBytes(bytes) {
  if (!bytes) return '';
  const mb = bytes / (1024 * 1024);
  return mb >= 1024 ? `${(mb / 1024).toFixed(1)} GB` : `${mb.toFixed(mb < 10 ? 1 : 0)} MB`;
}
function titleFromName(name) {
  const base = decodeURIComponent((name || '').split('/').pop().split('?')[0]).replace(/\.[a-z0-9]{2,5}$/i, '');
  const clean = base.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
  return clean ? clean.charAt(0).toUpperCase() + clean.slice(1) : 'Untitled episode';
}

/** Read a media file's duration in the browser (resolves '' if it can't be read). */
function probeDuration(src) {
  return new Promise((resolve) => {
    const media = document.createElement('audio');
    const done = (value) => { media.removeAttribute('src'); media.load(); resolve(value); };
    const timer = window.setTimeout(() => done(''), 8000);
    media.preload = 'metadata';
    media.onloadedmetadata = () => { window.clearTimeout(timer); done(formatClock(media.duration)); };
    media.onerror = () => { window.clearTimeout(timer); done(''); };
    media.src = src;
  });
}

/** Classify a pasted media URL. Returns { kind: 'feed' | 'media', url } | { error }. */
function classifyMediaUrl(raw) {
  const text = (raw || '').trim();
  if (!text) return { error: '' };
  let url;
  try { url = new URL(text); } catch { return { error: 'Enter a full link starting with https://' }; }
  if (!/^https?:$/.test(url.protocol)) return { error: 'Only http(s) links are supported.' };
  if (/(^|\.)youtube\.com$|(^|\.)youtu\.be$/i.test(url.hostname)) return { error: 'That’s a YouTube link — use the YouTube links tab.' };
  if (PODCAST_FEED_HINT.test(url.href)) return { kind: 'feed', url: url.href };
  return { kind: 'media', url: url.href, isFile: PODCAST_AUDIO_EXT.test(url.pathname) };
}

/** Mock RSS import — stands in for fetching and parsing a real podcast feed. */
function mockFeedEpisodes(feedUrl) {
  const { plUid } = podKit();
  return [
    ['Why community beats audience', '42:18'],
    ['Designing events people remember', '37:05'],
    ['The hybrid work playbook', '51:40'],
    ['Q&A: listener questions, answered', '28:12'],
  ].map(([title, dur], i) => ({ id: plUid('ep'), kind: 'feed', title, dur, url: feedUrl, thumb: `./assets/videos/frames/clip-${(i + 1) % 3}-0${i + 2}.jpg` }));
}

function youtubeEpisode(videoId) {
  const { plUid, ytThumb } = podKit();
  return { id: plUid('ep'), kind: 'youtube', title: 'YouTube episode', dur: '', ytId: videoId, url: `https://www.youtube.com/watch?v=${videoId}`, thumb: ytThumb(videoId) };
}

/* ---------------- Episode sources (upload · URL · YouTube links) ---------------- */

function UploadSource({ files, setFiles }) {
  const inputRef = usePodRef(null);
  const [error, setError] = usePodState('');
  const [dragOver, setDragOver] = usePodState(false);
  const accept = (list) => {
    const incoming = Array.from(list || []);
    const media = incoming.filter((f) => /^(audio|video)\//.test(f.type) || PODCAST_AUDIO_EXT.test(f.name));
    const tooBig = media.filter((f) => f.size > PODCAST_MAX_UPLOAD_BYTES);
    const ok = media.filter((f) => f.size <= PODCAST_MAX_UPLOAD_BYTES);
    const skipped = incoming.length - media.length;
    setError([
      skipped ? `${skipped} file${skipped === 1 ? ' isn’t' : 's aren’t'} audio or video` : '',
      tooBig.length ? `${tooBig.length} file${tooBig.length === 1 ? ' is' : 's are'} over 1 GB` : '',
    ].filter(Boolean).join(' · '));
    if (ok.length) setFiles((cur) => cur.concat(ok.filter((f) => !cur.some((c) => c.name === f.name && c.size === f.size))));
  };
  return (
    <div>
      <input ref={inputRef} type="file" accept="audio/*,video/*" multiple hidden onChange={(e) => { accept(e.target.files); e.target.value = ''; }}/>
      <button type="button" className={`studio-pod-drop ${dragOver ? 'over' : ''}`} onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }} onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); accept(e.dataTransfer.files); }}>
        <i><Icon.upload size={18}/></i>
        <b>Drop audio or video files, or click to browse</b>
        <small>MP3, M4A, WAV, MP4 and more · up to 1 GB each · several at once</small>
      </button>
      {error && <div className="studio-pl-hint bad">{error}</div>}
      {files.length > 0 && (
        <ul className="studio-pod-files">
          {files.map((f, i) => (
            <li key={`${f.name}-${f.size}`}>
              <Icon.mic size={13}/><span>{f.name}</span><small>{formatBytes(f.size)}</small>
              <button type="button" aria-label={`Remove ${f.name}`} onClick={() => setFiles((cur) => cur.filter((_, j) => j !== i))}><Icon.close size={11}/></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function UrlSource({ url, setUrl }) {
  const parsed = classifyMediaUrl(url);
  return (
    <div className="plat-field">
      <label htmlFor="pod-url">Audio, video or RSS feed URL</label>
      <div className={`studio-pl-url ${parsed.error ? 'bad' : parsed.kind ? 'ok' : ''}`}>
        <Icon.link size={14}/>
        <input id="pod-url" autoFocus value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com/episode-12.mp3 or https://…/feed.xml" spellCheck={false}/>
      </div>
      {parsed.error && <div className="studio-pl-hint bad">{parsed.error}</div>}
      {parsed.kind === 'feed' && <div className="studio-pl-hint ok"><Icon.check size={11}/> Podcast feed detected — its episodes will be imported</div>}
      {parsed.kind === 'media' && <div className="studio-pl-hint ok"><Icon.check size={11}/> {parsed.isFile ? 'Media file detected' : 'Link accepted'} — added as one episode</div>}
    </div>
  );
}

/** Tabbed source picker shared by "New series" and "Add episodes". Returns a resolver via onChange. */
function EpisodeSources({ onChange }) {
  const { collectYouTubeIds, YouTubeLinksField } = podKit();
  const [tab, setTab] = usePodState('upload');
  const [files, setFiles] = usePodState([]);
  const [url, setUrl] = usePodState('');
  const [links, setLinks] = usePodState(['']);

  usePodEffect(() => {
    const { ids: ytIds, invalid: ytInvalid } = collectYouTubeIds(links);
    const parsedUrl = classifyMediaUrl(url);
    const counts = { upload: files.length, url: parsedUrl.kind ? 1 : 0, youtube: ytInvalid ? 0 : ytIds.length };
    onChange({ tab, files, url: parsedUrl, ytIds, count: counts[tab], blocked: tab === 'youtube' && ytInvalid > 0 });
  }, [tab, files, url, links]);

  const tabs = [
    ['upload', 'Upload', files.length],
    ['url', 'From URL', 0],
    ['youtube', 'YouTube links', links.filter((l) => l.trim()).length],
  ];
  return (
    <div className="studio-pod-sources">
      <div className="studio-pl-seg" role="tablist">
        {tabs.map(([id, label, n]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>
            {label}{n ? <em>{n}</em> : null}
          </button>
        ))}
      </div>
      {tab === 'upload' && <UploadSource files={files} setFiles={setFiles}/>}
      {tab === 'url' && <UrlSource url={url} setUrl={setUrl}/>}
      {tab === 'youtube' && <YouTubeLinksField links={links} setLinks={setLinks} hint="each link becomes an episode — paste several at once"/>}
    </div>
  );
}

/** Turn a source selection into episode objects. Uploads become object URLs; durations fill in asynchronously. */
function buildEpisodes(source) {
  const { plUid } = podKit();
  if (!source) return [];
  if (source.tab === 'upload') {
    return source.files.map((f) => ({ id: plUid('ep'), kind: 'upload', title: titleFromName(f.name), dur: '', size: f.size, src: URL.createObjectURL(f), thumb: PODCAST_FALLBACK_COVER }));
  }
  if (source.tab === 'url') {
    if (source.url.kind === 'feed') return mockFeedEpisodes(source.url.url);
    if (source.url.kind === 'media') return [{ id: plUid('ep'), kind: 'url', title: titleFromName(source.url.url), dur: '', url: source.url.url, src: source.url.isFile ? source.url.url : null, thumb: PODCAST_FALLBACK_COVER }];
    return [];
  }
  return source.ytIds.map(youtubeEpisode);
}

function sourceLabel(source) {
  if (!source || !source.count) return '';
  if (source.tab === 'url' && source.url.kind === 'feed') return 'from feed';
  return `${source.count} episode${source.count === 1 ? '' : 's'}`;
}

function NewSeriesModal({ onClose, onCreate }) {
  const { PlModal } = podKit();
  const [name, setName] = usePodState('');
  const [desc, setDesc] = usePodState('');
  const [source, setSource] = usePodState(null);
  const valid = name.trim().length > 0 && !source?.blocked;
  const submit = () => { if (valid) onCreate({ name: name.trim(), desc: desc.trim(), episodes: buildEpisodes(source) }); };
  return (
    <PlModal title="New podcast series" sub="Name your series, then add episodes by upload, link or YouTube." onClose={onClose}
      footer={<>
        <button type="button" className="plat-cta ghost" onClick={onClose}>Cancel</button>
        <button type="button" className="plat-cta" disabled={!valid} onClick={submit}><Icon.plus size={14}/> Create series{sourceLabel(source) ? ` · ${sourceLabel(source)}` : ''}</button>
      </>}>
      <div className="plat-field">
        <label htmlFor="pod-name">Series name</label>
        <input id="pod-name" className="plat-field-input" autoFocus value={name} maxLength={80} onChange={(e) => setName(e.target.value)} placeholder="e.g. The Future of Work podcast"/>
      </div>
      <div className="plat-field">
        <label htmlFor="pod-desc">Description <span className="studio-pl-optional">optional</span></label>
        <textarea id="pod-desc" className="plat-field-input studio-pod-textarea" rows={2} maxLength={300} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="What listeners can expect from this series"/>
      </div>
      <div className="plat-field">
        <label>Episodes <span className="studio-pl-optional">optional — you can add more later</span></label>
        <EpisodeSources onChange={setSource}/>
      </div>
    </PlModal>
  );
}

function AddEpisodesModal({ series, onClose, onAdd }) {
  const { PlModal } = podKit();
  const [source, setSource] = usePodState(null);
  const valid = source && source.count > 0 && !source.blocked;
  return (
    <PlModal title={`Add episodes to “${series.name}”`} onClose={onClose}
      footer={<>
        <button type="button" className="plat-cta ghost" onClick={onClose}>Cancel</button>
        <button type="button" className="plat-cta" disabled={!valid} onClick={() => valid && onAdd(buildEpisodes(source))}><Icon.plus size={14}/> Add{sourceLabel(source) ? ` ${sourceLabel(source)}` : ''}</button>
      </>}>
      <EpisodeSources onChange={setSource}/>
    </PlModal>
  );
}

/* ---------------- Section ---------------- */

function StudioPodcasts({ series, setSeries, onToast }) {
  const { plUid, durToSeconds, formatTotal, moveItem, useReorder, PlModal, PlThumb } = podKit();
  const ping = (m) => onToast && onToast(m);
  const [selectedId, setSelectedId] = usePodState(series[0]?.id || null);
  const [modal, setModal] = usePodState(null); // 'create' | 'add' | 'delete'
  const [renaming, setRenaming] = usePodState(false);
  const [draftName, setDraftName] = usePodState('');
  const [playingId, setPlayingId] = usePodState(null);
  const renameRef = usePodRef(null);

  const selected = series.find((s) => s.id === selectedId) || series[0] || null;
  usePodEffect(() => { if (renaming) renameRef.current?.select(); }, [renaming]);
  usePodEffect(() => { setRenaming(false); setPlayingId(null); }, [selected?.id]);

  const updateSeries = (id, patch) => setSeries((cur) => cur.map((s) => (s.id === id ? { ...s, ...patch(s), updated: 'Just now' } : s)));
  const fillDurations = (seriesId, episodes) => {
    episodes.filter((e) => e.src && !e.dur).forEach((ep) => {
      probeDuration(ep.src).then((dur) => {
        if (!dur) return;
        setSeries((cur) => cur.map((s) => (s.id === seriesId ? { ...s, episodes: s.episodes.map((e) => (e.id === ep.id ? { ...e, dur } : e)) } : s)));
      });
    });
  };
  const releaseEpisode = (ep) => { if (ep.kind === 'upload' && ep.src) URL.revokeObjectURL(ep.src); };

  const seriesReorder = useReorder((from, to) => { setSeries((cur) => moveItem(cur, from, to)); ping('Series order updated'); });
  const episodeReorder = useReorder((from, to) => { if (selected) { updateSeries(selected.id, (s) => ({ episodes: moveItem(s.episodes, from, to) })); ping('Episode order updated'); } });

  const createSeries = ({ name, desc, episodes }) => {
    const s = { id: plUid('pod'), name, desc, updated: 'Just now', episodes };
    setSeries((cur) => [s, ...cur]);
    setSelectedId(s.id);
    setModal(null);
    fillDurations(s.id, episodes);
    ping(`Series “${name}” created${episodes.length ? ` with ${episodes.length} episode${episodes.length === 1 ? '' : 's'}` : ''}`);
  };
  const addEpisodes = (episodes) => {
    updateSeries(selected.id, (s) => ({ episodes: s.episodes.concat(episodes) }));
    fillDurations(selected.id, episodes);
    setModal(null);
    ping(`${episodes.length} episode${episodes.length === 1 ? '' : 's'} added`);
  };
  const commitRename = () => {
    const name = draftName.trim();
    if (!name) { setRenaming(false); ping('Series name can’t be empty'); return; }
    if (name !== selected.name) { updateSeries(selected.id, () => ({ name })); ping('Series renamed'); }
    setRenaming(false);
  };
  const removeEpisode = (ep) => { releaseEpisode(ep); updateSeries(selected.id, (s) => ({ episodes: s.episodes.filter((e) => e.id !== ep.id) })); ping('Episode removed'); };
  const deleteSeries = () => {
    selected.episodes.forEach(releaseEpisode);
    const idx = series.findIndex((s) => s.id === selected.id);
    const rest = series.filter((s) => s.id !== selected.id);
    setSeries(rest);
    setSelectedId(rest[Math.min(idx, rest.length - 1)]?.id || null);
    setModal(null);
    ping(`“${selected.name}” deleted`);
  };
  const cover = (s) => s.episodes[0]?.thumb || PODCAST_FALLBACK_COVER;
  const kindLabel = { upload: 'Uploaded', url: 'Linked', feed: 'RSS', youtube: '▶ YouTube' };

  return (
    <section className="content-studio-podcasts" data-studio-quiet>
      <div className="content-studio-library-head">
        <div><h2>Podcast series</h2><p>Publish event conversations as episodic series — upload audio, link a feed, or pull episodes from YouTube.</p></div>
        <div className="studio-pl-head-actions">
          <button type="button" className="plat-cta" onClick={() => setModal('create')}><Icon.plus size={14}/> New series</button>
        </div>
      </div>

      {series.length === 0 ? (
        <div className="studio-pl-empty">
          <i><Icon.mic size={22}/></i>
          <h3>No podcast series yet</h3>
          <p>Create a series, then upload episodes or add them from a link or YouTube.</p>
          <div><button type="button" className="plat-cta" onClick={() => setModal('create')}><Icon.plus size={14}/> New series</button></div>
        </div>
      ) : (
        <div className="studio-pl-workspace">
          <aside className="studio-pl-list" aria-label="Podcast series">
            <div className="studio-pl-list-head"><span>SERIES · {series.length}</span><small>Drag to reorder</small></div>
            {series.map((s, i) => (
              <div key={s.id} {...seriesReorder.bind(i)} className={`studio-pl-list-row ${s.id === selected?.id ? 'active' : ''} ${seriesReorder.overIndex === i ? 'drop' : ''}`}>
                <span className="studio-pl-grip" aria-hidden="true">⋮⋮</span>
                <button type="button" className="studio-pl-list-main" onClick={() => setSelectedId(s.id)}>
                  <span className="studio-pod-cover sm"><PlThumb src={cover(s)} alt=""/></span>
                  <span className="studio-pl-list-text"><b>{s.name}</b><small>{s.episodes.length} episode{s.episodes.length === 1 ? '' : 's'}</small></span>
                </button>
                <span className="studio-pl-move">
                  <button type="button" aria-label={`Move ${s.name} up`} disabled={i === 0} onClick={() => setSeries((cur) => moveItem(cur, i, i - 1))}>↑</button>
                  <button type="button" aria-label={`Move ${s.name} down`} disabled={i === series.length - 1} onClick={() => setSeries((cur) => moveItem(cur, i, i + 1))}>↓</button>
                </span>
              </div>
            ))}
          </aside>

          {selected && (
            <div className="studio-pl-detail">
              <div className="studio-pl-detail-head">
                <span className="studio-pod-cover lg"><PlThumb src={cover(selected)} alt=""/><Icon.mic size={14}/></span>
                <div className="studio-pl-title">
                  {renaming ? (
                    <input ref={renameRef} className="studio-pl-rename" value={draftName} maxLength={80} aria-label="Series name"
                      onChange={(e) => setDraftName(e.target.value)} onBlur={commitRename}
                      onKeyDown={(e) => { if (e.key === 'Enter') commitRename(); if (e.key === 'Escape') setRenaming(false); }}/>
                  ) : (
                    <h3><button type="button" onClick={() => { setDraftName(selected.name); setRenaming(true); }} title="Rename series">{selected.name}<Icon.pencil size={13}/></button></h3>
                  )}
                  {selected.desc && <p className="studio-pod-desc">{selected.desc}</p>}
                  <div className="studio-pl-meta">
                    <span className="studio-pl-chip">Podcast series</span>
                    <span>{selected.episodes.length} episode{selected.episodes.length === 1 ? '' : 's'}</span>
                    <span>{formatTotal(selected.episodes.reduce((t, e) => t + durToSeconds(e.dur), 0))}</span>
                    <span>Updated {selected.updated}</span>
                  </div>
                </div>
                <div className="studio-pl-detail-actions">
                  <button type="button" className="plat-cta" onClick={() => setModal('add')}><Icon.plus size={14}/> Add episodes</button>
                  <button type="button" className="plat-cta ghost" onClick={() => ping('RSS feed link copied')}><Icon.share size={13}/> Share feed</button>
                  <button type="button" className="plat-cta ghost studio-pl-danger" aria-label="Delete series" onClick={() => setModal('delete')}><Icon.close size={13}/></button>
                </div>
              </div>

              {selected.episodes.length === 0 ? (
                <div className="studio-pl-empty small">
                  <p>No episodes yet — upload audio, paste a link, or add YouTube videos.</p>
                  <button type="button" className="plat-cta" onClick={() => setModal('add')}><Icon.plus size={14}/> Add episodes</button>
                </div>
              ) : (
                <ol className="studio-pl-items">
                  {selected.episodes.map((ep, i) => (
                    <li key={ep.id} {...episodeReorder.bind(i)} className={`studio-pl-item studio-pod-ep ${episodeReorder.overIndex === i ? 'drop' : ''}`}>
                      <span className="studio-pl-grip" aria-hidden="true">⋮⋮</span>
                      <span className="studio-pl-index">{i + 1}</span>
                      <span className="studio-pl-thumb"><PlThumb src={ep.thumb} alt=""/>{ep.dur && <em>{ep.dur}</em>}</span>
                      <span className="studio-pl-item-text">
                        <b>{ep.title}</b>
                        <small>{kindLabel[ep.kind]}{ep.size ? ` · ${formatBytes(ep.size)}` : ''}{ep.url ? ` · ${ep.url.replace(/^https?:\/\//, '')}` : ''}</small>
                        {playingId === ep.id && ep.src && <audio className="studio-pod-player" src={ep.src} controls autoPlay onEnded={() => setPlayingId(null)}/>}
                      </span>
                      <span className="studio-pl-move">
                        {ep.src
                          ? <button type="button" aria-label={playingId === ep.id ? 'Hide player' : 'Play episode'} onClick={() => setPlayingId(playingId === ep.id ? null : ep.id)}>{playingId === ep.id ? '■' : '▶'}</button>
                          : ep.url && <a className="studio-pod-open" href={ep.url} target="_blank" rel="noopener noreferrer" aria-label="Open source"><Icon.link size={12}/></a>}
                        <button type="button" aria-label="Move episode up" disabled={i === 0} onClick={() => updateSeries(selected.id, (s) => ({ episodes: moveItem(s.episodes, i, i - 1) }))}>↑</button>
                        <button type="button" aria-label="Move episode down" disabled={i === selected.episodes.length - 1} onClick={() => updateSeries(selected.id, (s) => ({ episodes: moveItem(s.episodes, i, i + 1) }))}>↓</button>
                        <button type="button" aria-label="Remove episode" className="rm" onClick={() => removeEpisode(ep)}><Icon.close size={12}/></button>
                      </span>
                    </li>
                  ))}
                </ol>
              )}
              <button type="button" className="studio-pod-add-row" onClick={() => setModal('add')}><Icon.plus size={14}/> Add episodes</button>
            </div>
          )}
        </div>
      )}

      {modal === 'create' && <NewSeriesModal onClose={() => setModal(null)} onCreate={createSeries}/>}
      {modal === 'add' && selected && <AddEpisodesModal series={selected} onClose={() => setModal(null)} onAdd={addEpisodes}/>}
      {modal === 'delete' && selected && (
        <PlModal title="Delete series?" sub={`“${selected.name}” and its ${selected.episodes.length} episode${selected.episodes.length === 1 ? '' : 's'} will be removed.`} onClose={() => setModal(null)}
          footer={<>
            <button type="button" className="plat-cta ghost" onClick={() => setModal(null)}>Cancel</button>
            <button type="button" className="plat-cta studio-pl-danger-solid" onClick={deleteSeries}>Delete series</button>
          </>}/>
      )}
    </section>
  );
}

function seedStudioPodcasts() {
  const { plUid } = podKit();
  const ep = (title, dur, kind, thumb, extra = {}) => ({ id: plUid('ep'), title, dur, kind, thumb, ...extra });
  return [
    { id: 'pod-leaders', name: 'Leaders in the Room', desc: 'Conversations with the speakers behind our biggest virtual summits.', updated: '3 days ago', episodes: [
      ep('Ethan Carter on presence-first leadership', '38:24', 'upload', './assets/recording-accenture-speaker-v3.png', { size: 36700160 }),
      ep('Dr. Priya Nair: designing for trust', '44:10', 'upload', './assets/recording-stanford-panel.png', { size: 42991616 }),
      ep('Maya Chen on immersive storytelling', '31:52', 'feed', './assets/recording-sony-speaker-v3.png', { url: 'https://feeds.example.com/leaders-in-the-room.xml' }),
    ] },
    { id: 'pod-community', name: 'Community Hours', desc: 'Short episodes on running engaging online communities.', updated: 'May 18', episodes: [
      ep('Running your first AMA', '18:40', 'url', './assets/videos/frames/clip-2-05.jpg', { url: 'https://media.example.com/community-hours/ama.mp3' }),
      ep('Breakout rooms that actually work', '22:15', 'url', './assets/videos/frames/clip-1-07.jpg', { url: 'https://media.example.com/community-hours/breakouts.mp3' }),
    ] },
  ];
}

Object.assign(window, { StudioPodcasts, seedStudioPodcasts });
