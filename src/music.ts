const tracks = [
  { title: 'Hotel California', source: new URL('./assets/background-music.ogg', import.meta.url).href },
  { title: 'Foggy Mountain Breakdown', source: new URL('./assets/foggy-mountain-breakdown.ogg', import.meta.url).href },
  { title: 'Dueling Banjos', source: new URL('./assets/dueling-banjos.ogg', import.meta.url).href },
];

const player = document.querySelector<HTMLAudioElement>('#background-music')!;
const muteButton = document.querySelector<HTMLButtonElement>('#music-toggle')!;
const nextButton = document.querySelector<HTMLButtonElement>('#music-next')!;
const trackLabel = document.querySelector<HTMLElement>('#music-track')!;
let trackIndex = 0;
let playingGame = false;

player.volume = 0.25;

function loadTrack(): void {
  const track = tracks[trackIndex];
  player.src = track.source;
  trackLabel.textContent = track.title;
}

function playTrack(): void {
  if (!playingGame || player.muted) return;
  void player.play().catch(() => {
    // Audio errors should not prevent the game from running.
  });
}

function nextTrack(): void {
  trackIndex = (trackIndex + 1) % tracks.length;
  loadTrack();
  playTrack();
}

export function startMusic(): void {
  playingGame = true;
  if (!player.getAttribute('src')) loadTrack();
  playTrack();
}

export function stopMusic(): void {
  playingGame = false;
  player.pause();
  player.currentTime = 0;
}

muteButton.addEventListener('click', () => {
  player.muted = !player.muted;
  muteButton.setAttribute('aria-pressed', String(player.muted));
  if (player.muted) player.pause();
  else playTrack();
});
nextButton.addEventListener('click', nextTrack);
player.addEventListener('ended', () => {
  if (playingGame) nextTrack();
});
