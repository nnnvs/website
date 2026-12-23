// The original table and research notes are the source for both layouts.
const table = document.querySelector('#ledger');
const body = table.tBodies[0];
const results = document.querySelector('#results');
const search = document.querySelector('#search');
const category = document.querySelector('#category');
const evidence = document.querySelector('#evidence');
const sort = document.querySelector('#sort-select');
const listView = document.querySelector('#list-view');
const tableView = document.querySelector('#table-view');
const empty = document.querySelector('#empty');
const count = document.querySelector('#count');

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

const highlights = document.querySelector('#highlights');
const stats = document.querySelectorAll('.stat-num');
const labels = ['SkyDex cards', 'Zenodo preprints', 'Validated TESS exoplanets', 'MPC submissions'];
labels.forEach((label, i) => {
  const group = element('div');
  group.append(element('dt', label), element('dd', stats[i].textContent.split(' ')[0]));
  highlights.append(group);
});
highlights.hidden = false;

const updated = document.querySelector('.subtitle').textContent.match(/Updated (\d{4}-\d\d-\d\d)/);
if (updated) {
  document.querySelector('#updated').textContent = new Date(updated[1]).toLocaleDateString(
    'en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }
  );
}
const notes = document.querySelector('#notes');
document.querySelector('a[href="#notes"]').addEventListener('click', () => notes.open = true);
if (location.hash === '#notes') notes.open = true;

const shortLabels = {
  tno: 'TNO', dwarf: 'Dwarf planet', centaur: 'Centaur', planet: 'Exoplanet',
  bh: 'Black hole / remnant', wd: 'Compact binary / WD', microlens: 'Microlensing',
  kill: 'Audit / null result', jwst: 'JWST high-z', mlorbit: 'Machine learning',
  tidal: 'Tides / galaxies', transient: 'Transient / AGN', lens: 'Strong lens', roman: 'Roman'
};

// Validation and dynamic confirmation are distinct claims in the source table.
function planetEvidence(row) {
  const verdict = row.cells[6].querySelector('.status-pill').textContent;
  if (verdict.startsWith('Validated')) return 'validated';
  if (verdict.includes('Dynamically Confirmed')) return 'confirmed';
  return 'followup';
}

function makeEntry(row, categories, level, size) {
  const entry = element('details', '', 'entry');
  entry.id = 'record-' + row.dataset.idx;
  const summary = element('summary');
  const name = row.querySelector('.obj-name').textContent;
  const [title, ...description] = name.split(' — ');
  // Only the table needs a short pinned label. Preserve the full cell in List.
  row.cells[0].dataset.object = title;
  const object = element('span', '', 'object');
  object.append(element('strong', title));
  object.append(element('span', description.join(' — ') || row.querySelector('.obj-sub')?.textContent));
  const tags = element('span', '', 'categories');
  for (const key of categories) tags.append(element('span', shortLabels[key] || key, key));
  if (level) {
    const label = evidence.querySelector('[value="' + level + '"]').textContent;
    tags.append(element('span', label, level === 'followup' ? 'st-candidate' : 'st-confirmed'));
  }
  const uploaded = row.querySelector('.uploaded-main, .uploaded-date, .uploaded-none');
  summary.append(object, tags, element('span', size || '—', 'size'), element('span', uploaded?.textContent, 'date'));
  entry.append(summary);
  entry.addEventListener('toggle', () => {
    if (entry.open && !entry.hidden && !results.hidden) saveState(entry.id);
    else if (location.hash === '#' + entry.id) saveState('');
  });

  // Copy the rich text and source links only for entries the reader opens.
  entry.addEventListener('toggle', () => {
    const fields = element('dl', '', 'fields');
    for (const cell of row.cells) {
      const heading = table.tHead.rows[0].cells[cell.cellIndex];
      const field = element('div', '', cell.className);
      const value = element('dd');
      value.append(...Array.from(cell.childNodes, child => child.cloneNode(true)));
      field.append(element('dt', heading.textContent), value);
      fields.append(field);
    }
    const link = element('a', 'Link to entry', 'permalink');
    link.href = '#' + entry.id;
    entry.append(link, fields);
  }, { once: true });
  return entry;
}

const totals = new Map();
const rows = Array.from(body.rows, row => {
  const categories = row.dataset.cat.split(/\s+/);
  for (const key of categories) totals.set(key, (totals.get(key) || 0) + 1);
  const index = Number(row.dataset.idx);
  const uploaded = row.dataset.uploaded ? Date.parse(row.dataset.uploaded) : null;
  // Some survey rows carry a size threshold instead of an object's diameter.
  const size = row.querySelector('.diam-main')?.textContent || '';
  const diameter = size.includes('km') ? Number(row.dataset.diam) : -1;
  const level = categories.includes('planet') ? planetEvidence(row) : null;
  const entry = makeEntry(row, categories, level, size);
  return { row, categories, index, uploaded, diameter, level, entry };
});

for (const option of category.options) {
  if (option.value === 'all') continue;
  option.textContent += ` (${totals.get(option.value) || 0})`;
}

// Read the long descriptions and source URLs only when searching these records.
function matchesSearch(item, query) {
  if (!query) return true;
  if (item.text === undefined) {
    const { row, categories } = item;
    item.text = [row.textContent, ...categories.map(key => shortLabels[key]),
      ...Array.from(row.querySelectorAll('a'), a => a.href)].join(' ').toLowerCase();
  }
  return item.text.includes(query);
}

