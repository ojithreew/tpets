TPets — paket aset SEO dan ikon

CARA PASANG (React + Vite)
1. Salin semua file di folder ini langsung ke folder public/ proyek React Anda. Jangan taruh di src/.
2. Ganti isi <head> di index.html dengan potongan referensi di bawah (sesuaikan hanya bila URL/domain berbeda).
3. Deploy ulang. Uji gambar sosial dengan URL https://tpets.vercel.app/og-image.png.

Potongan <head> untuk ikon/preview:
<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png" />
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
<link rel="mask-icon" href="/mask-icon.svg" color="#2d1e1a" />
<link rel="manifest" href="/manifest.webmanifest" />
<meta name="theme-color" content="#2d1e1a" />
<meta property="og:image" content="https://tpets.vercel.app/og-image.png" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="TPets — teman bermain virtual pet dengan kucing, anjing, dan kelinci" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:image" content="https://tpets.vercel.app/og-image.png" />

Nama yang disebut di manifest/HTML harus tepat seperti nama file. favicon.png yang lama bisa diganti dengan favicon-32.png jika Anda ingin tetap memakai nama lama, atau ubah link ikon di HTML seperti referensi di atas. Gambar og-image.png menggantikan placeholder yang sudah direferensikan pada metadata Anda.

Isi: favicon.svg, favicon-16.png, favicon-32.png, favicon-192.png, favicon-512.png, favicon-512-maskable.png, apple-touch-icon.png, mask-icon.svg, manifest.webmanifest, og-image.png.
