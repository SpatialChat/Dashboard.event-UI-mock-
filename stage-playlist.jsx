/* global React, Icon */
// Stage room — Studio video playlists.
// Panel (side tab) lets a host pick a Studio playlist and put it on stage, the same way
// Polls and Q&A use "Show on stage". The player runs the playlist's videos in order.
// Playlist content is owned by the shared Studio store (window.useStudioPlaylists);
// what is on stage (playlist id + current index) is owned by StageRoom.

const { useRef: useSpRef, useEffect: useSpEffect, useState: useSpState } = React;

function spPlayable(item) {
  if (item.src) return 'video';
  if (item.ytId) return 'youtube';
  return 'none';
}
function spKind(item) {
  return item.kind === 'youtube' ? 'YouTube' : item.kind === 'recording' ? 'Recording' : 'Clip';
}

/** Side-panel tab: choose a playlist, preview its order, show it on stage. */
function StagePlaylistPanel({ live, onShowStage, onJump, onStep, onRemove }) {
  const [playlists] = window.useStudioPlaylists();
  const [pickedId, setPickedId] = useSpState(live?.playlistId || playlists[0]?.id || null);
  useSpEffect(() => { if (live?.playlistId) setPickedId(live.playlistId); }, [live?.playlistId]);

  if (playlists.length === 0) {
    return (
      <div className="splp-empty">
        <Icon.layers size={20}/>
        <b>No playlists yet</b>
        <span>Create one in SpatialChat Studio → Video playlists.</span>
      </div>
    );
  }
  const picked = playlists.find((p) => p.id === pickedId) || playlists[0];
  const isLive = live && live.playlistId === picked.id;

  return (
    <div className="splp">
      <div className="splp-label">Studio playlists</div>
      <div className="splp-list" role="radiogroup" aria-label="Studio playlists">
        {playlists.map((p) => {
          const onAir = live && live.playlistId === p.id;
          return (
            <button key={p.id} type="button" role="radio" aria-checked={p.id === picked.id}
              className={`splp-pl ${p.id === picked.id ? 'sel' : ''}`} onClick={() => setPickedId(p.id)}>
              <span className="splp-pl-thumb">{p.items[0] ? <img src={p.items[0].thumb} alt=""/> : <Icon.layers size={14}/>}</span>
              <span className="splp-pl-text">
                <b>{p.name}</b>
                <small>{p.source === 'youtube' ? '▶ YouTube · ' : ''}{p.items.length} video{p.items.length === 1 ? '' : 's'}</small>
              </span>
              {onAir ? <span className="splp-live">● Live</span> : <span className="splp-radio"/>}
            </button>
          );
        })}
      </div>

      <div className="splp-label">Play order</div>
      {picked.items.length === 0 ? (
        <div className="splp-note">This playlist has no videos. Add some in Studio.</div>
      ) : (
        <ol className="splp-queue">
          {picked.items.map((it, i) => {
            const current = isLive && live.index === i;
            return (
              <li key={it.id}>
                <button type="button" className={`splp-q ${current ? 'now' : ''} ${isLive && i < live.index ? 'done' : ''}`}
                  disabled={!isLive} onClick={() => onJump(i)} title={isLive ? 'Play this video now' : undefined}>
                  <span className="splp-q-n">{current ? '▶' : i + 1}</span>
                  <span className="splp-q-thumb"><img src={it.thumb} alt=""/>{it.dur && <em>{it.dur}</em>}</span>
                  <span className="splp-q-text"><b>{it.title}</b><small>{spKind(it)}{spPlayable(it) === 'none' ? ' · preview only' : ''}</small></span>
                </button>
              </li>
            );
          })}
        </ol>
      )}

      {isLive ? (
        <div className="splp-live-controls">
          <div className="qa-onstage-tag">● On stage now · {live.index + 1} of {picked.items.length}</div>
          <div className="splp-btn-row">
            <button type="button" className="btn btn-secondary" disabled={live.index === 0} onClick={() => onStep(-1)}>‹ Prev</button>
            <button type="button" className="btn btn-secondary" disabled={live.index >= picked.items.length - 1} onClick={() => onStep(1)}>Next ›</button>
          </div>
          <button type="button" className="btn btn-secondary splp-remove" onClick={onRemove}><Icon.close size={13}/> Remove from stage</button>
        </div>
      ) : (
        <button type="button" className="btn btn-secondary splp-show" disabled={picked.items.length === 0} onClick={() => onShowStage(picked.id)}>
          <Icon.broadcast size={14}/> Show on stage
        </button>
      )}
    </div>
  );
}

