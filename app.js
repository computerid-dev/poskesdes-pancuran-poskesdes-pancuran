'use strict';

const DB_KEY = 'poskesdes_visits_v1';
const PIN_KEY = 'poskesdes_pin_v1';
const BELANJA_KEY = 'poskesdes_belanja_v1';
const HUTANG_KEY = 'poskesdes_hutang_v1';

const T = (key, label, type = 'text', readonly = false) => ({ key, label, type, readonly });
const HP = T('hp', 'No. WhatsApp (contoh 6281234567890)', 'tel');
const IDENT = [T('nama', 'Nama'), T('umur', 'Umur (tahun)', 'number'), T('alamat', 'Alamat'), HP];
const TAIL = [T('keluhan', 'Keluhan', 'area'), T('obat', 'Obat', 'area'), T('tindakan', 'Tindakan', 'area'), T('kontrol', 'Tanggal kontrol berikutnya', 'date')];

const CATS = {
  hamil: { name: 'Ibu Hamil', fields: [
    T('gravida', 'Kehamilan ke-', 'number'), T('hpht', 'HPHT', 'date'), T('hpl', 'HPL (otomatis)', 'text', true),
    T('usia', 'Usia kehamilan (otomatis)', 'text', true), T('tensi', 'Tensi (mmHg)'), T('bb', 'BB (kg)', 'number'),
    T('tb', 'TB (cm)', 'number'), T('lila', 'LILA (cm)', 'number'), T('tfu', 'TFU (cm)', 'number'),
    T('djj', 'DJJ (x/menit)', 'number'), T('posisi', 'Posisi janin'), T('hb', 'HB (g/dL)', 'number'),
    T('tt', 'Imunisasi TT'), T('fe', 'Tablet Fe') ] },
  kb: { name: 'KB', fields: [
    T('tensi', 'Tensi (mmHg)'), T('bb', 'BB (kg)', 'number'),
    { key: 'jenis', label: 'Jenis KB', type: 'select', options: ['Suntik 1 bulan', 'Suntik 3 bulan', 'Pil', 'Implan', 'IUD', 'Kondom', 'Lainnya'] },
    T('tglkb', 'Tanggal suntik/pasang', 'date') ] },
  salin: { name: 'Persalinan', fields: [
    T('tglsalin', 'Tanggal persalinan', 'date'), T('jam', 'Jam persalinan', 'time'), T('jenissalin', 'Jenis persalinan'),
    T('tensi', 'Tensi ibu (mmHg)'), T('nadi', 'Nadi ibu (x/menit)', 'number'), T('suhu', 'Suhu ibu (°C)', 'number'),
    T('darah', 'Perdarahan (cc)', 'number'), T('jk', 'Jenis kelamin bayi'), T('bbbayi', 'BB bayi (gram)', 'number'),
    T('pbbayi', 'Panjang badan bayi (cm)', 'number'), T('apgar', 'APGAR'), T('imd', 'IMD'), T('kondisi', 'Kondisi ibu dan bayi') ] },
  balita: { name: 'Bayi dan Balita',
    ident: [T('nama', 'Nama'), T('umur', 'Umur (tahun, boleh dikosongkan)', 'number'), T('umurbulan', 'Umur (bulan)', 'number'), T('alamat', 'Alamat'), HP],
    fields: [
    T('lahir', 'Tanggal lahir', 'date'), T('umurauto', 'Umur (otomatis)', 'text', true), T('ortu', 'Nama orang tua'),
    T('suhu', 'Suhu (°C)', 'number'), T('bb', 'BB (kg)', 'number'), T('tb', 'Panjang/tinggi badan (cm)', 'number'),
    T('lk', 'Lingkar kepala (cm)', 'number'), T('lila', 'LILA (cm)', 'number'), T('imun', 'Imunisasi'),
    T('vita', 'Vitamin A'), T('gizi', 'Status gizi') ] },
  lansia: { name: 'Lansia', fields: [
    T('tensi', 'Tensi (mmHg)'), T('nadi', 'Nadi (x/menit)', 'number'), T('suhu', 'Suhu (°C)', 'number'),
    T('bb', 'BB (kg)', 'number'), T('tb', 'TB (cm)', 'number'), T('gula', 'Gula darah (mg/dL)', 'number'),
    T('kolesterol', 'Kolesterol (mg/dL)', 'number'), T('asam', 'Asam urat (mg/dL)', 'number') ] },
  ranap: { name: 'Ranap', fields: [
    T('tglmasuk', 'Tanggal masuk', 'date'), T('jammasuk', 'Jam masuk', 'time'), T('tglkeluar', 'Tanggal keluar (kosongkan jika masih dirawat)', 'date'),
    T('kamar', 'Kamar/tempat tidur'), T('diagnosa', 'Diagnosa'), T('tensi', 'Tensi awal (mmHg)'),
    T('suhu', 'Suhu awal (°C)', 'number'), T('nadi', 'Nadi awal (x/menit)', 'number'),
    T('observasi', 'Catatan observasi (tensi, suhu, nadi tiap hari)', 'area'),
    { key: 'kondisipulang', label: 'Kondisi pasien', type: 'select', options: ['Masih dirawat', 'Membaik', 'Pulang', 'Dirujuk'] },
    T('pj', 'Penanggung jawab/keluarga') ] },
  umum: { name: 'Berobat Umum', fields: [
    T('tensi', 'Tensi (mmHg)'), T('suhu', 'Suhu (°C)', 'number'), T('nadi', 'Nadi (x/menit)', 'number'),
    T('bb', 'BB (kg)', 'number'), T('diagnosa', 'Diagnosa') ] },
  beli: { name: 'Beli Obat', fees: ['obatfee'], ident: [T('nama', 'Nama'), T('alamat', 'Alamat'), HP], fields: [],
    tail: [T('obat', 'Obat yang dibeli', 'area')] },
  lain: { name: 'Lain-lain', fees: ['lainfee'], ident: [T('nama', 'Nama'), HP],
    fields: [T('ket', 'Keterangan', 'area')], tail: [] },
};
const defsFor = (key) => { const c = CATS[key]; return [...(c.ident || IDENT), ...c.fields, ...(c.tail || TAIL)]; };
const FEES = [['jasa', 'Biaya jasa pemeriksaan'], ['tindakanfee', 'Biaya tindakan'], ['obatfee', 'Biaya obat'], ['ranapfee', 'Biaya perawatan Ranap', 'ranap'], ['lainfee', 'Biaya lain-lain', 'lain']];
const feesFor = (c) => FEES.filter(([k, , only]) => (CATS[c].fees ? CATS[c].fees.includes(k) : !only || only === c));
const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const SPLIT = [['Modal', 50], ['Kebutuhan', 30], ['Tabungan', 20]];

