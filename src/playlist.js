// The Neighbor's playlist, played on the Games page and the games' own
// (the headphones beside « Jeux », GamesPage.jsx). Its tracks play from
// YouTube, which holds the rights to them: one hidden YouTube player,
// driven by our button, rather than our own files. Listed here in the
// order they play; after the last it starts again from the first.
//
// { title, artist, youtube }: `youtube` is the video's id (the v= of its
// address), best the artist's « Topic » upload, the label's own.
export const TRACKS = [
  { title: 'One More Night', artist: 'CAN', youtube: 't-AHIoiXUdg' },
]

// One player for the whole visit, outside React, so that the music goes on
// from one page to the next: whether it plays and which track, read by the
// components through subscribe() and getState(). YouTube's script and its
// player (a hidden frame, from youtube-nocookie.com) are loaded only at the
// first click.
// `failed`: a track YouTube would not play here (its owner forbids it off
// YouTube, error 150), skipped; when none will play, it stops.
let state = { playing: false, index: 0, failed: false }
const listeners = new Set()
const set = (next) => {
  state = { ...state, ...next }
  listeners.forEach((fn) => fn())
}

export const subscribe = (fn) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
export const getState = () => state

let player = null
let ready = null
const broken = new Set()

function loadPlayer() {
  if (ready) return ready
  ready = new Promise((resolve) => {
    const make = () => {
      const box = document.createElement('div')
      box.className = 'yt-player'
      box.setAttribute('aria-hidden', 'true')
      const holder = document.createElement('div')
      box.appendChild(holder)
      document.body.appendChild(box)
      player = new window.YT.Player(holder, {
        host: 'https://www.youtube-nocookie.com',
        width: 200,
        height: 200,
        videoId: TRACKS[state.index].youtube,
        playerVars: { autoplay: 1, controls: 0, disablekb: 1, playsinline: 1 },
        events: {
          onReady: () => resolve(player),
          onStateChange: (e) => {
            const S = window.YT.PlayerState
            if (e.data === S.ENDED) next()
            // Played or paused from elsewhere (the system's media keys).
            else if (e.data === S.PLAYING && !state.playing) set({ playing: true })
            else if (e.data === S.PAUSED && state.playing) set({ playing: false })
          },
          onError: () => {
            broken.add(state.index)
            if (broken.size >= TRACKS.length) set({ playing: false, failed: true })
            else next()
          },
        },
      })
    }
    if (window.YT?.Player) return make()
    const before = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      before?.()
      make()
    }
    const script = document.createElement('script')
    script.src = 'https://www.youtube.com/iframe_api'
    document.head.appendChild(script)
  })
  return ready
}

export function play() {
  set({ playing: true })
  if (TRACKS.length === 0 || broken.size >= TRACKS.length) return
  loadPlayer().then((p) => {
    if (state.playing) p.playVideo()
  })
}

export function pause() {
  set({ playing: false })
  player?.pauseVideo?.()
}

export function next() {
  if (TRACKS.length === 0 || broken.size >= TRACKS.length) return
  let index = (state.index + 1) % TRACKS.length
  while (broken.has(index)) index = (index + 1) % TRACKS.length
  set({ index })
  if (!player) return
  // One track alone starts again from its beginning.
  if (state.playing) player.loadVideoById(TRACKS[index].youtube)
  else player.cueVideoById(TRACKS[index].youtube)
}
