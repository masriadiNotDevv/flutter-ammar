// Demo saja: login di sisi browser tidak aman untuk aplikasi sungguhan.
const USERS = { admin: { pass: 'admin123', role: 'admin' }, user: { pass: 'user123', role: 'user' } };
const COLORS = ['#334155', '#1e3a5f', '#3f5f57', '#554a66', '#6b4f43'];
const FEE = 2000; // biaya sewa per hari

const seed = {
  books: [
    ['Laskar Pelangi', 'Andrea Hirata', 'Novel', 4, 'Kisah anak-anak Belitung yang berjuang untuk tetap bersekolah.'],
    ['Bumi Manusia', 'Pramoedya Ananta Toer', 'Sejarah', 2, 'Perjalanan Minke di masa kolonial Hindia Belanda.'],
    ['Negeri 5 Menara', 'A. Fuadi', 'Novel', 3, 'Persahabatan dan mimpi para santri di sebuah pondok.'],
    ['Filosofi Teras', 'Henry Manampiring', 'Pengembangan Diri', 5, 'Pengantar filsafat Stoa untuk kehidupan sehari-hari.'],
    ['Atomic Habits', 'James Clear', 'Pengembangan Diri', 3, 'Cara membangun kebiasaan baik lewat perubahan kecil.'],
    ['Clean Code', 'Robert C. Martin', 'Teknologi', 1, 'Panduan menulis kode yang rapi dan mudah dirawat.']
  ].map((b, i) => ({ id: i + 1, title: b[0], author: b[1], cat: b[2], stock: b[3], desc: b[4] })),
  trx: []
};

let db = seed, me = null, cat = 'Semua', query = '', timer;
try { db = JSON.parse(localStorage.getItem('pp-db')) || seed; me = JSON.parse(localStorage.getItem('pp-me')); } catch (e) {}
const save = () => { try { localStorage.setItem('pp-db', JSON.stringify(db)); localStorage.setItem('pp-me', JSON.stringify(me)); } catch (e) {} };

const $ = s => document.querySelector(s);
const view = $('#view');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const rp = n => 'Rp' + n.toLocaleString('id-ID');
const date = t => new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
const book = id => db.books.find(b => b.id == id);
const color = b => COLORS[b.id % COLORS.length];
const mine = () => db.trx.filter(t => me.role === 'admin' || t.user === me.name);
const stamp = s => `<span class="stamp ${s.split(' ')[0]}">${s}</span>`;
const toast = m => { $('#toast').textContent = m; $('#toast').classList.add('show'); setTimeout(() => $('#toast').classList.remove('show'), 2200); };
// Sampul dari Open Library. Ganti dengan URL/file sendiri bila perlu, mis. 1: 'img/laskar.jpg'
const COVERS = Object.fromEntries(Object.entries({ 1: '9789793062792', 2: '9789799731234', 3: '9789792248616', 4: '9786024125189', 5: '9780735211292', 6: '9780132350884' })
  .map(([id, isbn]) => [id, `https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg?default=false`]));
const cover = b => {
  const src = b.img || COVERS[b.id];
  return `<div class="cover" style="--c:${color(b)}"><span>${esc(b.title)}</span><i class="fa-solid fa-bookmark"></i>${src ? `<img src="${esc(src)}" alt="Sampul ${esc(b.title)}" onerror="this.remove()">` : ''}</div>`;
};
const thumb = t => `<div class="thumb">${cover(book(t.bookId) || { id: t.bookId, title: t.title })}</div>`;

