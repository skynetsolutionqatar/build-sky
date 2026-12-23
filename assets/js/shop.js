// BOQ list, product filters and the enquiry form. Works without Motion.
(() => {
  const WHATSAPP = '97455824190'; // enquiries open a WhatsApp chat with this number
  const $ = (s, root = document) => [...root.querySelectorAll(s)];
  const one = (s, root = document) => root.querySelector(s);
  const send = (text) => window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');

  const form = one('#enquiry');
  const category = one('[name="category"]', form);
  const requirements = one('[name="requirements"]', form);

  // ---------- BOQ list (kept in this browser) ----------
  const KEY = 'buildsky-boq';
  let list = [];
  try { list = JSON.parse(localStorage.getItem(KEY)) || []; } catch { /* storage unavailable */ }
  const dialog = one('#boq');
  const rows = one('[data-boq-rows]');

  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* keep in memory */ }
  };
  const lines = () => list.map((i, n) => `${n + 1}. ${i.name}${i.qty ? ` - ${i.qty}` : ''}`).join('\n');

  const render = () => {
    $('[data-boq-count]').forEach((el) => { el.textContent = list.length; });
    one('[data-boq-empty]').hidden = list.length > 0;
    one('[data-boq-actions]').hidden = list.length === 0;
    rows.replaceChildren(...list.map((item, index) => {
      const li = one('template#boq-row').content.firstElementChild.cloneNode(true);
      one('[data-name]', li).textContent = item.name;
      const qty = one('input', li);
      qty.value = item.qty;
      qty.setAttribute('aria-label', `Quantity of ${item.name}`);
      qty.addEventListener('input', () => { item.qty = qty.value; save(); });
      one('button', li).addEventListener('click', () => { list.splice(index, 1); save(); render(); });
      return li;
    }));
    $('[data-add]').forEach((b) => {
      const added = list.some((i) => i.name === b.dataset.add);
      b.setAttribute('aria-pressed', String(added));
      b.textContent = added ? '✓ In BOQ' : '+ BOQ';
    });
  };

  $('[data-add]').forEach((b) => b.addEventListener('click', () => {
    const index = list.findIndex((i) => i.name === b.dataset.add);
    index < 0 ? list.push({ name: b.dataset.add, qty: '' }) : list.splice(index, 1);
    save();
    render();
  }));
  $('[data-boq-open]').forEach((b) => b.addEventListener('click', () => dialog.showModal()));
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  $('[data-boq-close]').forEach((b) => b.addEventListener('click', () => dialog.close()));
  one('[data-boq-send]').addEventListener('click', () => send(`Hello Build Sky, please quote for:\n${lines()}`));
  one('[data-boq-fill]').addEventListener('click', () => {
    requirements.value = lines();
    dialog.close();
    form.scrollIntoView({ behavior: 'smooth' });
  });
  render();

  // ---------- Prefill the form from cards and buttons ----------
  $('[data-category]').forEach((a) => a.addEventListener('click', () => { category.value = a.dataset.category; }));
  $('[data-prefill]').forEach((a) => a.addEventListener('click', () => { requirements.value = a.dataset.prefill; }));

  // ---------- Product search and filters ----------
  const cards = $('[data-group]');
  const chips = $('[data-filter]');
  const search = one('#product-search');
  let group = 'All';
  const apply = () => {
    const term = search.value.trim().toLowerCase();
    let shown = 0;
    cards.forEach((c) => {
      const match = (group === 'All' || c.dataset.group === group) && c.textContent.toLowerCase().includes(term);
      c.hidden = !match;
      if (match) { shown += 1; c.style.opacity = 1; }
    });
    one('[data-no-results]').hidden = shown > 0;
  };
  chips.forEach((chip) => chip.addEventListener('click', () => {
    group = chip.dataset.filter;
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
    apply();
  }));
  search.addEventListener('input', apply);

  // ---------- Enquiry form ----------
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const text = [...form.elements]
      .filter((el) => el.name && data.get(el.name).trim())
      .map((el) => `${el.dataset.label}: ${data.get(el.name).trim()}`)
      .join('\n');
    send(`Hello Build Sky, I would like a quotation.\n\n${text}`);
    one('[data-form-status]').textContent = 'WhatsApp is opening with your enquiry. Press send there to deliver it.';
  });
})();