/** On-stage card: plays the playlist in order, advancing when each video ends. */
function StagePlaylistPlayer({ playlist, index, onIndex, onFinish }) {
  const videoRef = useSpRef(null);
  const [blocked, setBlocked] = useSpState(false);
  const item = playlist.items[index];
  const kind = item ? spPlayable(item) : 'none';
  const isLast = index >= playlist.items.length - 1;
  const advance = () => { if (isLast) onFinish(); else onIndex(index + 1); };

  useSpEffect(() => {
    setBlocked(false);
    const v = videoRef.current;
    if (!v || kind !== 'video') return;
    v.currentTime = 0;
    v.play().catch(() => {
      // Autoplay with sound can be blocked; retry muted so the stage never stalls.
      v.muted = true;
      v.play().catch(() => setBlocked(true));
    });
  }, [item?.id, kind]);

  // Items with nothing to play show their poster briefly, then move on.
  useSpEffect(() => {
    if (kind !== 'none') return undefined;
    const t = setTimeout(advance, 6000);
    return () => clearTimeout(t);
  }, [item?.id, kind]);

  if (!item) return null;
  return (
    <div className="stage-poll-card stage-playlist-card">
      <div className="stage-playlist-head">
        <span className="stage-qa-card-tag"><Icon.video size={13}/> Playlist · {index + 1} of {playlist.items.length}</span>
        <span className="stage-playlist-name">{playlist.name}</span>
      </div>
      <div className="stage-playlist-screen">
        {kind === 'video' && (
          <video key={item.id} ref={videoRef} src={item.src} poster={item.thumb} playsInline controls autoPlay onEnded={advance}/>
        )}
        {kind === 'youtube' && (
          <iframe key={item.id} title={item.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen
            src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(item.ytId)}?autoplay=1&rel=0&modestbranding=1`}/>
        )}
        {kind === 'none' && (
          <div className="stage-playlist-poster" style={{ backgroundImage: `url('${item.thumb}')` }}><span>Preview only — next video in a few seconds</span></div>
        )}
        {blocked && <button type="button" className="stage-playlist-tap" onClick={() => { setBlocked(false); videoRef.current?.play(); }}>▶ Tap to play</button>}
      </div>
      <div className="stage-playlist-foot">
        <div className="stage-playlist-now"><b>{item.title}</b><small>{spKind(item)}{item.meta && item.kind !== 'youtube' ? ` · ${item.meta}` : ''}</small></div>
        <div className="stage-playlist-ctrls">
          <button type="button" aria-label="Previous video" disabled={index === 0} onClick={() => onIndex(index - 1)}>‹</button>
          <button type="button" aria-label={isLast ? 'End playlist' : 'Next video'} onClick={advance}>{isLast ? '■' : '›'}</button>
        </div>
      </div>
      {!isLast && (
        <div className="stage-playlist-next">
          <span>Up next</span>
          {playlist.items.slice(index + 1, index + 4).map((it, k) => (
            <button key={it.id} type="button" onClick={() => onIndex(index + 1 + k)} title={it.title}>
              <img src={it.thumb} alt=""/><b>{it.title}</b>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

Object.assign(window, { StagePlaylistPanel, StagePlaylistPlayer });
