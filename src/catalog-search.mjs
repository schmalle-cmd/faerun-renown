// Keep the search input mounted, including during composition and selection edits.
export function bindCatalogSearch(root, initial, search) {
  const input = root.querySelector('[data-role="search"]');
  if (!input) return;
  const list = root.querySelector('.frn-faction-list');
  const template = root.querySelector('template[data-role="faction-row"]');
  const pager = root.querySelector('.frn-pagination');
  function update(page) {
    const rows = page.factions.map(f => {
      const row = template.content.firstElementChild.cloneNode(true);
      row.dataset.id = f.id;
      row.classList.toggle('active', f.selected);
      row.querySelector('.frn-faction-name').textContent = f.name;
      row.querySelector('small').textContent = (f.geography?.label ?? '') + (f.geography?.inferred ? ' *' : '');
      const badge = row.querySelector('.frn-mini-status');
      badge.classList.add('frn-status-' + f.status);
      badge.textContent = f.statusLabel;
      return row;
    });
    if (!rows.length) {
      const empty = root.ownerDocument.createElement('div');
      empty.className = 'frn-empty';
      empty.textContent = 'Keine passenden Fraktionen.';
      rows.push(empty);
    }
    list.replaceChildren(...rows);
    list.scrollTop = 0;
    root.querySelector('.frn-factions .frn-count').textContent = page.resultCount + ' Treffer';
    pager.querySelector('span').textContent = `Seite ${page.pageNumber} / ${page.pageCount}`;
    pager.querySelector('[data-step="-1"]').disabled = !page.hasPrevious;
    pager.querySelector('[data-step="1"]').disabled = !page.hasNext;
  }
  update(initial);
  input.addEventListener('input', () => update(search(input.value)));
}