/* ---------- Halaman ---------- */
function home() {
  const slides = [
    ['Pinjam buku dari ponsel', 'Sewa mulai ' + rp(FEE) + ' per hari', 'fa-book-open', '#1e3a5f', 'katalog', 'photo-1481627834876-b7833e8f5570'],
    ['Bayar pakai QRIS', 'Contoh alur pembayaran digital', 'fa-qrcode', '#3f5f57', 'transaksi', 'photo-1556742049-0cfed4f6a45d'],
    ['Koleksi teknologi', 'Belajar menulis kode yang rapi', 'fa-laptop-code', '#334155', 'detail/6', 'photo-1461749280684-dccba630e2f6']
  ];
  view.innerHTML = `<div class="carousel" id="car">${slides.map(s => `
    <article class="slide" style="--c:${s[3]};background-image:linear-gradient(90deg,#000c,#0005),url(https://images.unsplash.com/${s[5]}?w=1000&q=70)"><div><h2>${s[0]}</h2><p>${s[1]}</p><br><a class="btn" style="background:#fff;border-color:#fff;color:#111827" href="#${s[4]}">Lihat</a></div><i class="fa-solid ${s[2]}"></i></article>`).join('')}</div>
    <div class="dots">${slides.map((_, i) => `<button aria-label="Slide ${i + 1}" data-slide="${i}"></button>`).join('')}</div>
    <h2>Buku pilihan</h2><div class="grid">${db.books.slice(0, 4).map(card).join('')}</div>`;

  const car = $('#car'), items = car.children, dots = document.querySelectorAll('.dots button');
  let now = 0, pause = 0;
  const go = i => car.scrollTo({ left: items[i].offsetLeft - items[0].offsetLeft - (i ? (car.clientWidth - items[i].clientWidth) / 2 : 0), behavior: 'smooth' });
  const mark = i => dots.forEach((d, j) => d.classList.toggle('on', i === j));
  car.onscroll = () => { now = Math.round(car.scrollLeft / (car.scrollWidth - car.clientWidth) * (items.length - 1)) || 0; mark(now); };
  car.onpointerdown = car.ontouchstart = () => pause = Date.now() + 8000;
  dots.forEach((d, i) => d.onclick = () => { pause = Date.now() + 8000; go(i); });
  mark(0);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
    timer = setInterval(() => { if (Date.now() > pause) go((now + 1) % items.length); }, 4000);
}

const card = b => `<a class="card book" href="#detail/${b.id}">${cover(b)}<strong>${esc(b.title)}</strong><small>${esc(b.author)}</small><small><i class="fa-solid fa-layer-group"></i> Stok ${b.stock}</small></a>`;

function katalog() {
  view.innerHTML = `<h2>Katalog buku</h2><input id="search" type="search" placeholder="Cari judul atau penulis" value="${esc(query)}">
    <div class="chips">${['Semua', ...new Set(db.books.map(b => b.cat))].map(c => `<button data-cat="${esc(c)}" class="${c === cat ? 'on' : ''}">${esc(c)}</button>`).join('')}</div><div class="grid" id="grid"></div>`;
  const draw = () => {
    const list = db.books.filter(b => (cat === 'Semua' || b.cat === cat) && (b.title + b.author).toLowerCase().includes(query.toLowerCase()));
    $('#grid').innerHTML = list.map(card).join('') || '<p>Buku tidak ditemukan. Coba kata kunci lain.</p>';
  };
  $('#search').oninput = e => { query = e.target.value; draw(); };
  draw();
}

function detail(id) {
  const b = book(id);
  if (!b) return location.hash = 'katalog';
  view.innerHTML = `<h2>Detail buku</h2><div class="detail">${cover(b)}<div class="box">
    <h1>${esc(b.title)}</h1><p>${esc(b.desc)}</p>
    ${[['Penulis', esc(b.author)], ['Kategori', esc(b.cat)], ['Stok', b.stock], ['Sewa per hari', rp(FEE)]].map(r => `<div class="line"><span>${r[0]}</span><span>${r[1]}</span></div>`).join('')}
    <br><label>Lama pinjam <select id="days"><option value="3">3 hari</option><option value="7">7 hari</option><option value="14">14 hari</option></select></label>
    <p>Total: <strong id="total">${rp(3 * FEE)}</strong></p>
    <button class="btn" id="borrow" ${b.stock < 1 ? 'disabled' : ''}><i class="fa-solid fa-hand-holding-heart"></i> ${b.stock ? 'Pinjam buku' : 'Stok habis'}</button></div></div>`;
  $('#days').onchange = e => $('#total').textContent = rp(e.target.value * FEE);
  $('#borrow').onclick = () => {
    const days = +$('#days').value, t = { id: 'TRX' + Date.now().toString().slice(-7), user: me.name, bookId: b.id, title: b.title, days, total: days * FEE, date: Date.now(), status: 'Belum bayar' };
    b.stock--; db.trx.unshift(t); save(); location.hash = 'bayar/' + t.id;
  };
}

