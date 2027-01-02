// What is playing and who recorded it, and the sound button.
import { sound } from './sound.js';

export function createSongPanel(panel, button) {
  const title = panel.querySelector('b'), film = panel.querySelector('span'), credit = panel.querySelector('small');
  sound.onChange(song => {
    panel.hidden = !song;
    if (!song) return;
    title.textContent = song.title; film.textContent = song.film;
    credit.textContent = song.credit || ''; credit.hidden = !song.credit;
    if (song.licence) { const a = document.createElement('a'); a.href = song.licence[1]; a.target = '_blank'; a.rel = 'noopener'; a.textContent = song.licence[0]; credit.append(', ', a, ', shortened'); }
  });
  const label = () => { button.setAttribute('aria-pressed', !sound.muted); button.title = sound.muted ? 'Sound is off' : 'Sound is on'; };
  button.addEventListener('click', () => { sound.toggle(); label(); });
  label();
}