const $ = (sel, root = document) => root.querySelector(sel);
const view = $('#view');
let tab = 'home';
let activeCat = 'hamil';
let editId = null;
let prefill = null;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rupiah = (n) => 'Rp ' + Math.round(Number(n) || 0).toLocaleString('id-ID');
const pad = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => ymd(new Date());
const fmtDate = (s) => (s ? s.split('-').reverse().join('-') : '');

function load() {
  try { const v = JSON.parse(localStorage.getItem(DB_KEY) || '[]'); return Array.isArray(v) ? v : []; }
  catch (e) { return []; }
}
function save(list) {
  try { localStorage.setItem(DB_KEY, JSON.stringify(list)); return true; }
  catch (e) { toast('Data gagal disimpan, penyimpanan HP mungkin penuh.'); return false; }
}
function loadBelanja() {
  try { const v = JSON.parse(localStorage.getItem(BELANJA_KEY) || '[]'); return Array.isArray(v) ? v : []; }
  catch (e) { return []; }
}
function saveBelanja(list) {
  try { localStorage.setItem(BELANJA_KEY, JSON.stringify(list)); return true; }
  catch (e) { toast('Data gagal disimpan, penyimpanan HP mungkin penuh.'); return false; }
}
function loadHutang() {
  try { const v = JSON.parse(localStorage.getItem(HUTANG_KEY) || '[]'); return Array.isArray(v) ? v : []; }
  catch (e) { return []; }
}
function saveHutang(list) {
  try { localStorage.setItem(HUTANG_KEY, JSON.stringify(list)); return true; }
  catch (e) { toast('Data gagal disimpan, penyimpanan HP mungkin penuh.'); return false; }
}
const KIND = { piutang: 'Orang lain berhutang ke saya', hutang: 'Saya berhutang ke orang lain' };
const paidOf = (d) => (d.pays || []).reduce((s, p) => s + p.amount, 0);
const restOf = (d) => Math.max(0, d.amount - paidOf(d));
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { t.hidden = true; }, 2600);
}
const total = (v) => FEES.reduce((s, [k]) => s + (Number(v.fee && v.fee[k]) || 0), 0);

function greeting() {
  const h = new Date().getHours();
  return h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam';
}

function waLink(v) {
  const hp = String((v.data && v.data.hp) || '').replace(/\D/g, '').replace(/^0/, '62');
  return hp ? `https://wa.me/${hp}` : '';
}

function visitCard(v, withDelete) {
  const cat = CATS[v.cat];
  const defs = defsFor(v.cat);
  const rows = defs.filter((f) => v.data[f.key]).map((f) => `<dt>${esc(f.label.replace(/ \(.*\)/, ''))}</dt><dd>${esc(f.type === 'date' ? fmtDate(v.data[f.key]) : v.data[f.key])}</dd>`).join('');
  const fees = FEES.filter(([k]) => v.fee && v.fee[k]).map(([k, l]) => `<dt>${l}</dt><dd>${rupiah(v.fee[k])}</dd>`).join('');
  const wa = waLink(v);
  return `<details class="item"><summary>
      <div class="row"><b>${esc(v.data.nama)}</b><span class="tag">${esc(cat.name)}</span></div>
      <small>${fmtDate(v.date)} ${esc(v.time)} · ${rupiah(total(v))}</small></summary>
      <dl class="kv">${rows}${fees}<dt>Total biaya</dt><dd><b>${rupiah(total(v))}</b></dd></dl>
      <div class="row">${wa ? `<a class="btn sm alt" href="${wa}">Kirim WhatsApp</a>` : '<span></span>'}
      <span class="actions"><button class="btn sm alt" data-edit="${v.id}">Edit</button>${withDelete ? ` <button class="btn sm del" data-del="${v.id}">Hapus</button>` : ''}</span></div></details>`;
}

