// Fenêtre de détail d'une œuvre
import { ROOMS } from '../data/items.js';

const dialog = document.getElementById('detail');
document.getElementById('d-close').addEventListener('click', () => dialog.close());

export const isDialogOpen = () => dialog.open;

export function openDetail(item) {
  const room = ROOMS[item.room];
  document.getElementById('d-year').textContent = item.year;
  document.getElementById('d-title').textContent = item.title;
  document.getElementById('d-room').textContent = `${room.symbol} ${room.name}`;
  document.getElementById('d-kind').textContent = item.future ? 'Souvenir du futur (imaginaire)' : 'Événement réel';
  document.getElementById('d-text').textContent = item.text;
  const solves = document.getElementById('d-solves');
  solves.textContent = item.solves ? `↳ Résout le défi : ${item.solves}` : '';
  solves.hidden = !item.solves;
  dialog.classList.toggle('future', !!item.future);
  document.getElementById('d-kind').classList.toggle('future', !!item.future);
  dialog.showModal();
}
