// Script portofolio Alif Nafiantoro
document.addEventListener('DOMContentLoaded', () => {

  // loading screen
  const loader = document.getElementById('page-loader');
  if (loader) {
    window.addEventListener('load', () => setTimeout(() => loader.classList.add('hidden'), 350));
    setTimeout(() => loader.classList.add('hidden'), 1800); // jaga-jaga kalau load sudah lewat
  }

  // ikon lucide
  if (window.lucide) lucide.createIcons();

  // navbar berubah warna saat halaman digulir
  const navbar = document.querySelector('.navbar');
  window.addEventListener('scroll', () => {
    if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 24);
  });

  // menu mobile
  const menu = document.querySelector('.mobile-menu');
  const bukaMenu = document.querySelector('.nav-toggle');
  const tutupMenu = document.querySelector('.mobile-menu-close');
  if (menu && bukaMenu) {
    bukaMenu.addEventListener('click', () => menu.classList.add('open'));
    if (tutupMenu) tutupMenu.addEventListener('click', () => menu.classList.remove('open'));
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu.classList.remove('open')));
  }

  // menu aktif mengikuti bagian yang sedang dilihat
  const navLinks = document.querySelectorAll('.nav-links a');
  const spy = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main section[id]').forEach(s => spy.observe(s));

  // animasi muncul saat digulir
  const muncul = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        muncul.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
  document.querySelectorAll('.reveal').forEach(el => muncul.observe(el));

  // filter proyek
  const tombolFilter = document.querySelectorAll('.filter-btn');
  const kartuProyek = document.querySelectorAll('.project-card');
  tombolFilter.forEach(tombol => {
    tombol.addEventListener('click', () => {
      tombolFilter.forEach(t => t.classList.remove('active'));
      tombol.classList.add('active');
      const filter = tombol.dataset.filter;
      kartuProyek.forEach(kartu => {
        const kategori = (kartu.dataset.category || '').split(' ');
        kartu.style.display = (filter === 'all' || kategori.includes(filter)) ? '' : 'none';
      });
    });
  });

  // efek miring saat kartu disorot
  document.querySelectorAll('[data-tilt]').forEach(el => {
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(800px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-4px)`;
    });
    el.addEventListener('mouseleave', () => { el.style.transform = ''; });
  });

  // formulir kontak: membuka aplikasi email
  const form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const isi = id => document.getElementById(id).value.trim();
      const pesan = 'Halo Alif,\n\n' + isi('message') + '\n\nSalam,\n' + isi('name') + ' (' + isi('email') + ')';
      window.location.href = 'mailto:alifnafiantoro926@gmail.com?subject=' + encodeURIComponent(isi('subject')) + '&body=' + encodeURIComponent(pesan);
    });
  }

  // gambar sertifikat: tampil kalau filenya ada
  document.querySelectorAll('.cert-thumb img').forEach(img => {
    img.addEventListener('load', () => {
      img.classList.add('loaded');
      img.closest('.cert-thumb').classList.add('has-image');
    });
  });

  // pratinjau sertifikat
  const lightbox = document.getElementById('cert-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const tutupLightbox = () => {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  };
  document.querySelectorAll('.cert-thumb-btn, .cert-preview-trigger').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      lightboxImg.src = el.dataset.certImg;
      lightboxCaption.textContent = el.dataset.certTitle || '';
      lightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
  });
  if (lightbox) {
    document.getElementById('lightbox-close').addEventListener('click', tutupLightbox);
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) tutupLightbox(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') tutupLightbox(); });
  }

  // tahun di footer
  const tahun = document.getElementById('year');
  if (tahun) tahun.textContent = new Date().getFullYear();

  // coba beberapa jenis file (png, jpg, jpeg, webp) untuk satu gambar.
  // kalau semuanya tidak ada, jalankan fungsi gagal
  const jenis = ['png', 'jpg', 'jpeg', 'webp'];
  function cobaJenis(img, gagal) {
    const dasar = img.getAttribute('src').replace(/\.\w+$/, '');
    let urutan = 0;
    const berikutnya = () => {
      urutan++;
      if (urutan < jenis.length) img.src = dasar + '.' + jenis[urutan];
      else gagal();
    };
    img.addEventListener('error', berikutnya);
    if (img.complete && img.naturalWidth === 0) berikutnya();
  }

  // gambar sampul: kalau tidak ada, ikon bawaan tetap tampil
  document.querySelectorAll('img.cover').forEach(img => cobaJenis(img, () => img.remove()));

  // halaman proyek: tangkapan layar yang tidak ada dibuang, galeri kosong ikut dibuang
  document.querySelectorAll('.pd-shots img').forEach(img => {
    img.addEventListener('load', () => { img.closest('a').href = img.src; });
    cobaJenis(img, () => {
      img.closest('figure').remove();
      const galeri = document.querySelector('.pd-shots-sec');
      if (galeri && !galeri.querySelector('figure')) galeri.remove();
    });
  });
});