function renderHome() {
  const list = load();
  const t = today();
  const todays = list.filter((v) => v.date === t).sort((a, b) => b.time.localeCompare(a.time));
  const month = list.filter((v) => v.date.slice(0, 7) === t.slice(0, 7));
  const tomorrow = ymd(new Date(Date.now() + 864e5));
  const inpatients = list.filter((v) => v.cat === 'ranap' && !v.data.tglkeluar && v.data.kondisipulang !== 'Pulang' && v.data.kondisipulang !== 'Dirujuk');
  const due = list.filter((v) => v.data.kontrol === t || v.data.kontrol === tomorrow);
  view.innerHTML = `
    <div class="card soft"><b>${greeting()}, Bu Bidan.</b><br><span class="muted">Semoga hari ini lancar dan menyenangkan.</span></div>
    <div class="grid2">
      <div class="card stat"><b>${todays.length}</b><span>Pasien hari ini</span></div>
      <div class="card stat"><b>${rupiah(todays.reduce((s, v) => s + total(v), 0))}</b><span>Pendapatan hari ini</span></div>
      <div class="card stat"><b>${month.length}</b><span>Pasien bulan ini</span></div>
      <div class="card stat"><b>${rupiah(month.reduce((s, v) => s + total(v), 0))}</b><span>Pendapatan bulan ini</span></div>
    </div>
    ${due.length ? `<h2>Jadwal kontrol hari ini dan besok</h2><div class="card">${due.map((v) => `<div class="item"><div class="row"><b>${esc(v.data.nama)}</b><span class="tag">${esc(CATS[v.cat].name)}</span></div><small>Kontrol ${fmtDate(v.data.kontrol)}</small>${waLink(v) ? ` · <a href="${waLink(v)}">Ingatkan lewat WhatsApp</a>` : ''}</div>`).join('')}</div>` : ''}
    ${inpatients.length ? `<h2>Pasien Ranap yang masih dirawat</h2><div class="card">${inpatients.map((v) => visitCard(v, false)).join('')}</div>` : ''}
    <h2>Pasien hari ini</h2>
    <div class="card">${todays.length ? todays.map((v) => visitCard(v, false)).join('') : '<div class="empty">Belum ada pasien hari ini.<br>Tekan Tambah untuk mencatat kunjungan pertama.</div>'}</div>`;
}

function fieldHtml(f) {
  const id = `f_${f.key}`;
  const ro = f.readonly ? ' readonly' : '';
  if (f.type === 'area') return `<label for="${id}">${f.label}</label><textarea id="${id}"></textarea>`;
  if (f.type === 'select') return `<label for="${id}">${f.label}</label><select id="${id}"><option value="">Pilih</option>${f.options.map((o) => `<option>${o}</option>`).join('')}</select>`;
  const mode = f.type === 'number' ? ' inputmode="decimal" step="any"' : '';
  return `<label for="${id}">${f.label}</label><input id="${id}" type="${f.type}"${mode}${ro}>`;
}

const chipsHtml = (hidden) => `<div class="chips" id="cats"${hidden ? ' hidden' : ''}>${Object.entries(CATS).map(([k, c]) => `<button class="chip${k === activeCat ? ' on' : ''}" data-cat="${k}">${c.name}</button>`).join('')}<button class="chip${activeCat === 'hutang' ? ' on' : ''}" data-cat="hutang">Hutang</button></div>`;

function renderHutangForm() {
  view.innerHTML = `
    ${chipsHtml(false)}
    <h2>Catat hutang</h2>
    <form class="card stack" id="hform" novalidate>
      <label for="h_kind">Jenis</label>
      <select id="h_kind">${Object.entries(KIND).map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select>
      <label for="h_name">Nama</label><input id="h_name" type="text" autocomplete="off">
      <label for="h_note">Keterangan (boleh kosong)</label><input id="h_note" type="text">
      <label for="h_amount">Jumlah hutang (Rp)</label><input id="h_amount" type="number" inputmode="numeric" min="1">
      <label for="h_date">Tanggal</label><input id="h_date" type="date" value="${today()}">
      <label for="h_due">Jatuh tempo (boleh kosong)</label><input id="h_due" type="date">
      <button class="btn" type="submit">Simpan hutang</button>
    </form>`;
  $('#hform').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#h_name').value.trim();
    const amount = Math.round(Number($('#h_amount').value));
    if (!name) { toast('Nama perlu diisi dulu.'); $('#h_name').focus(); return; }
    if (!(amount > 0)) { toast('Jumlah hutang harus lebih dari 0.'); $('#h_amount').focus(); return; }
    if (!$('#h_date').value) { toast('Tanggal perlu diisi.'); return; }
    const list = loadHutang();
    list.push({ id: String(Date.now()) + Math.floor(Math.random() * 1000), kind: $('#h_kind').value, name, note: $('#h_note').value.trim(), amount, date: $('#h_date').value, due: $('#h_due').value, pays: [] });
    if (saveHutang(list)) { toast('Hutang tersimpan.'); setTab('money'); }
  });
}

