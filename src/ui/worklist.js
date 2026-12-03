// Panneau « Liste des œuvres » : toutes les œuvres de la salle affichée.
// Un clic (ou Entrée) sur une œuvre amène la caméra devant elle.
const $ = (id) => document.getElementById(id);

export function createWorkList({ onChoose }) {
  const panel = $('worksPanel');
  const toggle = $('worksToggle');
  const list = $('worksList');

  function setOpen(open, { restoreFocus = true } = {}) {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('works-open', open);
    if (open) {
      const first = list.querySelector('button');
      if (first) first.focus();
    } else if (restoreFocus) {
      toggle.focus();
    }
  }

  // Reconstruit la liste pour la salle affichée
  function render(exhibits) {
    list.innerHTML = '';
    exhibits.forEach((ex) => {
      const it = ex.item;
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.className = `work ${it.future ? 'future' : 'past'}`;
      // Le nom accessible reprend le texte visible dans le même ordre (année, titre, nature)
      btn.setAttribute('aria-label', `${it.year} ${it.title}, ${it.future ? 'souvenir du futur (imaginaire)' : 'événement réel'} : aller devant l'œuvre`);
      const year = document.createElement('span');
      year.className = 'work-year';
      year.textContent = it.year;
      const body = document.createElement('span');
      body.className = 'work-body';
      const title = document.createElement('span');
      title.className = 'work-title';
      title.textContent = it.title;
      const kind = document.createElement('span');
      kind.className = 'work-kind';
      kind.textContent = it.future ? '✧ Souvenir du futur' : '◆ Événement réel';
      body.append(title, kind);
      btn.append(year, body);
      btn.addEventListener('click', () => {
        setOpen(false, { restoreFocus: false });
        onChoose(ex);
      });
      li.appendChild(btn);
      list.appendChild(li);
    });
  }

  toggle.addEventListener('click', () => setOpen(panel.hidden));
  $('worksClose').addEventListener('click', () => setOpen(false));
  panel.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setOpen(false); }
  });

  return { render, close: () => { if (!panel.hidden) setOpen(false, { restoreFocus: false }); } };
}