function transaksi() {
  view.innerHTML = `<h2>Transaksi</h2><div class="list">${mine().map(t => `<a class="card item" href="#trx/${t.id}">${thumb(t)}<div><div class="row" style="justify-content:space-between"><strong><i class="fa-solid fa-receipt"></i> ${esc(t.title)}</strong>${stamp(t.status)}</div><small>${t.id}, ${esc(t.user)}, ${rp(t.total)}</small></div></a>`).join('') || '<p>Belum ada transaksi. <a class="btn" href="#katalog">Pilih buku</a></p>'}</div>`;
}

function trx(id) {
  const t = mine().find(x => x.id === id);
  if (!t) return location.hash = 'transaksi';
  const admin = me.role === 'admin';
  view.innerHTML = `<h2>Detail transaksi</h2><div class="box">${thumb(t)}${stamp(t.status)}
    ${[['Kode', t.id], ['Peminjam', esc(t.user)], ['Buku', esc(t.title)], ['Tanggal pesan', date(t.date)], ['Lama pinjam', t.days + ' hari'], ['Jatuh tempo', t.due ? date(t.due) : 'Setelah dikonfirmasi'], ['Total', rp(t.total)]].map(r => `<div class="line"><span>${r[0]}</span><span>${r[1]}</span></div>`).join('')}<br><div class="row">
    ${t.status === 'Belum bayar' ? `<a class="btn" href="#bayar/${t.id}"><i class="fa-solid fa-qrcode"></i> Bayar</a><button class="btn alt" data-act="Dibatalkan" data-id="${t.id}">Batalkan</button>` : ''}
    ${admin && t.status === 'Menunggu konfirmasi' ? `<button class="btn ok" data-act="Dipinjam" data-id="${t.id}">Konfirmasi pembayaran</button>` : ''}
    ${admin && t.status === 'Dipinjam' ? `<button class="btn ok" data-act="Selesai" data-id="${t.id}">Tandai dikembalikan</button>` : ''}</div></div>`;
}

function bayar(id) {
  const t = mine().find(x => x.id === id);
  if (!t || t.status !== 'Belum bayar') return location.hash = 'trx/' + id;
  view.innerHTML = `<h2>Pembayaran</h2><div class="box pay"><h1>QRIS</h1><p>PinjamPustaka, ${t.id}</p>
    <canvas id="qr" width="290" height="290" aria-label="Contoh kode QR"></canvas><h1>${rp(t.total)}</h1>
    <p><span class="stamp">Contoh, bukan QR asli</span></p><p><i class="fa-regular fa-clock"></i> Sisa waktu <strong id="left">05:00</strong></p>
    <button class="btn ok" data-act="Menunggu konfirmasi" data-id="${t.id}"><i class="fa-solid fa-check"></i> Saya sudah bayar</button></div>`;
  // Gambar pola mirip QR (simulasi)
  const g = $('#qr').getContext('2d');
  let n = +id.slice(3);
  g.fillStyle = '#111827';
  for (let y = 0; y < 29; y++) for (let x = 0; x < 29; x++) { n = (n * 9301 + 49297) % 233280; if (n > 116640) g.fillRect(x * 10, y * 10, 10, 10); }
  [[0, 0], [220, 0], [0, 220]].forEach(([x, y]) => { g.clearRect(x - 10, y - 10, 90, 90); g.fillRect(x, y, 70, 70); g.clearRect(x + 10, y + 10, 50, 50); g.fillRect(x + 20, y + 20, 30, 30); });
  let s = 300;
  timer = setInterval(() => {
    s--; $('#left').textContent = `0${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`;
    if (s <= 0) { setStatus(t.id, 'Dibatalkan'); toast('Waktu pembayaran habis'); }
  }, 1000);
}