function renderAdd() {
  if (activeCat === 'hutang') return renderHutangForm();
  const cat = CATS[activeCat];
  const fields = defsFor(activeCat);
  const rec = editId ? load().find((v) => v.id === editId) || null : null;
  view.innerHTML = `
    ${chipsHtml(!!rec)}
    <h2>${rec ? 'Edit kunjungan' : 'Catat kunjungan'}: ${cat.name}</h2>
    <form class="card" id="form" novalidate>
      ${fields.map(fieldHtml).join('')}
      <h2>Biaya</h2>
      ${feesFor(activeCat).map(([k, l]) => `<label for="fee_${k}">${l} (Rp)</label><input id="fee_${k}" type="number" inputmode="numeric" min="0" value="">`).join('')}
      <p class="muted">Total: <b id="totalFee">Rp 0</b></p>
      <button class="btn" type="submit">${rec ? 'Simpan perubahan' : 'Simpan data'}</button>${rec ? '<button class="btn alt" type="button" id="cancelEdit">Batal</button>' : ''}
    </form>`;
  const form = $('#form');
  const sumFee = () => { $('#totalFee').textContent = rupiah(feesFor(activeCat).reduce((s, [k]) => s + (Number($(`#fee_${k}`).value) || 0), 0)); };
  feesFor(activeCat).forEach(([k]) => $(`#fee_${k}`).addEventListener('input', sumFee));
  const hpht = $('#f_hpht');
  if (hpht) hpht.addEventListener('change', () => {
    if (!hpht.value) { $('#f_hpl').value = ''; $('#f_usia').value = ''; return; }
    const d = new Date(hpht.value + 'T00:00:00');
    const hpl = new Date(d); hpl.setDate(hpl.getDate() + 7); hpl.setMonth(hpl.getMonth() + 9);
    $('#f_hpl').value = fmtDate(ymd(hpl));
    const days = Math.floor((new Date(today() + 'T00:00:00') - d) / 864e5);
    $('#f_usia').value = days >= 0 ? `${Math.floor(days / 7)} minggu ${days % 7} hari` : 'HPHT belum sesuai';
  });
  const lahir = $('#f_lahir');
  if (lahir) lahir.addEventListener('change', () => {
    if (!lahir.value) { $('#f_umurauto').value = ''; return; }
    const b = new Date(lahir.value + 'T00:00:00'), n = new Date();
    let m = (n.getFullYear() - b.getFullYear()) * 12 + n.getMonth() - b.getMonth();
    if (n.getDate() < b.getDate()) m -= 1;
    $('#f_umurauto').value = m < 0 ? 'Tanggal lahir belum sesuai' : `${Math.floor(m / 12)} tahun ${m % 12} bulan`;
  });
  if (prefill && !rec) {
    Object.entries(prefill).forEach(([k, val]) => { const el = $(`#f_${k}`); if (el && !el.value) el.value = val; });
  }
  if (rec) {
    fields.forEach((f) => { const el = $(`#f_${f.key}`); if (el && rec.data[f.key] != null) el.value = rec.data[f.key]; });
    feesFor(activeCat).forEach(([k]) => { const el = $(`#fee_${k}`); if (el && rec.fee && rec.fee[k]) el.value = rec.fee[k]; });
    sumFee();
    $('#cancelEdit').onclick = () => { editId = null; setTab('hist'); };
  }
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = {};
    fields.forEach((f) => { data[f.key] = $(`#f_${f.key}`).value.trim(); });
    if (!data.nama) { toast('Nama pasien perlu diisi dulu.'); $('#f_nama').focus(); return; }
    const fee = {};
    feesFor(activeCat).forEach(([k]) => { fee[k] = Number($(`#fee_${k}`).value) || 0; });
    const now = new Date();
    const list = load();
    if (rec) {
      const i = list.findIndex((v) => v.id === rec.id);
      if (i < 0) { toast('Data yang diedit tidak ditemukan.'); return; }
      list[i] = { ...list[i], data, fee };
      if (save(list)) { editId = null; toast('Perubahan tersimpan.'); setTab('hist'); }
      return;
    }
    list.push({ id: String(now.getTime()) + Math.floor(Math.random() * 1000), cat: activeCat, date: today(), time: `${pad(now.getHours())}:${pad(now.getMinutes())}`, data, fee });
    if (save(list)) { prefill = null; toast('Data tersimpan. Terima kasih, Bu Bidan.'); setTab('home'); }
  });
}

function renderHist() {
  view.innerHTML = `<label for="q">Cari nama pasien</label><input id="q" type="search" placeholder="Ketik nama"><div id="res"></div>`;
  const draw = () => {
    const q = $('#q').value.trim().toLowerCase();
    const list = load().filter((v) => !q || v.data.nama.toLowerCase().includes(q)).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
    const groups = new Map();
    list.forEach((v) => {
      const key = v.data.nama.trim().toLowerCase();
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(v);
    });
    const cards = [...groups.entries()].slice(0, 50).map(([key, vs]) => `<div class="card">
      <div class="row"><div><b>${esc(vs[0].data.nama.trim())}</b><br><small>${vs.length} kunjungan · terakhir ${fmtDate(vs[0].date)}</small></div>
      <button class="btn sm" data-addfor="${esc(key)}">Tambah kunjungan</button></div>
      ${vs.map((v) => visitCard(v, true)).join('')}</div>`);
    $('#res').innerHTML = cards.length ? cards.join('') : `<div class="card empty">${q ? 'Pasien dengan nama itu belum ditemukan.' : 'Riwayat pasien akan muncul di sini.'}</div>`;
  };
  $('#q').addEventListener('input', draw);
  draw();
}