function filter() {
  const selected = category.value;
  evidence.hidden = selected !== 'planet';
  if (evidence.hidden) evidence.value = 'all';
  const level = evidence.value;
  const query = search.value.trim().toLowerCase();
  let matches = 0;
  for (const item of rows) {
    const visible = (selected === 'all' || item.categories.includes(selected)) &&
      (level === 'all' || item.level === level) && matchesSearch(item, query);
    const hidden = !visible;
    if (item.entry.hidden !== hidden) item.row.hidden = item.entry.hidden = hidden;
    if (visible) matches++;
  }
  count.textContent = matches === rows.length ? matches : `${matches} of ${rows.length}`;
  empty.hidden = matches > 0;
}

// Moving every rich table row also detaches thousands of descendants. Keep the
// source table in place until the reader actually requests the table layout.
let tableOrder;
function syncTableOrder() {
  if (tableOrder === sort.value) return;
  body.append(...rows.map(item => item.row));
  tableOrder = sort.value;
}

function sortRows() {
  const order = sort.value;
  rows.sort((left, right) => {
    const original = left.index - right.index;
    if (order === 'default') return original;
    if (order === 'diam') return right.diameter - left.diameter || original;
    // Unpublished entries always follow records with a SkyDex date.
    if (left.uploaded === null) return right.uploaded === null ? original : 1;
    if (right.uploaded === null) return -1;
    const diff = left.uploaded - right.uploaded;
    return (order === 'newest' ? -diff : diff) || original;
  });
  if (results.hidden) syncTableOrder();
  results.append(...rows.map(item => item.entry));
  for (const button of table.querySelectorAll('[data-sort]')) {
    const active = button.dataset.sort === sort.value ||
      (button.dataset.sort === 'newest' && sort.value === 'oldest');
    if (active) button.parentElement.setAttribute('aria-sort', sort.value === 'oldest' ? 'ascending' : 'descending');
    else button.parentElement.removeAttribute('aria-sort');
  }
}

// A column shortcut avoids repeated horizontal swipes on narrow screens.
const jump = element('select', '', 'jump-column');
jump.setAttribute('aria-label', 'Jump to column');
jump.add(new Option('Jump to column…', ''));
const headings = table.tHead.rows[0].cells;
for (const cell of Array.from(headings).slice(1)) {
  jump.add(new Option(cell.textContent.trim(), cell.cellIndex));
}
jump.addEventListener('change', () => {
  if (!jump.value) return;
  const shell = table.parentElement;
  const column = headings[jump.value];
  shell.scrollLeft += column.getBoundingClientRect().left - headings[0].getBoundingClientRect().right;
  jump.value = '';
  shell.focus({ preventScroll: true });
});
table.parentElement.before(jump);
const back = element('a', '↑ Back to filters', 'back-to-filters');
back.href = '#controls';
table.parentElement.after(back);

function setTableMode(enabled) {
  jump.hidden = !enabled;
  results.hidden = enabled;
  table.parentElement.hidden = !enabled;
  listView.setAttribute('aria-pressed', !enabled);
  tableView.setAttribute('aria-pressed', enabled);
}

const columns = element('div', '', 'columns');
columns.setAttribute('aria-hidden', 'true');
for (const label of ['Object', 'Category', 'Diameter', 'SkyDex upload']) columns.append(element('span', label));
results.append(columns);
for (const button of table.querySelectorAll('[data-sort]')) {
  button.addEventListener('click', () => {
    const key = button.dataset.sort;
    sort.value = sort.value === key ? (key === 'newest' ? 'oldest' : 'newest') : key;
    sortRows();
    saveState();
  });
}
const controls = { q: search, category, evidence, sort };
const defaults = { q: '', category: 'all', evidence: 'all', sort: 'newest' };

function saveState(id = location.hash.slice(1)) {
  const url = new URL(location.href);
  for (const [key, control] of Object.entries(controls)) {
    if (control.value === defaults[key]) url.searchParams.delete(key);
    else url.searchParams.set(key, control.value);
  }
  if (results.hidden) url.searchParams.set('view', 'table');
  else url.searchParams.delete('view');
  const entry = document.getElementById(id);
  url.hash = !results.hidden && entry?.open && !entry.hidden ? id : '';
  history.replaceState(null, '', url);
}

function restoreEntry() {
  if (location.hash === '#notes') notes.open = true;
  const entry = document.getElementById(location.hash.slice(1));
  if (!entry?.classList.contains('entry') || entry.hidden) return;
  setTableMode(false);
  entry.open = true;
  entry.scrollIntoView();
}

const params = new URLSearchParams(location.search);
for (const [key, control] of Object.entries(controls)) {
  control.value = params.get(key) || defaults[key];
  if (control.value === '') control.value = defaults[key];
}
listView.addEventListener('click', () => { setTableMode(false); saveState(); });
tableView.addEventListener('click', () => { syncTableOrder(); setTableMode(true); saveState(); });
function updateFilters() {
  filter();
  saveState();
}
search.addEventListener('input', updateFilters);
category.addEventListener('change', updateFilters);
evidence.addEventListener('change', updateFilters);
sort.addEventListener('change', () => { sortRows(); saveState(); });
empty.querySelector('button').addEventListener('click', () => {
  search.value = '';
  category.value = 'all';
  updateFilters();
  search.focus();
});
setTableMode(params.get('view') === 'table');
sortRows();
filter();
document.querySelector('#views').hidden = false;
document.querySelector('#controls').hidden = false;
window.addEventListener('hashchange', restoreEntry);
restoreEntry();