function admin() {
  if (me.role !== 'admin') return location.hash = 'home';
  const paid = db.trx.filter(t => ['Dipinjam', 'Selesai'].includes(t.status)).reduce((a, t) => a + t.total, 0);
  view.innerHTML = `<h2>Panel admin</h2><div class="stats">${[['Judul', db.books.length], ['Transaksi', db.trx.length], ['Pendapatan', rp(paid)]].map(s => `<div class="card"><b>${s[1]}</b>${s[0]}</div>`).join('')}</div>
    <h2>Tambah buku</h2><form class="box form" id="add"><input name="title" placeholder="Judul" required><input name="author" placeholder="Penulis" required><input name="cat" placeholder="Kategori" required><input name="stock" type="number" min="1" placeholder="Stok" required><input name="desc" placeholder="Deskripsi" required><input name="img" type="url" placeholder="URL gambar sampul (opsional)"><button class="btn"><i class="fa-solid fa-plus"></i> Tambah buku</button></form>
    <h2>Kelola buku</h2>${db.books.map(b => `<div class="line"><span>${esc(b.title)} (stok ${b.stock})</span><button class="btn alt" data-del="${b.id}" aria-label="Hapus"><i class="fa-solid fa-trash"></i></button></div>`).join('')}`;
  $('#add').onsubmit = e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    db.books.push({ ...f, stock: +f.stock, id: Date.now() }); save(); admin(); toast('Buku ditambahkan');
  };
}

/* ---------- Aksi & router ---------- */
function setStatus(id, status) {
  const t = db.trx.find(x => x.id === id), b = book(t.bookId);
  t.status = status;
  if (status === 'Dipinjam') t.due = Date.now() + t.days * 864e5;
  if (b && ['Selesai', 'Dibatalkan'].includes(status)) b.stock++;
  save();
  if (location.hash === '#trx/' + id) render(); else location.hash = 'trx/' + id;
}

function render() {
  clearInterval(timer);
  $('#login').hidden = !!me; $('#app').hidden = !me;
  if (!me) return;
  const [page, id] = (location.hash.slice(1) || 'home').split('/');
  const menu = [['home', 'house', 'Beranda'], ['katalog', 'book', 'Katalog'], ['transaksi', 'receipt', 'Transaksi']];
  if (me.role === 'admin') menu.push(['admin', 'user-shield', 'Admin']);
  const count = mine().filter(t => t.status === (me.role === 'admin' ? 'Menunggu konfirmasi' : 'Belum bayar')).length;
  $('#nav').innerHTML = menu.map(m => `<a href="#${m[0]}" class="${page === m[0] ? 'on' : ''}"><i class="fa-solid fa-${m[1]}"></i> <span>${m[2]}</span>${m[0] === 'transaksi' && count ? `<b>${count}</b>` : ''}</a>`).join('');
  ({ home, katalog, detail, transaksi, trx, bayar, admin }[page] || home)(id);
  scrollTo(0, 0);
}

view.onclick = e => {
  const el = e.target.closest('button');
  if (!el) return;
  if (el.dataset.cat) { cat = el.dataset.cat; katalog(); }
  if (el.dataset.act) setStatus(el.dataset.id, el.dataset.act);
  if (el.dataset.del) {
    if (db.trx.some(t => t.bookId == el.dataset.del && !['Selesai', 'Dibatalkan'].includes(t.status))) return toast('Buku masih dalam transaksi aktif');
    db.books = db.books.filter(b => b.id != el.dataset.del); save(); admin(); toast('Buku dihapus');
  }
};

$('#loginForm').onsubmit = e => {
  e.preventDefault();
  const name = $('#username').value.trim().toLowerCase(), u = USERS[name];
  if (!u || u.pass !== $('#password').value) return toast('Username atau password salah');
  me = { name, role: u.role }; save(); e.target.reset(); location.hash = 'home'; render();
};
document.querySelectorAll('[data-demo]').forEach(b => b.onclick = () => {
  $('#username').value = b.dataset.demo; $('#password').value = USERS[b.dataset.demo].pass; $('#loginForm').requestSubmit();
});
$('#logout').onclick = () => { me = null; save(); location.hash = ''; render(); };
$('#theme').onclick = () => document.body.classList.toggle('dark');
addEventListener('hashchange', render);
render();