function renderMoney() {
  const list = load();
  const t = today();
  const sum = (p) => list.filter((v) => v.date.startsWith(p)).reduce((s, v) => s + total(v), 0);
  const cnt = (p) => list.filter((v) => v.date.startsWith(p)).length;
  view.innerHTML = `
    <div class="grid2">
      <div class="card stat"><b>${rupiah(sum(t))}</b><span>Hari ini (${cnt(t)} pasien)</span></div>
      <div class="card stat"><b>${rupiah(sum(t.slice(0, 7)))}</b><span>Bulan ini (${cnt(t.slice(0, 7))} pasien)</span></div>
      <div class="card stat"><b>${rupiah(sum(t.slice(0, 4)))}</b><span>Tahun ini (${cnt(t.slice(0, 4))} pasien)</span></div>
    </div>
    <h2>Pembagian pendapatan</h2>
    <select id="sp"><option value="day">Hari ini</option><option value="month">Bulan ini</option><option value="year">Tahun ini</option><option value="pick">Pilih bulan lain</option></select>
    <input id="sm" type="month" value="${t.slice(0, 7)}" hidden aria-label="Pilih bulan pembagian pendapatan">
    <div class="card" id="spOut"></div>
    <h2>Per hari</h2>
    <input id="mp" type="month" value="${t.slice(0, 7)}">
    <div class="card" id="daily"></div>
    <h2>Per bulan</h2>
    <input id="yp" type="number" inputmode="numeric" min="2000" max="2100" value="${t.slice(0, 4)}">
    <div class="card" id="monthly"></div>
    <h2>Belanja obat ke apotek</h2>
    <div class="card stack">
      <input id="bd" type="date" value="${t}" aria-label="Tanggal belanja obat">
      <input id="bn" type="text" placeholder="Keterangan (boleh kosong, contoh: Apotek Sehat)" aria-label="Keterangan belanja obat">
      <input id="ba" type="number" inputmode="numeric" min="1" placeholder="Jumlah uang (Rp)" aria-label="Jumlah uang belanja obat">
      <button class="btn" id="bAdd">Simpan belanja obat</button>
    </div>
    <h2>Grafik belanja obat</h2>
    <div class="card" id="obatChart"></div>
    <h2>Daftar belanja obat</h2>
    <input id="bm" type="month" value="${t.slice(0, 7)}" aria-label="Pilih bulan daftar belanja obat">
    <div class="card" id="belanjaList"></div>
    <h2>Untung dan rugi</h2>
    <div class="card" id="profitBox"></div>
    <h2>Hutang</h2>
    <div class="card" id="hutangSum"></div>
    <div id="hutangList"></div>`;
  const table = (rows) => rows.length ? `<table><tr><th>Waktu</th><th>Pasien</th><th>Pendapatan</th></tr>${rows.join('')}</table>` : '<div class="empty">Belum ada pendapatan tercatat.</div>';
  const drawDaily = () => {
    const p = $('#mp').value; const days = {};
    list.filter((v) => v.date.startsWith(p)).forEach((v) => { (days[v.date] = days[v.date] || []).push(v); });
    const rows = Object.keys(days).sort().map((d) => `<tr><td>${fmtDate(d)}</td><td>${days[d].length}</td><td>${rupiah(days[d].reduce((s, v) => s + total(v), 0))}</td></tr>`);
    $('#daily').innerHTML = table(rows) + `<p class="muted">Total bulan: <b>${rupiah(sum(p))}</b></p>`;
  };
  const drawMonthly = () => {
    const y = $('#yp').value; const blocks = [];
    for (let m = 1; m <= 12; m++) {
      const p = `${y}-${pad(m)}`;
      if (!cnt(p)) continue;
      const days = {};
      list.filter((v) => v.date.startsWith(p)).forEach((v) => { (days[v.date] = days[v.date] || []).push(v); });
      const dayRows = Object.keys(days).sort().map((d) => `<tr><td>${fmtDate(d)}</td><td>${days[d].length}</td><td>${rupiah(days[d].reduce((a, v) => a + total(v), 0))}</td></tr>`);
      blocks.push(`<details class="mrow"><summary><span>${pad(m)}-${y}</span><span>${cnt(p)}</span><span>${rupiah(sum(p))}</span></summary><table><tr><th>Tanggal</th><th>Pasien</th><th>Pendapatan</th></tr>${dayRows.join('')}</table></details>`);
    }
    const head = '<div class="mhead"><span>Waktu</span><span>Pasien</span><span>Pendapatan</span></div>';
    $('#monthly').innerHTML = (blocks.length ? head + blocks.join('') + '<p class="muted">Ketuk bulan untuk melihat rincian per tanggal.</p>' : '<div class="empty">Belum ada pendapatan tercatat.</div>') + `<p class="muted">Total tahun: <b>${rupiah(sum(String(y)))}</b></p>`;
  };
  const short = (n) => (n >= 1e6 ? `${+(n / 1e6).toFixed(1)}jt` : n >= 1e3 ? `${Math.round(n / 1e3)}rb` : String(n));
  const drawChart = () => {
    const y = String($('#yp').value);
    const buys = loadBelanja().filter((b) => b.date.startsWith(y));
    const perMonth = Array.from({ length: 12 }, (_, i) => buys.filter((b) => b.date.startsWith(`${y}-${pad(i + 1)}`)).reduce((s, b) => s + b.amount, 0));
    const max = Math.max(...perMonth);
    if (!max) { $('#obatChart').innerHTML = `<div class="empty">Belum ada belanja obat tercatat di ${esc(y)}.</div>`; return; }
    const bars = perMonth.map((n, i) => `<div class="bar" role="img" aria-label="${MONTHS[i]}: ${rupiah(n)}"><small>${n ? short(n) : ''}</small><i style="height:${Math.round((n / max) * 100)}%"></i><span>${MONTHS[i].slice(0, 3)}</span></div>`);
    $('#obatChart').innerHTML = `<div class="chart">${bars.join('')}</div><p class="muted">Belanja obat tahun ${esc(y)}: <b>${rupiah(perMonth.reduce((a, c) => a + c, 0))}</b> (${buys.length} kali belanja)</p>`;
  };
  const drawBelanja = () => {
    const p = $('#bm').value;
    const rows = loadBelanja().filter((b) => b.date.startsWith(p)).sort((a, c) => c.date.localeCompare(a.date));
    const items = rows.map((b) => `<div class="row"><div class="grow"><b>${rupiah(b.amount)}</b><br><small>${fmtDate(b.date)}${b.note ? ' · ' + esc(b.note) : ''}</small></div><button class="btn sm alt" data-delbuy="${esc(b.id)}">Hapus</button></div>`);
    $('#belanjaList').innerHTML = (items.length ? items.join('') : '<div class="empty">Belum ada belanja obat di bulan ini.</div>')
      + `<p class="muted">Total bulan ini: <b>${rupiah(rows.reduce((a, b) => a + b.amount, 0))}</b></p>`;
  };
  const signed = (n) => (n < 0 ? `Rugi ${rupiah(-n)}` : `Untung ${rupiah(n)}`);
  const drawProfit = () => {
    const y = String($('#yp').value);
    const buys = loadBelanja();
    const rows = []; let inc = 0; let out = 0;
    for (let m = 1; m <= 12; m++) {
      const p = `${y}-${pad(m)}`;
      const i = sum(p); const o = buys.filter((b) => b.date.startsWith(p)).reduce((s, b) => s + b.amount, 0);
      if (!i && !o) continue;
      inc += i; out += o;
      rows.push(`<tr><td>${pad(m)}-${y}</td><td>${rupiah(i)}</td><td>${rupiah(o)}</td><td class="${i - o < 0 ? 'neg' : 'pos'}">${i - o < 0 ? '-' : ''}${rupiah(Math.abs(i - o))}</td></tr>`);
    }
    $('#profitBox').innerHTML = (rows.length ? `<table><tr><th>Bulan</th><th>Pemasukan</th><th>Belanja obat</th><th>Hasil</th></tr>${rows.join('')}</table>` : '<div class="empty">Belum ada data di tahun ini.</div>')
      + `<p class="muted">Tahun ${esc(y)}: pemasukan <b>${rupiah(inc)}</b>, belanja obat <b>${rupiah(out)}</b></p><p><b class="${inc - out < 0 ? 'neg' : 'pos'}">${signed(inc - out)}</b></p>`;
  };
  const drawHutang = () => {
    const all = loadHutang();
    const open = (k) => all.filter((d) => d.kind === k).reduce((s, d) => s + restOf(d), 0);
    $('#hutangSum').innerHTML = `<table><tr><td>Orang lain berhutang ke saya</td><td>${rupiah(open('piutang'))}</td></tr><tr><td>Saya berhutang ke orang lain</td><td>${rupiah(open('hutang'))}</td></tr></table><p class="muted">Hanya yang belum lunas. Catat hutang baru lewat menu Tambah, pilihan Hutang.</p>`;
    const sorted = all.slice().sort((a, b) => (restOf(b) > 0) - (restOf(a) > 0) || b.date.localeCompare(a.date));
    $('#hutangList').innerHTML = sorted.length ? sorted.map((d) => {
      const rest = restOf(d); const late = rest > 0 && d.due && d.due < t;
      return `<div class="card"><div class="row"><b>${esc(d.name)}</b><span class="tag">${rest ? (late ? 'Lewat jatuh tempo' : 'Belum lunas') : 'Lunas'}</span></div>
        <small>${esc(KIND[d.kind] || '')} · ${fmtDate(d.date)}${d.due ? ' · jatuh tempo ' + fmtDate(d.due) : ''}${d.note ? '<br>' + esc(d.note) : ''}</small>
        <p>Total ${rupiah(d.amount)} · dibayar ${rupiah(paidOf(d))} · sisa <b>${rupiah(rest)}</b></p>
        ${rest ? `<div class="stack"><input type="number" inputmode="numeric" min="1" placeholder="Jumlah dibayar (Rp)" data-hin="${esc(d.id)}" aria-label="Jumlah pembayaran">
          <div class="row"><button class="btn" data-hpay="${esc(d.id)}">Catat pembayaran</button><button class="btn alt" data-hfull="${esc(d.id)}">Lunasi</button></div></div>` : ''}
        <button class="btn alt sm" data-hdel="${esc(d.id)}">Hapus</button></div>`;
    }).join('') : '<div class="card"><div class="empty">Belum ada hutang tercatat.</div></div>';
  };
  $('#hutangList').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const list = loadHutang();
    const id = b.dataset.hpay || b.dataset.hfull || b.dataset.hdel;
    const d = list.find((x) => x.id === id); if (!d) return;
    if (b.dataset.hdel) {
      if (!confirm('Hapus catatan hutang ini? Data tidak bisa dikembalikan.')) return;
      saveHutang(list.filter((x) => x.id !== id)); toast('Catatan hutang dihapus.'); drawHutang(); return;
    }
    let amount = restOf(d);
    if (b.dataset.hpay) {
      amount = Math.round(Number(view.querySelector(`[data-hin="${id}"]`).value));
      if (!(amount > 0)) { toast('Isi jumlah pembayaran dulu.'); return; }
      if (amount > restOf(d)) { toast('Jumlah melebihi sisa hutang.'); return; }
    }
    d.pays = (d.pays || []).concat({ date: t, amount });
    if (saveHutang(list)) { toast(restOf(d) ? 'Pembayaran dicatat.' : 'Hutang lunas.'); drawHutang(); }
  });
  $('#bAdd').onclick = () => {
    const amount = Math.round(Number($('#ba').value));
    const date = $('#bd').value;
    if (!date) { toast('Tanggal belanja perlu diisi.'); return; }
    if (!(amount > 0)) { toast('Jumlah uang belanja harus lebih dari 0.'); $('#ba').focus(); return; }
    const list = loadBelanja();
    list.push({ id: String(Date.now()) + Math.floor(Math.random() * 1000), date, note: $('#bn').value.trim(), amount });
    if (!saveBelanja(list)) return;
    $('#ba').value = ''; $('#bn').value = '';
    $('#bm').value = date.slice(0, 7);
    toast('Belanja obat tersimpan.');
    drawChart(); drawBelanja(); drawProfit();
  };
  $('#belanjaList').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-delbuy]');
    if (!btn || !confirm('Hapus catatan belanja obat ini?')) return;
    saveBelanja(loadBelanja().filter((b) => b.id !== btn.dataset.delbuy));
    toast('Catatan belanja dihapus.');
    drawChart(); drawBelanja(); drawProfit();
  });
  $('#bm').addEventListener('change', drawBelanja);
  const drawSplit = () => {
    const v = $('#sp').value;
    $('#sm').hidden = v !== 'pick';
    const n = sum(v === 'day' ? t : v === 'month' ? t.slice(0, 7) : v === 'pick' ? ($('#sm').value || t.slice(0, 7)) : t.slice(0, 4));
    let left = n;
    const rows = SPLIT.map(([label, pct], i) => {
      const amount = i === SPLIT.length - 1 ? left : Math.round((n * pct) / 100);
      left -= amount;
      return `<tr><td>${label} (${pct}%)</td><td>${rupiah(amount)}</td></tr>`;
    });
    $('#spOut').innerHTML = `<table>${rows.join('')}</table><p class="muted">Dari total pendapatan <b>${rupiah(n)}</b></p>`;
  };
  $('#sp').addEventListener('change', drawSplit); $('#sm').addEventListener('change', drawSplit);
  $('#mp').addEventListener('change', drawDaily); $('#yp').addEventListener('input', () => { drawMonthly(); drawChart(); drawProfit(); });
  drawDaily(); drawMonthly(); drawChart(); drawBelanja(); drawProfit(); drawHutang(); drawSplit();
}

