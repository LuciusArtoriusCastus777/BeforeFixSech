// ===== PHOTOBOOTH SECHSTUPLE =====
// Semua foto diproses di HP masing-masing, tidak dikirim ke mana pun.
(() => {
    const boxes = (...list) => list.map(([x, y, w, h]) => ({ x, y, w, h }));
    // Mau nambah bingkai? Tambah satu baris di sini (file PNG/WebP dengan lubang transparan).
    // Tiap lubang ditulis [kiri, atas, lebar, tinggi] dalam piksel gambar bingkai.
    const FRAMES = [
        { id: 'navy', name: 'Retro Navy', file: 'booth-navy.webp', w: 632, h: 1966, slots: boxes([45, 240, 536, 466], [45, 749, 536, 466], [45, 1257, 536, 467]) },
        { id: 'putih', name: 'Hutan Putih', file: 'booth-putih.webp', w: 632, h: 1970, slots: boxes([48, 244, 536, 466], [48, 753, 536, 466], [48, 1262, 536, 465]) },
        { id: 'playlist3', name: 'Playlist 3 Foto', file: 'booth-playlist3.webp', w: 646, h: 1999, music: true, slots: boxes([66, 304, 515, 361], [66, 726, 515, 361], [66, 1147, 515, 362]) },
        { id: 'playlist2', name: 'Playlist 2 Foto', file: 'booth-playlist2.webp', w: 646, h: 1999, music: true, slots: boxes([65, 304, 515, 576], [65, 929, 515, 580]) },
        { id: 'checker', name: 'Kucing Catur', file: 'booth-checker.webp', w: 662, h: 1999, slots: boxes([62, 281, 538, 450], [124, 848, 411, 428], [84, 1417, 501, 356]) },
        { id: 'rantai', name: 'Kucing Rantai', file: 'booth-rantai.webp', w: 664, h: 1999, slots: boxes([101, 231, 469, 469], [64, 828, 551, 477], [59, 1393, 459, 372]) },
        { id: 'vintage-merah', name: 'Scrapbook Merah', file: 'booth-vintage-merah.webp', w: 646, h: 1999, slots: boxes([104, 417, 467, 337], [105, 856, 466, 337], [102, 1294, 469, 337]) },
        { id: 'vintage-biru', name: 'Scrapbook Biru', file: 'booth-vintage-biru.webp', w: 646, h: 1999, slots: boxes([81, 417, 467, 337], [79, 856, 469, 337], [79, 1294, 469, 337]) },
        { id: 'notebook', name: 'Buku Kamera', file: 'booth-notebook.webp', w: 675, h: 2025, slots: boxes([155, 172, 359, 344], [155, 670, 359, 344], [155, 1170, 359, 344]) },
        { id: 'film', name: 'Rol Film', file: 'booth-film.webp', w: 675, h: 2025, slots: boxes([68, 67, 539, 526], [68, 617, 539, 526], [68, 1167, 539, 526]) },
        { id: 'cake', name: 'Film Kue', file: 'booth-cake.webp', w: 675, h: 2025, slots: boxes([138, 171, 398, 399], [139, 599, 397, 400], [139, 1027, 397, 399], [139, 1454, 397, 399]) },
        { id: 'pixel', name: 'Pixel Memories', file: 'booth-pixel.webp', w: 675, h: 2025, slots: boxes([84, 340, 507, 433], [84, 824, 507, 433], [84, 1308, 507, 433]) },
        { id: 'bestfriend', name: 'Best Friend', file: 'booth-bestfriend.webp', w: 675, h: 2025, slots: boxes([72, 115, 531, 322], [72, 484, 533, 322], [72, 854, 533, 322], [72, 1222, 531, 324]) }
    ];
    const SCALE = 2; // hasil unduhan 2x lebih tajam

    const style = document.createElement('style');
    style.textContent = `
    #booth { position: fixed; inset: 0; width: 100%; height: 100%; max-width: none; max-height: none; border: none; padding: 0; background: #011640; color: white; overflow-y: auto; }
    body:has(#booth[open]) { overflow: hidden; }
    body:has(#booth[open]) .hamburger-menu { display: none; }
    #booth [hidden] { display: none !important; }
    .pb-wrap { max-width: 860px; margin: auto; padding: 14px 16px 30px; }
    .pb-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
    .pb-top h3 { font-size: 1rem; }
    .pb-btn { border: none; border-radius: 12px; padding: 11px 14px; background: rgba(255,255,255,0.12); color: white; font: inherit; font-size: 0.8rem; font-weight: 600; cursor: pointer; }
    .pb-btn.main { background: white; color: #011640; font-weight: 800; }
    .pb-btn.on { background: #3498db; }
    .pb-btn:disabled { opacity: 0.4; cursor: default; }
    .pb-frames { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
    .pb-frames button { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 12px; border: 2px solid rgba(255,255,255,0.15); border-radius: 16px; background: rgba(255,255,255,0.06); color: white; font: inherit; font-size: 0.75rem; font-weight: 600; cursor: pointer; }
    .pb-frames img { height: 230px; max-width: 100%; object-fit: contain; }
    @media (min-width: 700px) { .pb-frames { grid-template-columns: repeat(4, 1fr); } }
    .pb-edit { display: flex; flex-direction: column; gap: 18px; }
    @media (min-width: 800px) { .pb-edit { flex-direction: row-reverse; align-items: flex-start; } .pb-controls, .pb-result { flex: 1; min-width: 0; } }
    .pb-controls { display: flex; flex-direction: column; gap: 12px; }
    .pb-row { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
    .pb-row > * { flex: 1; min-width: 90px; }
    #pbSlot { display: block; margin: auto; max-width: 100%; max-height: 42vh; border-radius: 14px; background: #24375f; touch-action: none; cursor: grab; }
    .pb-hint { font-size: 0.7rem; opacity: 0.65; text-align: center; }
    .pb-zoom { display: flex; align-items: center; gap: 10px; font-size: 0.75rem; }
    .pb-zoom input { flex: 1; min-width: 0; height: 28px; accent-color: #3498db; }
    .pb-field { display: block; font-size: 0.7rem; opacity: 0.9; }
    .pb-field input { display: block; width: 100%; margin-top: 4px; padding: 11px 12px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.2); background: rgba(255,255,255,0.08); color: white; font: inherit; font-size: 16px; }
    #pbPreview { display: block; margin: auto; width: min(250px, 70vw); height: auto; cursor: pointer; }
    .pb-result { display: flex; flex-direction: column; gap: 10px; }
    #pbMessage { font-size: 0.75rem; text-align: center; color: #ffd166; min-height: 1em; }
    #pbCamera { position: fixed; inset: 0; z-index: 5; background: #000; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; padding: 16px; }
    .pb-view { position: relative; width: min(100%, 520px); max-height: 70vh; overflow: hidden; border-radius: 16px; }
    .pb-view video { width: 100%; height: 100%; object-fit: cover; display: block; }
    .pb-view video.mirror { transform: scaleX(-1); }
    #pbCount { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 6rem; font-weight: 800; text-shadow: 0 0 20px #000; }
    #pbCamera .pb-row { width: min(100%, 520px); }
    `;
    document.head.append(style);

    const dialog = document.createElement('dialog');
    dialog.id = 'booth';
    dialog.setAttribute('aria-label', 'Photobooth SECHSTUPLE');
    dialog.innerHTML = `
    <div class="pb-wrap">
        <div class="pb-top">
            <button class="pb-btn" id="pbBack">✕ Tutup</button>
            <h3>📷 Photobooth</h3>
            <span style="width:80px"></span>
        </div>
        <div class="pb-frames" id="pbFrames"></div>
        <div class="pb-edit" id="pbEdit" hidden>
            <div class="pb-result">
                <canvas id="pbPreview"></canvas>
                <p class="pb-hint">Pencet foto di bingkai untuk memilih</p>
            </div>
            <div class="pb-controls">
                <div class="pb-row">
                    <button class="pb-btn main" id="pbShoot">📸 Kamera</button>
                    <button class="pb-btn main" id="pbPick">🖼️ Galeri</button>
                </div>
                <div class="pb-row" id="pbSlotTabs"></div>
                <canvas id="pbSlot"></canvas>
                <p class="pb-hint">Geser fotonya pakai jari, cubit atau pakai slider untuk zoom</p>
                <label class="pb-zoom">Zoom <input type="range" id="pbZoom" min="1" max="4" step="0.01" value="1"></label>
                <div class="pb-row" id="pbFilters">
                    <button class="pb-btn on" data-filter="asli">Asli</button>
                    <button class="pb-btn" data-filter="bw">Hitam Putih</button>
                    <button class="pb-btn" data-filter="vintage">Vintage</button>
                </div>
                <div id="pbMusic">
                    <label class="pb-field">Judul lagu<input id="pbTitle" maxlength="40"></label>
                    <label class="pb-field">Nama penyanyi<input id="pbArtist" maxlength="40"></label>
                    <p class="pb-hint">Tanggal dan jam otomatis mengikuti waktu sekarang</p>
                </div>
                <p id="pbMessage" role="status"></p>
                <button class="pb-btn main" id="pbSave" disabled>⬇️ Simpan Foto</button>
                <button class="pb-btn" id="pbShare" disabled hidden>📤 Bagikan</button>
                <button class="pb-btn" id="pbReset">🗑️ Hapus semua foto</button>
            </div>
        </div>
    </div>
    <div id="pbCamera" hidden>
        <div class="pb-view"><video id="pbVideo" autoplay playsinline muted></video><div id="pbCount"></div></div>
        <div class="pb-row">
            <button class="pb-btn" id="pbCancel">Batal</button>
            <button class="pb-btn main" id="pbSnap">Ambil (3 detik)</button>
            <button class="pb-btn" id="pbFlip">🔄 Balik</button>
        </div>
        <p class="pb-hint" id="pbCamInfo"></p>
    </div>
    <input type="file" id="pbFiles" accept="image/*" multiple hidden>`;
    document.body.append(dialog);

    const $ = id => document.getElementById(id);
    const preview = $('pbPreview'), slotCanvas = $('pbSlot'), zoom = $('pbZoom'), video = $('pbVideo');
    let frame = null, frameImage = null, photos = [], active = 0, filter = 'asli';
    let editedText = false, clock = null, drawing = false;

    const message = text => { $('pbMessage').textContent = text; };
    const loadImage = src => new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
    });

    // ---------- menggambar ----------
    function applyFilter(source, name) {
        if (name === 'asli') return source;
        const c = document.createElement('canvas');
        c.width = source.width; c.height = source.height;
        const x = c.getContext('2d');
        x.drawImage(source, 0, 0);
        const data = x.getImageData(0, 0, c.width, c.height), p = data.data;
        for (let i = 0; i < p.length; i += 4) {
            const g = 0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2];
            if (name === 'bw') p[i] = p[i + 1] = p[i + 2] = g;
            else {
                p[i] = g * 0.55 + p[i] * 0.45 + 22;
                p[i + 1] = g * 0.55 + p[i + 1] * 0.45 + 8;
                p[i + 2] = g * 0.55 + p[i + 2] * 0.45 - 12;
            }
        }
        x.putImageData(data, 0, 0);
        return c;
    }
    function filtered(photo) {
        if (photo.filter !== filter) { photo.shown = applyFilter(photo.source, filter); photo.filter = filter; }
        return photo.shown;
    }
    // posisi foto di dalam kotak selebar w x h, selalu menutup penuh
    function placement(photo, w, h) {
        const s = Math.max(w / photo.source.width, h / photo.source.height) * photo.zoom;
        const dw = photo.source.width * s, dh = photo.source.height * s;
        const maxX = (dw - w) / 2 / w, maxY = (dh - h) / 2 / h;
        photo.x = Math.max(-maxX, Math.min(maxX, photo.x));
        photo.y = Math.max(-maxY, Math.min(maxY, photo.y));
        return [(w - dw) / 2 + photo.x * w, (h - dh) / 2 + photo.y * h, dw, dh];
    }
    function drawPhoto(ctx, index, x, y, w, h) {
        ctx.save();
        ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
        ctx.fillStyle = '#9aa5b1'; ctx.fillRect(x, y, w, h);
        const photo = photos[index];
        if (photo) {
            const [px, py, dw, dh] = placement(photo, w, h);
            ctx.drawImage(filtered(photo), x + px, y + py, dw, dh);
        } else {
            ctx.fillStyle = 'white'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.font = `800 ${h / 4}px sans-serif`;
            ctx.fillText(index + 1, x + w / 2, y + h / 2);
        }
        ctx.restore();
    }
    function fitText(ctx, text, x, y, size, weight, maxWidth) {
        ctx.font = `${weight} ${size}px Poppins, sans-serif`;
        while (size > 18 && ctx.measureText(text).width > maxWidth) ctx.font = `${weight} ${--size}px Poppins, sans-serif`;
        ctx.fillText(text, x, y, maxWidth);
    }
    function drawResult(canvas, scale, marker) {
        if (canvas.width !== frame.w * scale) { canvas.width = frame.w * scale; canvas.height = frame.h * scale; }
        const ctx = canvas.getContext('2d');
        ctx.setTransform(scale, 0, 0, scale, 0, 0);
        ctx.clearRect(0, 0, frame.w, frame.h);
        // dilebihkan 3px supaya tidak ada celah di pinggir lubang
        frame.slots.forEach((s, i) => drawPhoto(ctx, i, s.x - 3, s.y - 3, s.w + 6, s.h + 6));
        ctx.drawImage(frameImage, 0, 0, frame.w, frame.h);
        if (frame.music) {
            const now = new Date();
            ctx.fillStyle = 'white'; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
            fitText(ctx, now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), 323, 106, 42, 400, 560);
            fitText(ctx, String(now.getHours()).padStart(2, '0') + '.' + String(now.getMinutes()).padStart(2, '0'), 323, 207, 128, 700, 560);
            ctx.textAlign = 'left';
            fitText(ctx, $('pbTitle').value, 64, 1601, 40, 700, 520);
            fitText(ctx, $('pbArtist').value, 64, 1649, 33, 400, 470);
        }
        if (marker) {
            const s = frame.slots[active];
            ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 12; ctx.strokeRect(s.x, s.y, s.w, s.h);
        }
    }
    function drawEditor() {
        const s = frame.slots[active];
        slotCanvas.width = s.w; slotCanvas.height = s.h;
        drawPhoto(slotCanvas.getContext('2d'), active, 0, 0, s.w, s.h);
    }
    function render() {
        if (!frame || drawing) return;
        drawing = true;
        requestAnimationFrame(() => {
            drawing = false;
            if (!frame) return;
            drawEditor();
            drawResult(preview, 1, true);
        });
    }
    function refresh() {
        const full = frame.slots.every((s, i) => photos[i]);
        $('pbSave').disabled = $('pbShare').disabled = !full;
        const filled = frame.slots.filter((s, i) => photos[i]).length;
        message(full ? "Sudah lengkap, atur dulu lalu simpan 👌" : `Terisi ${filled} dari ${frame.slots.length} foto`);
        $('pbSlotTabs').replaceChildren(...frame.slots.map((s, i) => {
            const b = document.createElement('button');
            b.className = 'pb-btn' + (i === active ? ' on' : '');
            b.textContent = `Foto ${i + 1}${photos[i] ? ' ✓' : ''}`;
            b.onclick = () => select(i);
            return b;
        }));
        zoom.value = photos[active] ? photos[active].zoom : 1;
        zoom.disabled = !photos[active];
        render();
    }
    function select(i) { active = i; refresh(); }

    // ---------- foto ----------
    function addPhoto(index, image, width, height) {
        // dikecilkan supaya HP tidak berat
        const k = Math.min(1, 1600 / Math.max(width, height));
        const c = document.createElement('canvas');
        c.width = Math.round(width * k); c.height = Math.round(height * k);
        c.getContext('2d').drawImage(image, 0, 0, c.width, c.height);
        photos[index] = { source: c, zoom: 1, x: 0, y: 0 };
    }
    const emptyFrom = start => {
        for (let n = 0; n < frame.slots.length; n++) {
            const i = (start + n) % frame.slots.length;
            if (!photos[i]) return i;
        }
        return -1;
    };

    $('pbPick').onclick = () => $('pbFiles').click();
    $('pbFiles').onchange = async e => {
        const files = [...e.target.files];
        e.target.value = '';
        // satu file = ganti foto yang dipilih; banyak file = isi berurutan
        let index = active, failed = false;
        for (const file of files.slice(0, frame.slots.length)) {
            if (index < 0) break;
            const url = URL.createObjectURL(file);
            try {
                const img = await loadImage(url);
                addPhoto(index, img, img.naturalWidth, img.naturalHeight);
                active = index;
                index = emptyFrom(index);
            } catch (err) { failed = true; }
            URL.revokeObjectURL(url);
        }
        const next = emptyFrom(active);
        if (next >= 0) active = next;
        refresh();
        if (failed) message("Ada foto yang tidak bisa dibuka, coba foto lain");
    };

    // ---------- kamera ----------
    let stream = null, facing = 'user', countdown = null, session = 0;

    async function startCamera() {
        stopStream();
        const mine = ++session;
        try {
            const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1920 }, height: { ideal: 1440 } }, audio: false });
            if (mine !== session || $('pbCamera').hidden) { s.getTracks().forEach(t => t.stop()); return; }
            stream = s;
            video.srcObject = s;
            video.classList.toggle('mirror', facing === 'user');
        } catch (err) {
            closeCamera();
            message("Kamera tidak bisa dibuka. Izinkan akses kamera, atau pakai tombol Galeri.");
        }
    }
    function stopStream() {
        clearInterval(countdown); countdown = null;
        $('pbCount').textContent = '';
        $('pbSnap').disabled = false;
        if (stream) stream.getTracks().forEach(t => t.stop());
        stream = null;
        video.srcObject = null;
    }
    function closeCamera() { session++; stopStream(); $('pbCamera').hidden = true; }
    function shapeCamera() {
        const s = frame.slots[active];
        const view = video.parentElement;
        view.style.aspectRatio = `${s.w} / ${s.h}`;
        view.style.width = `min(100%, 520px, ${70 * s.w / s.h}vh)`;
        $('pbCamInfo').textContent = `Foto ${active + 1} dari ${frame.slots.length}`;
    }
    $('pbShoot').onclick = () => {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            message("Kamera hanya jalan di web online (https). Pakai tombol Galeri.");
            return;
        }
        $('pbCamera').hidden = false;
        shapeCamera();
        startCamera();
    };
    $('pbCancel').onclick = () => { closeCamera(); refresh(); };
    $('pbFlip').onclick = () => { facing = facing === 'user' ? 'environment' : 'user'; startCamera(); };
    $('pbSnap').onclick = () => {
        if (!video.videoWidth || countdown) return;
        let left = 3;
        $('pbSnap').disabled = true;
        $('pbCount').textContent = left;
        countdown = setInterval(() => {
            if (--left > 0) { $('pbCount').textContent = left; return; }
            clearInterval(countdown); countdown = null;
            capture();
        }, 1000);
    };
    function capture() {
        $('pbCount').textContent = '';
        $('pbSnap').disabled = false;
        if (!video.videoWidth) return;
        // potong sesuai bentuk kotak, jadi hasilnya sama dengan yang terlihat
        const s = frame.slots[active], ratio = s.w / s.h;
        const w = Math.min(video.videoWidth, video.videoHeight * ratio), h = w / ratio;
        const c = document.createElement('canvas');
        c.width = Math.round(w); c.height = Math.round(h);
        const ctx = c.getContext('2d');
        if (facing === 'user') { ctx.translate(c.width, 0); ctx.scale(-1, 1); }
        ctx.drawImage(video, (video.videoWidth - w) / 2, (video.videoHeight - h) / 2, w, h, 0, 0, c.width, c.height);
        addPhoto(active, c, c.width, c.height);
        const next = emptyFrom(active);
        if (next >= 0) { active = next; shapeCamera(); }
        else closeCamera();
        refresh();
    }

    // ---------- geser & zoom ----------
    const pointers = new Map();
    let lastGap = 0;
    const gap = () => { const [a, b] = [...pointers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    slotCanvas.addEventListener('pointerdown', e => {
        slotCanvas.setPointerCapture(e.pointerId);
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pointers.size === 2) lastGap = gap();
    });
    slotCanvas.addEventListener('pointermove', e => {
        const old = pointers.get(e.pointerId), photo = photos[active];
        if (!old || !photo) return;
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pointers.size === 1) {
            const box = slotCanvas.getBoundingClientRect();
            photo.x += (e.clientX - old.x) / box.width;
            photo.y += (e.clientY - old.y) / box.height;
        } else if (pointers.size === 2) {
            const g = gap();
            if (lastGap) photo.zoom = Math.max(1, Math.min(4, photo.zoom * g / lastGap));
            lastGap = g;
            zoom.value = photo.zoom;
        }
        render();
    });
    ['pointerup', 'pointercancel'].forEach(name => slotCanvas.addEventListener(name, e => { pointers.delete(e.pointerId); lastGap = 0; }));
    zoom.oninput = () => { if (photos[active]) { photos[active].zoom = Number(zoom.value); render(); } };

    preview.addEventListener('click', e => {
        const box = preview.getBoundingClientRect();
        const x = (e.clientX - box.left) / box.width * frame.w, y = (e.clientY - box.top) / box.height * frame.h;
        const i = frame.slots.findIndex(s => x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h);
        if (i >= 0) select(i);
    });

    $('pbFilters').addEventListener('click', e => {
        const button = e.target.closest('button');
        if (!button) return;
        filter = button.dataset.filter;
        $('pbFilters').querySelectorAll('button').forEach(b => b.classList.toggle('on', b === button));
        render();
    });
    ['pbTitle', 'pbArtist'].forEach(id => $(id).addEventListener('input', () => { editedText = true; render(); }));

    // ---------- simpan & bagikan ----------
    function makeFile() {
        return new Promise((resolve, reject) => {
            const c = document.createElement('canvas');
            drawResult(c, SCALE, false);
            try {
                c.toBlob(blob => blob ? resolve(new File([blob], `sechstuple-${Date.now()}.png`, { type: 'image/png' })) : reject(new Error('kosong')), 'image/png');
            } catch (err) { reject(err); }
        });
    }
    $('pbSave').onclick = async () => {
        try {
            const file = await makeFile();
            const link = document.createElement('a');
            link.href = URL.createObjectURL(file);
            link.download = file.name;
            dialog.append(link); link.click(); link.remove();
            setTimeout(() => URL.revokeObjectURL(link.href), 60000);
            message("Tersimpan! Cek folder Download / Galeri 🎉");
        } catch (err) { message("Gagal menyimpan. Coba buka dari link web online, bukan dari file."); }
    };
    $('pbShare').onclick = async () => {
        try {
            const file = await makeFile();
            await navigator.share({ files: [file] });
        } catch (err) {
            if (err.name !== 'AbortError') message("Tidak bisa dibagikan langsung, pakai Simpan Foto saja");
        }
    };
    $('pbShare').hidden = !(navigator.canShare && navigator.canShare({ files: [new File([''], 'a.png', { type: 'image/png' })] }));
    $('pbReset').onclick = () => {
        if (!photos.some(Boolean) || confirm("Hapus semua foto?")) { photos = []; active = 0; refresh(); }
    };

    // ---------- buka & pindah layar ----------
    function showFrames() {
        closeCamera();
        frame = null;
        $('pbFrames').hidden = false;
        $('pbEdit').hidden = true;
        $('pbBack').textContent = '✕ Tutup';
    }
    async function chooseFrame(choice) {
        let image;
        try { image = await loadImage(choice.file); }
        catch (err) { alert(`Bingkai ${choice.file} tidak ketemu. Pastikan sudah diunggah.`); return; }
        frame = choice; frameImage = image;
        photos = photos.slice(0, frame.slots.length);
        active = Math.max(0, emptyFrom(0));
        $('pbFrames').hidden = true;
        $('pbEdit').hidden = false;
        $('pbMusic').hidden = !frame.music;
        $('pbBack').textContent = '‹ Bingkai';
        refresh();
        if (document.fonts) Promise.all([document.fonts.load('400 40px Poppins'), document.fonts.load('700 40px Poppins')]).then(render, () => {});
    }
    $('pbFrames').replaceChildren(...FRAMES.map(f => {
        const b = document.createElement('button');
        const img = document.createElement('img');
        img.src = f.file; img.alt = ''; img.loading = 'lazy';
        b.append(img, f.name);
        b.onclick = () => chooseFrame(f);
        return b;
    }));
    $('pbBack').onclick = () => { if (frame) showFrames(); else dialog.close(); };

    document.querySelectorAll('[data-booth]').forEach(button => button.addEventListener('click', () => {
        // judul & penyanyi awalnya ikut lagu yang sedang diputar
        if (!editedText) {
            const song = playlist[currentSongIndex];
            $('pbTitle').value = song.title || song.file;
            $('pbArtist').value = song.artist || 'SECHSTUPLE Playlist';
        }
        dialog.showModal();
        // jam di bingkai selalu mengikuti waktu sekarang
        clock = setInterval(() => { if (frame && frame.music) render(); }, 1000);
        render();
    }));
    dialog.addEventListener('close', () => { closeCamera(); clearInterval(clock); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && !$('pbCamera').hidden) closeCamera(); });
})();
