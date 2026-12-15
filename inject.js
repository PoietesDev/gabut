(() => {
  if (window.__itachiCrowInitialized) return;
  window.__itachiCrowInitialized = true;

  const WIDTH = 1280;
  const HEIGHT = 720;
  const FPS = 30;

  let rawVideoTrack = null;
  let processedVideoTrack = null;
  const senders = new Set();

  // Elemen tersembunyi untuk membaca frame kamera asli
  const rawVideo = document.createElement('video');
  rawVideo.muted = true;
  rawVideo.playsInline = true;

  // Canvas output stream yang dikirim ke Meet & peserta lain
  const outCanvas = document.createElement('canvas');
  outCanvas.width = WIDTH;
  outCanvas.height = HEIGHT;
  const ctx = outCanvas.getContext('2d');

  // Canvas untuk menyimpan background ruangan kosong
  const bgCanvas = document.createElement('canvas');
  bgCanvas.width = WIDTH;
  bgCanvas.height = HEIGHT;
  const bgCtx = bgCanvas.getContext('2d');
  let hasBg = false;

  // Status efek & partikel gagak
  let active = false;
  let vanishStart = 0;
  let crows = [];

  const spawnCrows = () => {
    vanishStart = performance.now();
    crows = Array.from({ length: 32 }, (_, i) => ({
      x: WIDTH * 0.5 + (Math.random() - 0.5) * WIDTH * 0.55,
      y: HEIGHT * 0.45 + (Math.random() - 0.5) * HEIGHT * 0.4,
      vx: 6 + Math.random() * 10,
      vy: -2 - Math.random() * 6,
      size: 14 + Math.random() * 18,
      wingPhase: Math.random() * Math.PI * 2,
      delay: i * 16,
    }));
  };

  const drawCrow = (c, now) => {
    const elapsed = now - vanishStart - c.delay;
    if (elapsed < 0) return;

    const t = elapsed / 16;
    const x = c.x + c.vx * t;
    const y = c.y + c.vy * t + Math.sin(t * 0.25 + c.wingPhase) * 12;
    const flap = Math.sin(t * 0.8 + c.wingPhase) * c.size * 0.65;

    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#09090b';

    // Badan gagak
    ctx.beginPath();
    ctx.ellipse(0, 0, c.size * 0.65, c.size * 0.28, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Sayap
    ctx.beginPath();
    ctx.moveTo(-c.size * 0.2, 0);
    ctx.quadraticCurveTo(0, -flap - c.size * 0.4, c.size * 0.45, -flap);
    ctx.quadraticCurveTo(c.size * 0.1, -flap * 0.3, -c.size * 0.2, 0);
    ctx.fill();

    ctx.restore();
  };

  const renderLoop = (now) => {
    if (rawVideo.readyState >= 2) {
      if (active && hasBg) {
        ctx.drawImage(bgCanvas, 0, 0, WIDTH, HEIGHT);

        const age = now - vanishStart;
        if (age < 260) {
          ctx.fillStyle = `rgba(185, 28, 28, ${(1 - age / 260) * 0.28})`;
          ctx.fillRect(0, 0, WIDTH, HEIGHT);
        }

        for (let i = 0; i < crows.length; i++) {
          drawCrow(crows[i], now);
        }
      } else {
        ctx.drawImage(rawVideo, 0, 0, WIDTH, HEIGHT);
      }
    }
    requestAnimationFrame(renderLoop);
  };
  requestAnimationFrame(renderLoop);

  const captureBackground = () => {
    if (rawVideo.readyState < 2) {
      console.warn('[Itachi Crow] Kamera belum siap untuk mengambil background.');
      return;
    }
    bgCtx.drawImage(rawVideo, 0, 0, WIDTH, HEIGHT);
    hasBg = true;
    console.log('[Itachi Crow] Background kosong tersimpan (tekan G untuk aktifkan).');
  };

  const toggleVanish = () => {
    if (!hasBg) {
      console.warn('[Itachi Crow] Simpan background dulu dengan menekan B saat kursi kosong.');
      return;
    }
    active = !active;
    if (active) spawnCrows();
    console.log(`[Itachi Crow] Efek ${active ? 'AKTIF' : 'NONAKTIF'}.`);
  };

  window.addEventListener('keydown', (e) => {
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable)) {
      return;
    }
    const key = e.key.toLowerCase();
    if (key === 'b') captureBackground();
    if (key === 'g') toggleVanish();
  });

  // Lacak RTCRtpSender video agar track bisa diganti ke hasil canvas
  const origAddTrack = RTCPeerConnection.prototype.addTrack;
  RTCPeerConnection.prototype.addTrack = function (track, ...args) {
    const sender = origAddTrack.call(this, track, ...args);
    if (track && track.kind === 'video') {
      senders.add(sender);
      if (processedVideoTrack) {
        sender.replaceTrack(processedVideoTrack).catch(() => {});
      }
    }
    return sender;
  };

  const syncSendersToCanvas = async () => {
    if (!processedVideoTrack) return;
    for (const sender of senders) {
      if (sender.track && sender.track.kind === 'video') {
        try {
          await sender.replaceTrack(processedVideoTrack);
        } catch (_) {}
      }
    }
  };

  // Intercept getUserMedia untuk mengganti video track dengan canvas stream
  const origGetUserMedia = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
  navigator.mediaDevices.getUserMedia = async function (constraints) {
    const stream = await origGetUserMedia(constraints);

    if (!constraints || !constraints.video) {
      return stream;
    }

    const videoTracks = stream.getVideoTracks();
    if (!videoTracks.length) {
      return stream;
    }

    rawVideoTrack = videoTracks[0];
    rawVideo.srcObject = new MediaStream([rawVideoTrack]);
    try {
      await rawVideo.play();
    } catch (_) {}

    if (!processedVideoTrack) {
      const canvasStream = outCanvas.captureStream(FPS);
      processedVideoTrack = canvasStream.getVideoTracks()[0];
    }

    await syncSendersToCanvas();

    const hybridStream = new MediaStream();
    hybridStream.addTrack(processedVideoTrack);
    stream.getAudioTracks().forEach((audioTrack) => hybridStream.addTrack(audioTrack));

    return hybridStream;
  };

  console.log('[Itachi Crow] Extension aktif. Tekan B = simpan BG kosong | Tekan G = efek gagak.');
})();