const hash = (s) => { let h = 5381; for (const c of s) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; return String(h); };

function renderMore() {
  const hasPin = !!localStorage.getItem(PIN_KEY);
  view.innerHTML = `
    <div class="card"><b>Pengaman PIN</b><p class="muted">${hasPin ? 'PIN aktif. Aplikasi meminta PIN setiap dibuka.' : 'Belum ada PIN. Disarankan dipasang karena ini data pasien.'}</p>
      <input id="newPin" type="password" inputmode="numeric" maxlength="8" placeholder="PIN baru (4 sampai 8 angka)">
      <button class="btn" id="setPin">${hasPin ? 'Ganti PIN' : 'Pasang PIN'}</button>
      ${hasPin ? '<button class="btn alt" id="rmPin">Matikan PIN</button>' : ''}</div>
    <div class="card"><b>Cadangkan data</b><p class="muted">Salin teks cadangan lalu simpan di tempat aman, misalnya kirim ke WhatsApp sendiri.</p>
      <button class="btn" id="exp">Salin data cadangan</button></div>
    <div class="card"><b>Pulihkan data</b><p class="muted">Tempel teks cadangan di bawah. Data yang sudah ada tidak dihapus, hanya ditambah.</p>
      <textarea id="imp" placeholder="Tempel teks cadangan di sini"></textarea>
      <button class="btn alt" id="impBtn">Pulihkan</button></div>`;
  $('#setPin').onclick = () => {
    const p = $('#newPin').value.trim();
    if (!/^\d{4,8}$/.test(p)) { toast('PIN harus 4 sampai 8 angka.'); return; }
    localStorage.setItem(PIN_KEY, hash(p)); toast('PIN tersimpan.'); renderMore();
  };
  if (hasPin) $('#rmPin').onclick = () => { localStorage.removeItem(PIN_KEY); toast('PIN dimatikan.'); renderMore(); };
  $('#exp').onclick = async () => {
    const txt = JSON.stringify({ visits: load(), belanja: loadBelanja(), hutang: loadHutang() });
    try { await navigator.clipboard.writeText(txt); toast(`Cadangan tersalin (${load().length} kunjungan, ${loadBelanja().length} belanja obat, ${loadHutang().length} hutang).`); }
    catch (e) { $('#imp').value = txt; $('#imp').select(); toast('Salin manual teks di kolom pulihkan.'); }
  };
  $('#impBtn').onclick = () => {
    try {
      const raw = JSON.parse($('#imp').value.trim());
      const incoming = Array.isArray(raw) ? raw : raw.visits;
      const buys = Array.isArray(raw) ? [] : (raw.belanja || []);
      if (!Array.isArray(incoming) || incoming.some((v) => !v || !v.id || !CATS[v.cat] || !v.data)) throw new Error('format');
      if (!Array.isArray(buys) || buys.some((b) => !b || !b.id || !b.date || !(Number(b.amount) > 0))) throw new Error('format');
      const debts = Array.isArray(raw) ? [] : (raw.hutang || []);
      if (!Array.isArray(debts) || debts.some((d) => !d || !d.id || !KIND[d.kind] || !(Number(d.amount) > 0) || !d.date)) throw new Error('format');
      const list = load(); const ids = new Set(list.map((v) => v.id));
      const fresh = incoming.filter((v) => !ids.has(v.id));
      const oldBuys = loadBelanja(); const buyIds = new Set(oldBuys.map((b) => b.id));
      const freshBuys = buys.filter((b) => !buyIds.has(b.id)).map((b) => ({ id: String(b.id), date: String(b.date), note: String(b.note || ''), amount: Math.round(Number(b.amount)) }));
      const oldDebts = loadHutang(); const debtIds = new Set(oldDebts.map((d) => d.id));
      const freshDebts = debts.filter((d) => !debtIds.has(d.id)).map((d) => ({ id: String(d.id), kind: d.kind, name: String(d.name || ''), note: String(d.note || ''), amount: Math.round(Number(d.amount)), date: String(d.date), due: String(d.due || ''), pays: (Array.isArray(d.pays) ? d.pays : []).filter((p) => p && Number(p.amount) > 0).map((p) => ({ date: String(p.date || ''), amount: Math.round(Number(p.amount)) })) }));
      if (save(list.concat(fresh)) && saveBelanja(oldBuys.concat(freshBuys)) && saveHutang(oldDebts.concat(freshDebts))) { toast(`${fresh.length} kunjungan, ${freshBuys.length} belanja obat, ${freshDebts.length} hutang dipulihkan.`); $('#imp').value = ''; }
    } catch (e) { toast('Teks cadangan belum sesuai, periksa lagi.'); }
  };
}

function setTab(name) {
  if (name === 'add' && tab !== 'add' && activeCat === 'hutang') activeCat = 'hamil';
  tab = name;
  document.querySelectorAll('#nav button').forEach((b) => b.classList.toggle('on', b.dataset.tab === name));
  ({ home: renderHome, add: renderAdd, hist: renderHist, money: renderMoney, more: renderMore })[name]();
  window.scrollTo(0, 0);
}

document.addEventListener('click', (e) => {
  const nav = e.target.closest('[data-tab]');
  if (nav) { editId = null; prefill = null; return setTab(nav.dataset.tab); }
  const af = e.target.closest('[data-addfor]');
  if (af) {
    const last = load().filter((x) => x.data.nama.trim().toLowerCase() === af.dataset.addfor)
      .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time))[0];
    if (last) {
      editId = null; activeCat = last.cat;
      prefill = {};
      ['nama', 'umur', 'umurbulan', 'alamat', 'hp', 'ortu'].forEach((k) => { if (last.data[k]) prefill[k] = last.data[k]; });
      setTab('add');
    }
    return;
  }
  const ed = e.target.closest('[data-edit]');
  if (ed) {
    const v = load().find((x) => x.id === ed.dataset.edit);
    if (v) { editId = v.id; activeCat = v.cat; setTab('add'); }
    return;
  }
  const cat = e.target.closest('[data-cat]');
  if (cat) { activeCat = cat.dataset.cat; return renderAdd(); }
  const del = e.target.closest('[data-del]');
  if (del && confirm('Hapus kunjungan ini? Data tidak bisa dikembalikan.')) {
    save(load().filter((v) => v.id !== del.dataset.del)); toast('Kunjungan dihapus.'); setTab(tab);
  }
});

function start() {
  const stored = localStorage.getItem(PIN_KEY);
  if (!stored) return setTab('home');
  const lock = $('#lock');
  lock.hidden = false;
  const tryOpen = () => {
    if (hash($('#lockPin').value) === stored) { lock.hidden = true; setTab('home'); }
    else { $('#lockErr').hidden = false; }
  };
  $('#lockBtn').onclick = tryOpen;
  $('#lockPin').addEventListener('keydown', (e) => { if (e.key === 'Enter') tryOpen(); });
}
start();
