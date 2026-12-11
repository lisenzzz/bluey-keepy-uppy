/* ==========================================================================
   Bluey Keepy Uppy Studio — Flagship Storybook & iPad Broadcast Engine
   - iPadOS Safari Single-Element Audio Unlock (100% reliable async voice playback!)
   - Unified Foot-Locked Rig (bottom-anchored + separated flip/img transforms)
   - Extended Story-Connected 4-Act Arc:
       Act 1: 8-Beat Keepy Uppy Story (tree -> red balloon -> no floor -> up -> down -> colors -> fan -> tree POP!)
       Act 2: 6-Step Single-Phoneme-First Turn-Taking (/b/ -> blue·balloon; /p/ -> pop!; up·fan)
       Act 3: 6-Stage Plot-Connected Interactive Game (ending in Blowing Up a Brand-New Red Balloon!)
       Act 4: Golden Sunset Recap & Sticker Ceremony
   - Rich Secondary Motion: Balloon Squish-Stretch, Expanding Pop Rings, Star Confetti, Shadow Physics
   ========================================================================== */

(function () {
  const gsap = window.gsap;
  const LESSON = window.KEEPY_UPPY_LESSON;

  const params = new URLSearchParams(location.search);
  const previewMode = params.get("preview");

  // Preload all 19 unified foot-locked expression & gesture cels
  const SPRITES = {
    blueyIdle: "assets/sprites/bluey_idle.png",
    blueyIdleOpen: "assets/sprites/bluey_idle_open.png",
    blueyIdleBlink: "assets/sprites/bluey_idle_blink.png",
    blueyTalkOpen: "assets/sprites/bluey_talk.png",
    blueyTalkClosed: "assets/sprites/bluey_talk_closed.png",
    blueyTalkO: "assets/sprites/bluey_talk_o.png",
    blueyTalkBlink: "assets/sprites/bluey_talk_blink.png",
    blueyPointBingo: "assets/sprites/bluey_point_bingo.png",
    blueyPointYou: "assets/sprites/bluey_point_you.png",
    blueyListen: "assets/sprites/bluey_listen.png",
    blueyJump: "assets/sprites/bluey_jump.png",
    bingoIdle: "assets/sprites/bingo_idle.png",
    bingoBlink: "assets/sprites/bingo_idle_blink.png",
    bingoTalkMid: "assets/sprites/bingo_talk_mid.png",
    bingoTalkOpen: "assets/sprites/bingo_talk_open.png",
    bingoTalkO: "assets/sprites/bingo_talk_o.png",
    bingoPointBluey: "assets/sprites/bingo_point_bluey.png",
    bingoPointYou: "assets/sprites/bingo_point_you.png",
    bingoListen: "assets/sprites/bingo_listen.png",
    bingoCheer: "assets/sprites/bingo_cheer.png",
  };
  Object.values(SPRITES).forEach((src) => {
    const im = new Image();
    im.src = src;
  });

  // Crisp inline SVG badges for the floating Word Card (Zero uneven OS emojis!)
  const BADGE_SVGS = {
    tree: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="9" r="6" fill="#fff" opacity="0.95"/><rect x="10.5" y="14" width="3" height="6.5" rx="1.2" fill="#ffe4a3"/></svg>`,
    balloon: `<svg width="18" height="20" viewBox="0 0 24 28" fill="none"><ellipse cx="12" cy="11" rx="8" ry="9.5" fill="#fff" opacity="0.95"/><path d="M12 21c-.8 2 1 3.5.2 5" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>`,
    no: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><line x1="6.5" y1="6.5" x2="17.5" y2="17.5"/></svg>`,
    up: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="M6 11l6-6 6 6"/></svg>`,
    down: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="M6 13l6 6 6-6"/></svg>`,
    colors: `<svg width="20" height="20" viewBox="0 0 24 24"><circle cx="8" cy="14" r="4.5" fill="#7fd0ff"/><circle cx="16" cy="14" r="4.5" fill="#ffe169"/><circle cx="12" cy="8.5" r="4.5" fill="#ffffff"/></svg>`,
    pop: `<svg width="20" height="20" viewBox="0 0 24 24" fill="#fff"><path d="M12 2l2.2 5.4L20 6l-3.4 4.8L22 14l-5.8 1.2L17 21l-5-3.4L7 21l.8-5.8L2 14l5.4-3.2L4 6l5.8 1.4L12 2z"/></svg>`,
    pump: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="M12 8v8M8 12h8"/></svg>`,
  };

  // ---- iPad-Proof Persistent Audio Engine ----
  const voicePlayer = document.getElementById("voice-player");
  const AudioEngine = {
    ctx: null,
    unlocked: false,
    _resolveCurrent: null,
    speaking: false,
    activeSpeaker: "bluey", // "bluey" | "bingo" | "both"
    onSpeakChange: null,
    muted: false,

    initCtx() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
    },

    // Synchronously unlock iPadOS Safari audio element + AudioContext on first user gesture!
    unlockForSafari() {
      this.initCtx();
      if (this.unlocked || !voicePlayer) return;
      this.unlocked = true;
      try {
        // Silent tiny wav data URI unlocks the persistent <audio> tag for all future async steps on iPad Safari
        voicePlayer.src = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";
        const p = voicePlayer.play();
        if (p && p.then) p.then(() => { voicePlayer.pause(); }).catch(() => {});
      } catch {}
    },

    tone(freq = 523.25, dur = 0.22, type = "triangle", vol = 0.12) {
      if (this.muted || previewMode) return;
      try {
        this.initCtx();
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.08, this.ctx.currentTime + dur);
        g.gain.setValueAtTime(vol, this.ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
        osc.connect(g).connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + dur);
      } catch {}
    },
    chord() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
        setTimeout(() => this.tone(f, 0.28, "triangle", 0.1), i * 75)
      );
    },
    dingDong() {
      this.tone(783.99, 0.16, "sine", 0.11);
      setTimeout(() => this.tone(1046.5, 0.28, "sine", 0.12), 140);
    },
    popSfx() {
      this.tone(280, 0.08, "triangle", 0.16);
      setTimeout(() => this.tone(820, 0.14, "sine", 0.15), 42);
    },
    boingSfx() {
      this.tone(390, 0.12, "sine", 0.13);
      setTimeout(() => this.tone(660, 0.18, "triangle", 0.12), 62);
    },
    inflateSfx(step = 1) {
      const base = 300 + step * 110;
      this.tone(base, 0.22, "sine", 0.13);
      setTimeout(() => this.tone(base * 1.25, 0.18, "triangle", 0.11), 90);
    },
    stop() {
      if (voicePlayer) {
        voicePlayer.onplaying = null;
        voicePlayer.onended = null;
        voicePlayer.onerror = null;
        try { voicePlayer.pause(); } catch {}
      }
      if (this._resolveCurrent) {
        const res = this._resolveCurrent;
        this._resolveCurrent = null;
        res();
      }
      if ("speechSynthesis" in window) {
        try { window.speechSynthesis.cancel(); } catch {}
      }
      this.setSpeaking(false);
    },
    setSpeaking(v) {
      this.speaking = v;
      if (this.onSpeakChange) this.onSpeakChange(v, this.activeSpeaker);
    },
    play(key, fallbackText, speaker = "bluey") {
      this.stop();
      this.activeSpeaker = speaker;
      if (this.muted || previewMode) return Promise.resolve();
      return new Promise((resolve) => {
        let finished = false;
        const done = () => {
          if (finished) return;
          finished = true;
          if (voicePlayer) {
            voicePlayer.onplaying = null;
            voicePlayer.onended = null;
            voicePlayer.onerror = null;
          }
          if (this._resolveCurrent === done) this._resolveCurrent = null;
          this.setSpeaking(false);
          resolve();
        };
        this._resolveCurrent = done;

        const playFallback = () => {
          if (fallbackText && "speechSynthesis" in window) {
            try {
              const u = new SpeechSynthesisUtterance(fallbackText);
              u.lang = "en-US";
              u.rate = 0.78;
              u.pitch = speaker === "bingo" ? 1.32 : 1.05;
              u.onstart = () => this.setSpeaking(true);
              u.onend = done;
              u.onerror = done;
              window.speechSynthesis.speak(u);
              return;
            } catch {}
          }
          done();
        };

        if (!voicePlayer) {
          playFallback();
          return;
        }
        voicePlayer.onplaying = () => this.setSpeaking(true);
        voicePlayer.onended = done;
        voicePlayer.onerror = playFallback;
        voicePlayer.src = `audio/${key}.mp3`;
        const playPromise = voicePlayer.play();
        if (playPromise && playPromise.catch) {
          playPromise.catch(playFallback);
        }
      });
    },
  };

  // ---- DOM References ----
  const cameraWorld = document.getElementById("camera-world");
  const bgLayer = document.getElementById("bg-layer");
  const bgWindy = document.getElementById("bg-windy");
  const sunsetWash = document.getElementById("sunset-wash");
  const sunbeam1 = document.getElementById("sunbeam-1");
  const sunbeam2 = document.getElementById("sunbeam-2");
  const treeShimmer = document.getElementById("tree-shimmer");

  const propFan = document.getElementById("prop-fan");
  const fanImg = document.getElementById("fan-img");
  const fanHalo = document.getElementById("fan-halo");

  const actorBlueyEl = document.getElementById("actor-bluey");
  const blueyFlip = document.getElementById("bluey-flip");
  const blueyImg = document.getElementById("bluey-img");
  const blueyShadow = document.getElementById("bluey-shadow");
  const blueyRing = document.getElementById("bluey-ring");

  const actorBingoEl = document.getElementById("actor-bingo");
  const bingoFlip = document.getElementById("bingo-flip");
  const bingoImg = document.getElementById("bingo-img");
  const bingoShadow = document.getElementById("bingo-shadow");
  const bingoRing = document.getElementById("bingo-ring");

  const phonicsOrb = document.getElementById("phonics-orb");
  const popBubblesGroup = document.getElementById("pop-bubbles");
  const bubbleBtns = Array.from(document.querySelectorAll("[data-bubble]"));
  const tapHand = document.getElementById("tap-hand");

  const coverOverlay = document.getElementById("cover-overlay");
  const recapOverlay = document.getElementById("recap-overlay");
  const wordPill = document.getElementById("word-pill");
  const wpBadge = document.getElementById("wp-badge");
  const wpEn = document.getElementById("wp-en");
  const stepDotsEl = document.getElementById("step-dots");
  const speakCue = document.getElementById("speak-cue");
  const speakCueFill = document.getElementById("speak-cue-fill");
  const speakCueText = document.getElementById("speak-cue-text");
  const playBanner = document.getElementById("play-banner");

  const micDock = document.getElementById("mic-dock");
  const micStatus = document.getElementById("mic-status");
  const waveBars = Array.from(document.querySelectorAll("[data-wave]"));
  const btnChildDone = document.getElementById("btn-child-done");
  const btnReplayTurn = document.getElementById("btn-replay-turn");
  const pmMicNote = document.getElementById("pm-mic-note");
  const btnEnableMic = document.getElementById("btn-enable-mic");

  const progressFill = document.getElementById("progress-fill");
  const statusNote = document.getElementById("status-note");
  const btnPause = document.getElementById("btn-pause");
  const btnReplay = document.getElementById("btn-replay");
  const btnNext = document.getElementById("btn-next");
  const parentBackdrop = document.getElementById("parent-backdrop");

  // ---- Application State ----
  const state = {
    act: 0,
    actStepIndex: 0,
    level: 1,
    pace: "wait", // "wait" (Act 2 truly waits for child!) | "slow" | "manual"
    paused: false,
    stars: 0,
    fanOn: false,
    act3Task: 0,
    upTaps: 0,
    pumpTaps: 0,
    redTargetX: 51,
    lastAudioKey: "welcome",
    lastAudioFallback: "Hi! Let us play Keepy Uppy!",
    lastAudioSpeaker: "bluey",
    runToken: 0,
    stepTimer: null,
    act1TapTarget: null, // "tree" | "red" | "fan" | null
    act1TapResolve: null,
  };

  const SVG_PAUSE = `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4.5" height="16" rx="2"/><rect x="13.5" y="4" width="4.5" height="16" rx="2"/></svg>`;
  const SVG_PLAY = `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.5 4.8c0-1.2 1.3-2 2.4-1.3l11.2 7.2c1 .6 1 2 0 2.6L8.9 20.5c-1.1.7-2.4-.1-2.4-1.3V4.8z"/></svg>`;

  function showTapHand(pctX, pctY) {
    tapHand.hidden = false;
    tapHand.style.left = `${pctX}%`;
    tapHand.style.top = `${pctY}%`;
  }
  function hideTapHand() {
    tapHand.hidden = true;
  }

  function getAct1PauseMs() {
    if (state.pace === "manual") return null;
    return 3500;
  }

  function wait(ms, token) {
    return new Promise((resolve) => {
      if (token !== state.runToken || previewMode) {
        resolve(false);
        return;
      }
      state.stepTimer = setTimeout(() => resolve(token === state.runToken), ms);
    });
  }

  // ---- Live 7-Bar Rainbow Microphone Voice-Activity Detector ----
  const MicListener = {
    ready: false,
    unavailableReason: null,
    stream: null,
    analyser: null,
    dataArr: null,
    activeCancel: null,

    async ensureMic() {
      if (previewMode) return false;
      if (this.ready) return true;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        this.unavailableReason = "当前地址未启用 HTTPS，已自动切为「等宝宝读完点 ⭐ 我读完啦」模式（Mac 双击启动脚本或部署 HTTPS 可自动声波听娃）。";
        this.updateParentNote();
        return false;
      }
      try {
        AudioEngine.initCtx();
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
        });
        this.stream = stream;
        const source = AudioEngine.ctx.createMediaStreamSource(stream);
        this.analyser = AudioEngine.ctx.createAnalyser();
        this.analyser.fftSize = 512;
        this.analyser.smoothingTimeConstant = 0.62;
        source.connect(this.analyser);
        this.dataArr = new Uint8Array(this.analyser.fftSize);
        this.ready = true;
        this.unavailableReason = null;
        this.updateParentNote();
        return true;
      } catch {
        this.unavailableReason = "未开启麦克风权限，已自动切为「等宝宝读完点 ⭐ 我读完啦」确认模式。";
        this.updateParentNote();
        return false;
      }
    },

    updateParentNote() {
      if (!pmMicNote) return;
      if (this.ready) {
        pmMicNote.textContent = "实时麦克风已就绪：跟读时会自动感知宝宝声音，等宝宝说完立刻撒花表扬！";
        if (btnEnableMic) btnEnableMic.textContent = "麦克风已开启";
      } else if (this.unavailableReason) {
        pmMicNote.textContent = this.unavailableReason;
      }
    },

    stopListening() {
      if (this.activeCancel) {
        const fn = this.activeCancel;
        this.activeCancel = null;
        fn();
      }
      micDock.hidden = true;
      micDock.classList.remove("hearing");
    },

    waitForChild(step, token) {
      this.stopListening();
      return new Promise(async (resolve) => {
        if (token !== state.runToken || previewMode) {
          resolve("cancelled");
          return;
        }
        const hasMic = await this.ensureMic();
        if (token !== state.runToken) {
          resolve("cancelled");
          return;
        }

        micDock.hidden = false;
        micDock.classList.remove("hearing");
        micStatus.textContent = hasMic
          ? "布鲁伊和宾果正竖着耳朵听宝宝读…（说完自动撒花）"
          : "轮到宝宝大声读啦！读完点「我读完啦」";

        let finished = false;
        let rafId = null;
        let nudgeTimer = null;
        let nudging = false;

        const cleanup = (result) => {
          if (finished) return;
          finished = true;
          cancelAnimationFrame(rafId);
          clearTimeout(nudgeTimer);
          btnChildDone.onclick = null;
          btnReplayTurn.onclick = null;
          micDock.hidden = true;
          micDock.classList.remove("hearing");
          this.activeCancel = null;
          resolve(result);
        };

        this.activeCancel = () => cleanup("cancelled");
        btnChildDone.onclick = () => cleanup("done");
        btnReplayTurn.onclick = () => cleanup("replay");

        nudgeTimer = setTimeout(async () => {
          if (finished || token !== state.runToken) return;
          nudging = true;
          micStatus.textContent = "没关系，跟着布鲁伊轻轻说一遍吧～";
          bluey.setStance("point_you");
          bingo.setStance("point_you");
          await sayLine(step.nudgeAudio, step.nudgeFallback, "bluey");
          if (finished || token !== state.runToken) return;
          nudging = false;
          bluey.setStance("listen");
          bingo.setStance("listen");
          micStatus.textContent = hasMic
            ? "布鲁伊和宾果继续竖着耳朵等你读哦～"
            : "轮到宝宝读啦！读完点「我读完啦」";
        }, 10500);

        let startTs = performance.now();
        let baselineSum = 0;
        let baselineCount = 0;
        let baseline = 0.012;
        let voiceHoldMs = 0;
        let speechStarted = false;
        let speechStartTs = 0;
        let lastVoiceTs = 0;
        let prevTs = startTs;

        const tick = (now) => {
          if (finished || token !== state.runToken) return;
          const dt = Math.min(80, now - prevTs);
          prevTs = now;

          if (hasMic && this.analyser && !nudging) {
            this.analyser.getByteTimeDomainData(this.dataArr);
            let sumSq = 0;
            for (let i = 0; i < this.dataArr.length; i++) {
              const v = (this.dataArr[i] - 128) / 128;
              sumSq += v * v;
            }
            const rms = Math.sqrt(sumSq / this.dataArr.length);

            if (now - startTs < 380) {
              baselineSum += rms;
              baselineCount += 1;
              baseline = Math.max(0.008, Math.min(0.045, baselineSum / baselineCount));
            } else {
              const startThresh = Math.max(0.024, baseline * 2.35);
              const keepThresh = Math.max(0.017, baseline * 1.75);

              if (!speechStarted) {
                if (rms > startThresh) {
                  voiceHoldMs += dt;
                  if (voiceHoldMs >= 165) {
                    speechStarted = true;
                    speechStartTs = now;
                    lastVoiceTs = now;
                    clearTimeout(nudgeTimer);
                    micDock.classList.add("hearing");
                    micStatus.textContent = "听到宝宝的声音啦！真响亮，说完就撒花～";
                  }
                } else {
                  voiceHoldMs = Math.max(0, voiceHoldMs - dt * 1.4);
                }
              } else {
                if (rms > keepThresh) lastVoiceTs = now;
                if (now - lastVoiceTs >= 1150 || now - speechStartTs >= 4800) {
                  cleanup("spoken");
                  return;
                }
              }
            }

            const level = Math.min(1, Math.max(0, (rms - baseline * 0.8) * 14));
            waveBars.forEach((bar, i) => {
              const wave = 0.55 + 0.45 * Math.sin(now * 0.015 + i * 0.95);
              const h = Math.round(7 + level * 20 * wave + (speechStarted ? 4 : 0));
              bar.style.height = `${Math.min(28, h)}px`;
            });
          } else {
            waveBars.forEach((bar, i) => {
              const h = Math.round(10 + 7 * Math.sin(now * 0.0045 + i * 0.72));
              bar.style.height = `${h}px`;
            });
          }

          rafId = requestAnimationFrame(tick);
        };
        rafId = requestAnimationFrame(tick);
      });
    },
  };

  // ---- 60fps 2D Canvas VFX (Sunlight Dust, Wind Ribbons, Swirling Leaves, Pop Rings & Star Confetti!) ----
  const fxCanvas = document.getElementById("fx-canvas");
  const fctx = fxCanvas.getContext("2d");
  const dust = Array.from({ length: 18 }, () => ({
    x: 150 + Math.random() * 660,
    y: 40 + Math.random() * 420,
    r: 1.8 + Math.random() * 2.5,
    vy: 0.13 + Math.random() * 0.22,
    ph: Math.random() * Math.PI * 2,
  }));
  const leaves = Array.from({ length: 7 }, (_, i) => ({
    x: 230 + i * 100,
    y: 110 + (i % 3) * 78,
    vx: 2.1 + (i % 3) * 0.55,
    ph: i * 1.15,
  }));
  const confetti = [];
  const popRings = [];

  function drawMiniStar(ctx, x, y, r, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a1 = (i * 2 * Math.PI) / 5 - Math.PI / 2;
      const a2 = a1 + Math.PI / 5;
      if (i === 0) ctx.moveTo(Math.cos(a1) * r, Math.sin(a1) * r);
      else ctx.lineTo(Math.cos(a1) * r, Math.sin(a1) * r);
      ctx.lineTo(Math.cos(a2) * r * 0.45, Math.sin(a2) * r * 0.45);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function spawnPopRing(pctX, pctY, color = "#ffd166", maxR = 88) {
    if (previewMode) return;
    popRings.push({
      x: (pctX / 100) * 960,
      y: (pctY / 100) * 540,
      r: 16,
      maxR,
      color,
      life: 1,
    });
  }

  function spawnConfetti(pctX, pctY, count = 28) {
    if (previewMode) return;
    const cx = (pctX / 100) * 960;
    const cy = (pctY / 100) * 540;
    const colors = ["#ffd166", "#ff7096", "#6ec6f5", "#6fd49e", "#ffa652"];
    spawnPopRing(pctX, pctY, "#ffd166", 78);
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.45;
      const spd = 2.4 + Math.random() * 4.6;
      confetti.push({
        x: cx, y: cy,
        vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 2.0,
        r: 4.5 + Math.random() * 4.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.22,
        isStar: i % 3 === 0,
        color: colors[i % colors.length],
        life: 1,
      });
    }
  }

  let fxTick = 0;
  function drawFX() {
    fxTick += 0.028;
    fctx.clearRect(0, 0, 960, 540);

    for (const d of dust) {
      d.y -= d.vy;
      d.x += Math.sin(fxTick + d.ph) * 0.22;
      if (d.y < 30) d.y = 445;
      fctx.beginPath();
      fctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      fctx.fillStyle = "rgba(255, 252, 228, 0.54)";
      fctx.fill();
    }

    if (state.fanOn) {
      fctx.save();
      fctx.strokeStyle = "rgba(255, 255, 255, 0.84)";
      fctx.lineWidth = 4;
      fctx.lineCap = "round";
      const ox = Math.sin(fxTick * 3.5) * 10;
      for (const [x0, y0, cx, cy, x1, y1] of [
        [275, 222, 375, 198, 485, 214],
        [285, 255, 395, 236, 515, 250],
        [270, 288, 365, 278, 460, 286],
      ]) {
        fctx.beginPath();
        fctx.moveTo(x0 + ox, y0);
        fctx.quadraticCurveTo(cx + ox, cy, x1 + ox, y1);
        fctx.stroke();
      }
      for (const lf of leaves) {
        lf.x += lf.vx;
        if (lf.x > 940) lf.x = 230;
        const ly = lf.y + Math.sin(fxTick * 2.2 + lf.ph) * 18;
        fctx.save();
        fctx.translate(lf.x, ly);
        fctx.rotate(Math.sin(fxTick * 2 + lf.ph) * 0.65);
        fctx.fillStyle = "rgba(122, 186, 108, 0.85)";
        fctx.beginPath();
        fctx.ellipse(0, 0, 9.5, 4.5, 0, 0, Math.PI * 2);
        fctx.fill();
        fctx.restore();
      }
      fctx.restore();
    }

    for (let i = popRings.length - 1; i >= 0; i--) {
      const rg = popRings[i];
      rg.r += (rg.maxR - rg.r) * 0.14;
      rg.life -= 0.045;
      if (rg.life <= 0) { popRings.splice(i, 1); continue; }
      fctx.save();
      fctx.globalAlpha = Math.max(0, rg.life);
      fctx.strokeStyle = rg.color;
      fctx.lineWidth = 4 * rg.life + 1.5;
      fctx.beginPath();
      fctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
      fctx.stroke();
      fctx.restore();
    }

    for (let i = confetti.length - 1; i >= 0; i--) {
      const p = confetti[i];
      p.x += p.vx; p.y += p.vy; p.vy += 0.1; p.rot += p.vrot; p.life -= 0.016;
      if (p.life <= 0) { confetti.splice(i, 1); continue; }
      fctx.globalAlpha = Math.max(0, p.life);
      fctx.fillStyle = p.color;
      if (p.isStar) {
        drawMiniStar(fctx, p.x, p.y, p.r * 1.25, p.rot);
      } else {
        fctx.beginPath();
        fctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        fctx.fill();
      }
      fctx.globalAlpha = 1;
    }

    if (!previewMode) requestAnimationFrame(drawFX);
  }
  drawFX();

  // ---- Transform-Safe Unified-Rig Actors with Rich Secondary Motion ----
  const bluey = {
    stance: "relaxed", // relaxed | pointing | point_bingo | point_you | listen | jump
    mouth: "closed",   // closed | open | o
    blinking: false,
    facing: 1,
    phonicsO: false,
    xPct: 34.5,
    listenTween: null,
    renderCel() {
      if (this.stance === "jump") { blueyImg.src = SPRITES.blueyJump; return; }
      if (this.stance === "point_bingo") { blueyImg.src = SPRITES.blueyPointBingo; return; }
      if (this.stance === "point_you") { blueyImg.src = SPRITES.blueyPointYou; return; }
      if (this.stance === "listen") { blueyImg.src = SPRITES.blueyListen; return; }
      if (this.stance === "pointing") {
        if (this.blinking) blueyImg.src = SPRITES.blueyTalkBlink;
        else if (this.mouth === "o") blueyImg.src = SPRITES.blueyTalkO;
        else if (this.mouth === "open") blueyImg.src = SPRITES.blueyTalkOpen;
        else blueyImg.src = SPRITES.blueyTalkClosed;
        return;
      }
      if (this.blinking) blueyImg.src = SPRITES.blueyIdleBlink;
      else if (this.mouth === "open" || this.mouth === "o") blueyImg.src = SPRITES.blueyIdleOpen;
      else blueyImg.src = SPRITES.blueyIdle;
    },
    setStance(s, mouth = "closed") {
      this.stance = s;
      this.mouth = mouth;
      this.renderCel();
    },
    setMouth(m) {
      this.mouth = m;
      this.renderCel();
    },
    setTurnRing(on) {
      blueyRing.classList.toggle("active", Boolean(on));
    },
    face(dir, instant = false) {
      this.facing = dir;
      if (instant || previewMode) gsap.set(blueyFlip, { scaleX: dir });
      else gsap.to(blueyFlip, { scaleX: dir, duration: 0.24, ease: "power2.out" });
    },
    resetTransform(instant = false) {
      if (this.listenTween) { this.listenTween.kill(); this.listenTween = null; }
      const props = { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 };
      if (instant || previewMode) {
        gsap.set(blueyImg, props);
        gsap.set(blueyShadow, { scale: 1, opacity: 1 });
      } else {
        gsap.to(blueyImg, { ...props, duration: 0.35, ease: "power2.out" });
        gsap.to(blueyShadow, { scale: 1, opacity: 1, duration: 0.35 });
      }
    },
    walkTo(targetPct, duration = 0.85, endFace = null) {
      const dir = targetPct >= this.xPct ? 1 : -1;
      const dist = Math.abs(targetPct - this.xPct);
      this.xPct = targetPct;
      if (previewMode || dist < 0.8) {
        gsap.set(actorBlueyEl, { left: `${targetPct}%` });
        if (endFace !== null) this.face(endFace, true);
        return gsap.timeline();
      }
      this.face(dir);
      const steps = Math.max(2, Math.round(duration / 0.21));
      const tl = gsap.timeline();
      tl.to(actorBlueyEl, { left: `${targetPct}%`, duration, ease: "power1.inOut" }, 0);
      for (let i = 0; i < steps; i++) {
        const t0 = (i / steps) * duration;
        const stepDur = duration / steps;
        tl.to(blueyImg, { y: -12, rotation: i % 2 === 0 ? 3.8 : -3.8, duration: stepDur * 0.48, ease: "power1.out" }, t0)
          .to(blueyShadow, { scale: 0.86, duration: stepDur * 0.48 }, t0)
          .to(blueyImg, { y: 0, rotation: 0, duration: stepDur * 0.52, ease: "power1.in" }, t0 + stepDur * 0.48)
          .to(blueyShadow, { scale: 1, duration: stepDur * 0.52 }, t0 + stepDur * 0.48);
      }
      if (endFace !== null) tl.add(() => this.face(endFace));
      return tl;
    },
    crouchDown(on) {
      // Gentle forward watching lean — ZERO vertical head/body squashing!
      if (on) {
        gsap.to(blueyImg, { rotation: 6.5, y: 4, scaleX: 1, scaleY: 1, duration: 0.5, ease: "power2.out" });
        gsap.to(blueyShadow, { scale: 1.05, opacity: 1, duration: 0.45 });
      } else {
        gsap.to(blueyImg, { rotation: 0, y: 0, scaleX: 1, scaleY: 1, duration: 0.42, ease: "back.out(1.4)" });
        gsap.to(blueyShadow, { scale: 1, opacity: 1, duration: 0.4 });
      }
    },
    shakeNo() {
      return gsap.to(blueyImg, { rotation: 6, duration: 0.13, yoyo: true, repeat: 5, ease: "sine.inOut", onComplete: () => gsap.to(blueyImg, { rotation: 0, duration: 0.2 }) });
    },
    listenTilt(on) {
      if (this.listenTween) { this.listenTween.kill(); this.listenTween = null; }
      if (previewMode) return;
      if (on) {
        this.listenTween = gsap.fromTo(
          blueyImg,
          { rotation: 2.5, y: -2 },
          { rotation: 5.5, y: -5, duration: 1.15, repeat: -1, yoyo: true, ease: "sine.inOut" }
        );
      } else {
        gsap.to(blueyImg, { rotation: 0, y: 0, duration: 0.35, ease: "power2.out" });
      }
    },
    pressButtonLean() {
      const tl = gsap.timeline();
      tl.to(blueyImg, { rotation: -9, x: -8, scaleY: 0.94, duration: 0.22, ease: "power2.in" })
        .to(blueyImg, { rotation: 0, x: 0, scaleY: 1, duration: 0.36, ease: "elastic.out(1, 0.5)" });
      return tl;
    },
    jump(px = 78, onApex) {
      const prevStance = this.stance === "jump" ? "relaxed" : this.stance;
      const tl = gsap.timeline();
      tl.to(blueyImg, { scaleX: 1.04, scaleY: 0.95, y: 3, duration: 0.11, ease: "power2.in" })
        .to(blueyShadow, { scale: 1.06, duration: 0.11 }, "<")
        .add(() => this.setStance("jump"))
        .to(blueyImg, { y: -px, scaleX: 0.97, scaleY: 1.03, duration: 0.28, ease: "power2.out" })
        .to(blueyShadow, { scale: 0.56, opacity: 0.15, duration: 0.26 }, "<")
        .add(() => { if (onApex) onApex(); })
        .to(blueyImg, { y: 0, duration: 0.3, ease: "power2.in" })
        .to(blueyShadow, { scale: 1.04, opacity: 1, duration: 0.3 }, "<")
        .add(() => this.setStance(prevStance, "closed"))
        .to(blueyImg, { scaleX: 1.04, scaleY: 0.95, duration: 0.09 })
        .to(blueyImg, { scaleX: 1, scaleY: 1, duration: 0.26, ease: "elastic.out(1, 0.55)" })
        .to(blueyShadow, { scale: 1, duration: 0.26 }, "<");
      return tl;
    },
    cheer() {
      this.setStance("jump");
      return gsap.to(blueyImg, {
        y: -28, duration: 0.24, yoyo: true, repeat: 3, ease: "sine.inOut",
        onComplete: () => this.setStance("relaxed", "closed"),
      });
    },
  };

  const bingo = {
    stance: "idle", // idle | point_bluey | point_you | listen | cheer
    mouth: "closed",
    blinking: false,
    phonicsO: false,
    xPct: 66.5,
    listenTween: null,
    renderCel() {
      if (this.stance === "cheer") { bingoImg.src = SPRITES.bingoCheer; return; }
      if (this.stance === "point_bluey") { bingoImg.src = SPRITES.bingoPointBluey; return; }
      if (this.stance === "point_you") { bingoImg.src = SPRITES.bingoPointYou; return; }
      if (this.stance === "listen") { bingoImg.src = SPRITES.bingoListen; return; }
      if (this.blinking) bingoImg.src = SPRITES.bingoBlink;
      else if (this.mouth === "o") bingoImg.src = SPRITES.bingoTalkO;
      else if (this.mouth === "open") bingoImg.src = SPRITES.bingoTalkOpen;
      else if (this.mouth === "mid") bingoImg.src = SPRITES.bingoTalkMid;
      else bingoImg.src = SPRITES.bingoIdle;
    },
    setStance(s, mouth = "closed") {
      this.stance = s;
      this.mouth = mouth;
      this.renderCel();
    },
    setMouth(m) {
      this.mouth = m;
      this.renderCel();
    },
    setTurnRing(on) {
      bingoRing.classList.toggle("active", Boolean(on));
    },
    listenTilt(on) {
      if (this.listenTween) { this.listenTween.kill(); this.listenTween = null; }
      if (previewMode) return;
      if (on) {
        this.listenTween = gsap.fromTo(
          bingoImg,
          { rotation: -2.5, y: -2 },
          { rotation: -5.5, y: -5, duration: 1.2, repeat: -1, yoyo: true, ease: "sine.inOut" }
        );
      } else {
        gsap.to(bingoImg, { rotation: 0, y: 0, duration: 0.35, ease: "power2.out" });
      }
    },
    walkTo(targetPct, duration = 0.7) {
      const dist = Math.abs(targetPct - this.xPct);
      this.xPct = targetPct;
      if (previewMode || dist < 0.8) {
        gsap.set(actorBingoEl, { left: `${targetPct}%` });
        return gsap.timeline();
      }
      const steps = Math.max(2, Math.round(duration / 0.2));
      const tl = gsap.timeline();
      tl.to(actorBingoEl, { left: `${targetPct}%`, duration, ease: "power1.inOut" }, 0);
      for (let i = 0; i < steps; i++) {
        const t0 = (i / steps) * duration;
        const d = duration / steps;
        tl.to(bingoImg, { y: -9, rotation: i % 2 === 0 ? -3.2 : 3.2, duration: d * 0.48 }, t0)
          .to(bingoImg, { y: 0, rotation: 0, duration: d * 0.52 }, t0 + d * 0.48);
      }
      return tl;
    },
    cheer() {
      this.setStance("cheer");
      return gsap.to(bingoImg, {
        y: -24, duration: 0.22, yoyo: true, repeat: 3, ease: "sine.inOut",
        onComplete: () => this.setStance("idle", "closed"),
      });
    },
  };

  // Independent Natural Eye-Blink & Layered Gentle Breathing
  if (!previewMode) {
    gsap.to([sunbeam1, sunbeam2], { opacity: 0.56, duration: 3.4, repeat: -1, yoyo: true, ease: "sine.inOut" });
    gsap.to(blueyFlip, { y: -2.5, duration: 1.75, repeat: -1, yoyo: true, ease: "sine.inOut" });
    gsap.to(bingoFlip, { y: -2.5, duration: 1.55, repeat: -1, yoyo: true, ease: "sine.inOut" });

    (function blinkBlueyLoop() {
      setTimeout(() => {
        if ((bluey.stance === "relaxed" || bluey.stance === "pointing") && !(AudioEngine.speaking && AudioEngine.activeSpeaker !== "bingo")) {
          bluey.blinking = true;
          bluey.renderCel();
          setTimeout(() => {
            bluey.blinking = false;
            bluey.renderCel();
            blinkBlueyLoop();
          }, 145);
        } else {
          blinkBlueyLoop();
        }
      }, 2600 + Math.random() * 2600);
    })();

    (function blinkBingoLoop() {
      setTimeout(() => {
        if (bingo.stance === "idle" && !(AudioEngine.speaking && AudioEngine.activeSpeaker !== "bluey")) {
          bingo.blinking = true;
          bingo.renderCel();
          setTimeout(() => {
            bingo.blinking = false;
            bingo.renderCel();
            blinkBingoLoop();
          }, 145);
        } else {
          blinkBingoLoop();
        }
      }, 3000 + Math.random() * 2800);
    })();
  }

  // Speaker-Aware Lip Sync
  let lipTimer = null;
  let lipIdx = 0;
  AudioEngine.onSpeakChange = (speaking, speaker) => {
    clearInterval(lipTimer);
    if (speaking) {
      lipIdx = 0;
      const updateMouth = () => {
        if (speaker === "bluey" || speaker === "both") {
          const seq = bluey.phonicsO ? ["o", "closed", "open", "o", "closed"] : ["open", "closed", "open", "open", "closed"];
          if (bluey.stance === "relaxed" || bluey.stance === "pointing") bluey.setMouth(seq[lipIdx % seq.length]);
        }
        if (speaker === "bingo" || speaker === "both") {
          // Smooth 4-stage Ludo-Studio lip progression (mid -> open -> mid -> closed!)
          const seq = bingo.phonicsO
            ? ["mid", "o", "mid", "closed", "o", "mid"]
            : ["mid", "open", "mid", "closed", "mid", "open", "mid"];
          if (bingo.stance === "idle") bingo.setMouth(seq[lipIdx % seq.length]);
        }
        lipIdx += 1;
      };
      updateMouth();
      lipTimer = setInterval(updateMouth, 145);
    } else {
      bluey.setMouth("closed");
      bingo.setMouth("closed");
    }
  };

  // ---- Interactive Balloons Controller with Tactile Squish-Stretch Physics ----
  const balloons = {
    red: { el: document.getElementById("balloon-red"), img: document.getElementById("img-red"), halo: document.getElementById("halo-red") },
    blue: { el: document.getElementById("balloon-blue"), img: document.getElementById("img-blue"), halo: document.getElementById("halo-blue") },
    yellow: { el: document.getElementById("balloon-yellow"), img: document.getElementById("img-yellow"), halo: document.getElementById("halo-yellow") },
  };

  if (!previewMode) {
    Object.values(balloons).forEach((b, idx) => {
      gsap.to(b.img, {
        y: -9, rotation: idx % 2 === 0 ? 3.5 : -3.5,
        duration: 2.0 + idx * 0.26, repeat: -1, yoyo: true, ease: "sine.inOut",
      });
    });
  }

  function squishBalloon(b, baseScale = 1) {
    if (previewMode) return;
    gsap.timeline()
      .to(b.img, { scaleX: baseScale * 1.18, scaleY: baseScale * 0.84, duration: 0.11, ease: "power2.out" })
      .to(b.img, { scaleX: baseScale * 0.94, scaleY: baseScale * 1.09, duration: 0.15, ease: "power2.out" })
      .to(b.img, { scaleX: baseScale, scaleY: baseScale, duration: 0.34, ease: "elastic.out(1, 0.45)" });
  }

  function setHalo(haloEl, on) {
    gsap.killTweensOf(haloEl);
    if (on) {
      gsap.set(haloEl, { opacity: 0.92, scale: 1 });
      if (!previewMode) gsap.to(haloEl, { scale: 1.12, duration: 0.95, repeat: -1, yoyo: true, ease: "sine.inOut" });
    } else {
      gsap.set(haloEl, { opacity: 0, scale: 1 });
    }
  }

  function showPhonicsOrb(cfg) {
    if (!cfg) { phonicsOrb.hidden = true; return; }
    phonicsOrb.hidden = false;
    phonicsOrb.textContent = cfg.letter;
    phonicsOrb.style.color = cfg.color || (cfg.letter === "b" ? "#3484d6" : "#dc3a60");
    if (!previewMode) {
      gsap.fromTo(phonicsOrb, { scale: 0.25, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.55, ease: "back.out(2.2)" });
    }
  }

  // ---- HUD & Scene Helpers ----
  function renderStepDots(currentIdx, total) {
    if (!total || total <= 1) {
      stepDotsEl.innerHTML = "";
      return;
    }
    let html = "";
    for (let i = 0; i < total; i++) {
      const cls = i < currentIdx ? "step-dot done" : i === currentIdx ? "step-dot now" : "step-dot";
      html += `<span class="${cls}"></span>`;
    }
    stepDotsEl.innerHTML = html;
  }

  function setWordPill(badgeKey, enHtml, _zhText, dotIdx = -1, dotTotal = 0) {
    wordPill.hidden = false;
    if (BADGE_SVGS[badgeKey]) wpBadge.innerHTML = BADGE_SVGS[badgeKey];
    else wpBadge.textContent = badgeKey;
    wpEn.innerHTML = enHtml;
    renderStepDots(dotIdx, dotTotal);
    wordPill.classList.remove("pop");
    void wordPill.offsetWidth;
    wordPill.classList.add("pop");
  }

  function showExpectantCue(html, pauseMs) {
    speakCue.hidden = false;
    speakCueText.innerHTML = html;
    gsap.killTweensOf(speakCueFill);
    gsap.set(speakCueFill, { width: "0%" });
    if (pauseMs && !previewMode) {
      gsap.to(speakCueFill, { width: "100%", duration: pauseMs / 1000, ease: "none" });
    }
  }

  function earnStar(n) {
    state.stars = Math.max(state.stars, n);
    document.querySelectorAll("[data-star]").forEach((el, i) => el.classList.toggle("lit", i < state.stars));
  }

  function updateJourney(actNum, pct, note) {
    document.querySelectorAll("[data-journey]").forEach((btn) => {
      const a = Number(btn.dataset.journey);
      btn.classList.toggle("active", a === actNum);
      btn.classList.toggle("done", a < actNum && actNum > 0);
    });
    progressFill.style.width = pct + "%";
    statusNote.textContent = note;
  }

  function setFan(on, instant = false) {
    state.fanOn = on;
    gsap.killTweensOf([bgWindy, propFan, fanImg]);
    const leftVal = "18.3%";
    const bottomVal = "35.8%";
    if (instant) {
      gsap.set(bgWindy, { opacity: on ? 1 : 0 });
      gsap.set(propFan, { left: leftVal, bottom: bottomVal });
    } else {
      gsap.to(bgWindy, { opacity: on ? 1 : 0, duration: 0.5, ease: "power2.out" });
      gsap.set(propFan, { left: leftVal, bottom: bottomVal });
    }
    if (on && !previewMode) gsap.to(fanImg, { rotation: 2.3, duration: 0.08, repeat: -1, yoyo: true });
    else gsap.set(fanImg, { rotation: 0 });
  }

  function setCamera(mode, instant = false) {
    bgLayer.classList.toggle("dof-soft", mode === "teach");
    bgLayer.classList.toggle("dof-light", mode === "recap");
    const map = {
      normal: { scale: 1, xPercent: 0, yPercent: 0 },
      window: { scale: 1.07, xPercent: -1.2, yPercent: 2.0 },
      teach: { scale: 1.12, xPercent: 1.5, yPercent: -2.2 },
      suspense: { scale: 1.09, xPercent: -1.8, yPercent: 2.6 },
      recap: { scale: 1.03, xPercent: 0, yPercent: 0 },
    };
    const target = map[mode] || map.normal;
    if (instant) gsap.set(cameraWorld, target);
    else gsap.to(cameraWorld, { ...target, duration: 0.78, ease: "power2.out" });
  }

  function clearAllTimers() {
    state.runToken += 1;
    clearTimeout(state.stepTimer);
    state.act1TapTarget = null;
    if (state.act1TapResolve) {
      const fn = state.act1TapResolve;
      state.act1TapResolve = null;
      fn(false);
    }
    treeShimmer.classList.remove("clickable");
    hideTapHand();
    MicListener.stopListening();
    AudioEngine.stop();
    bluey.phonicsO = false;
    bingo.phonicsO = false;
    bluey.setTurnRing(false);
    bingo.setTurnRing(false);
    bluey.listenTilt(false);
    bingo.listenTilt(false);
    gsap.killTweensOf([
      cameraWorld, sunsetWash, treeShimmer, speakCueFill,
      blueyImg, bingoImg, fanHalo,
      balloons.red.el, balloons.blue.el, balloons.yellow.el,
    ]);
    gsap.killTweensOf(actorBlueyEl, "left");
    gsap.killTweensOf(actorBingoEl, "left");
    bluey.resetTransform(true);
    gsap.set(bingoImg, { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 });
  }

  function sayLine(key, fallback, speaker = "bluey") {
    state.lastAudioKey = key;
    state.lastAudioFallback = fallback;
    state.lastAudioSpeaker = speaker;
    return AudioEngine.play(key, fallback, speaker);
  }

  // ---- ACT 0: COVER ----
  function showCover() {
    clearAllTimers();
    state.act = 0;
    setCamera("normal", true);
    setFan(false, true);
    gsap.set([sunsetWash, treeShimmer], { opacity: 0 });
    coverOverlay.hidden = false;
    recapOverlay.hidden = true;
    wordPill.hidden = true;
    speakCue.hidden = true;
    playBanner.hidden = true;
    showPhonicsOrb(null);
    popBubblesGroup.hidden = true;

    bluey.xPct = 23.5;
    bingo.xPct = 76.5;
    gsap.set(actorBlueyEl, { left: "23.5%" });
    gsap.set(actorBingoEl, { left: "76.5%" });
    bluey.face(1, true);
    bluey.setStance("pointing", "open");
    bingo.setStance("cheer");

    balloons.red.el.hidden = false;
    gsap.set(balloons.red.el, { left: "50.5%", top: "33%", opacity: 1 });
    gsap.set(balloons.red.img, { scale: 1 });
    setHalo(balloons.red.halo, false);
    balloons.blue.el.hidden = true;
    balloons.yellow.el.hidden = true;
    setHalo(fanHalo, false);

    btnPause.hidden = true;
    btnReplay.hidden = true;
    btnNext.hidden = true;
    updateJourney(0, 0, "准备开场 · 点击「开始故事」");
  }

  // ---- ACT 1: 8-BEAT KEEPY UPPY STORY MICRO-EPISODE (Tightly Connected Plot!) ----
  function startAct1(startIndex = 0) {
    clearAllTimers();
    const token = state.runToken;
    state.act = 1;
    state.paused = false;
    coverOverlay.hidden = true;
    recapOverlay.hidden = true;
    playBanner.hidden = true;
    speakCue.hidden = true;
    showPhonicsOrb(null);
    popBubblesGroup.hidden = true;
    gsap.set(sunsetWash, { opacity: 0 });

    btnPause.hidden = false;
    btnPause.innerHTML = SVG_PAUSE;
    btnReplay.hidden = false;
    btnNext.hidden = false;

    const steps = LESSON.act1Steps;
    let idx = startIndex;

    function waitForStoryTap(targetName, handX, handY, autoMs, tok) {
      return new Promise((resolve) => {
        if (tok !== state.runToken || previewMode) {
          resolve(false);
          return;
        }
        state.act1TapTarget = targetName;
        showTapHand(handX, handY);
        if (targetName === "tree") treeShimmer.classList.add("clickable");
        if (targetName === "red") setHalo(balloons.red.halo, true);
        if (targetName === "fan") setHalo(fanHalo, true);

        let doneFlag = false;
        const finish = (wasTapped) => {
          if (doneFlag) return;
          doneFlag = true;
          clearTimeout(state.stepTimer);
          state.act1TapTarget = null;
          state.act1TapResolve = null;
          treeShimmer.classList.remove("clickable");
          setHalo(balloons.red.halo, false);
          setHalo(fanHalo, false);
          hideTapHand();
          resolve(wasTapped);
        };
        state.act1TapResolve = finish;
        if (autoMs !== null) {
          state.stepTimer = setTimeout(() => finish(false), autoMs);
        }
      });
    }

    async function runStep() {
      if (token !== state.runToken) return;
      if (idx >= steps.length) {
        startAct2(0);
        return;
      }
      state.actStepIndex = idx;
      const step = steps[idx];
      const pct = 5 + Math.round((idx / steps.length) * 25);
      updateJourney(1, pct, "");
      setWordPill(step.badge, state.level === 1 ? step.enL1 : step.enL2, "", idx, steps.length);
      speakCue.hidden = true;
      hideTapHand();

      gsap.set(treeShimmer, { opacity: 0 });
      treeShimmer.classList.remove("clickable");
      setHalo(balloons.red.halo, false);
      setHalo(balloons.blue.halo, false);
      setHalo(balloons.yellow.halo, false);
      setHalo(fanHalo, false);
      bluey.crouchDown(false);
      bluey.listenTilt(false);
      bingo.listenTilt(false);
      bingo.setStance("idle", "closed");
      gsap.set(balloons.red.img, { scale: 1, x: 0 });

      if (step.id === "tree") {
        setFan(false, Boolean(previewMode));
        setCamera("window", Boolean(previewMode));
        balloons.red.el.hidden = true;
        balloons.blue.el.hidden = true;
        balloons.yellow.el.hidden = true;
        bluey.setStance("relaxed", "closed");
        bluey.walkTo(41.5, 0.85, 1);
        bingo.walkTo(64.5, 0.75);
        await wait(700, token);
        if (token !== state.runToken) return;
        bluey.setStance("pointing", "closed");
        gsap.to(treeShimmer, { opacity: 1, duration: 0.55 });
        if (previewMode === "act1_tree") { showTapHand(50, 40); return; }
        await sayLine(step.audio, step.fallbackSay, "bluey");
        if (token !== state.runToken) return;
        const tapped = await waitForStoryTap("tree", 50, 40, state.pace === "manual" ? null : 5500, token);
        if (token !== state.runToken) return;
        if (tapped) {
          AudioEngine.chord();
          spawnPopRing(48.5, 38.5, "#ffd166", 90);
          spawnConfetti(48.5, 38.5, 22);
          bluey.cheer();
          bingo.cheer();
          await wait(1100, token);
        }
      } else if (step.id === "red_balloon") {
        setFan(false, Boolean(previewMode));
        setCamera("normal", Boolean(previewMode));
        balloons.red.el.hidden = false;
        gsap.fromTo(balloons.red.el, { left: "64%", top: "15%" }, { left: "51%", top: "42%", duration: 1.35, ease: "power2.out" });
        bluey.walkTo(35.5, 0.7, 1);
        await wait(650, token);
        if (token !== state.runToken) return;
        bluey.setStance("pointing", "closed");
        if (previewMode) return;
        await sayLine(step.audio, step.fallbackSay, "bluey");
        if (token !== state.runToken) return;
        await wait(getAct1PauseMs() || 3500, token);
      } else if (step.id === "rule_no") {
        setCamera("normal", Boolean(previewMode));
        balloons.red.el.hidden = false;
        gsap.set(balloons.red.el, { left: "51%", top: "42%" });
        bluey.setStance("relaxed", "closed");
        bluey.walkTo(39, 0.55, 1);
        gsap.to(balloons.red.el, { top: "68%", duration: 1.15, ease: "sine.inOut" });
        await wait(700, token);
        if (token !== state.runToken) return;
        bluey.crouchDown(true);
        bluey.shakeNo();
        if (previewMode) return;
        await sayLine(step.audio, step.fallbackSay, "bluey");
        if (token !== state.runToken) return;
        // Let the child rescue the red balloon from touching the floor!
        await waitForStoryTap("red", 53, 66, state.pace === "manual" ? null : 5500, token);
        if (token !== state.runToken) return;
        bluey.crouchDown(false);
        bluey.jump(64, () => {
          AudioEngine.boingSfx();
          squishBalloon(balloons.red);
          spawnConfetti(51, 52, 22);
          gsap.to(balloons.red.el, { top: "30%", duration: 0.75, ease: "power2.out" });
          bingo.cheer();
        });
        await wait(1350, token);
      } else if (step.id === "up") {
        setCamera("normal", Boolean(previewMode));
        balloons.red.el.hidden = false;
        gsap.set(balloons.red.el, { left: "51%", top: "45%" });
        bluey.setStance("relaxed", "closed");
        bluey.walkTo(44, 0.6, 1);
        await wait(600, token);
        if (token !== state.runToken) return;
        if (previewMode) return;
        await sayLine(step.audio, step.fallbackSay, "bluey");
        if (token !== state.runToken) return;
        // Interactive story tap: child slaps the red balloon UP together with Bluey!
        await waitForStoryTap("red", 53, 45, state.pace === "manual" ? null : 5200, token);
        if (token !== state.runToken) return;
        bluey.jump(82, () => {
          AudioEngine.boingSfx();
          squishBalloon(balloons.red);
          spawnConfetti(51, 32, 24);
          gsap.to(balloons.red.el, { top: "19%", duration: 0.85, ease: "power2.out" });
          bingo.cheer();
        });
        await wait(1400, token);
      } else if (step.id === "down") {
        setCamera("normal", Boolean(previewMode));
        balloons.red.el.hidden = false;
        bluey.walkTo(36, 0.55, 1);
        await wait(450, token);
        if (token !== state.runToken) return;
        bluey.setStance("relaxed", "closed");
        bluey.crouchDown(true);
        gsap.timeline()
          .to(balloons.red.el, { left: "56%", top: "40%", duration: 0.9, ease: "sine.inOut" })
          .to(balloons.red.el, { left: "49%", top: "61%", duration: 1.1, ease: "sine.inOut" });
        if (previewMode) return;
        await sayLine(step.audio, step.fallbackSay, "bluey");
        if (token !== state.runToken) return;
        await wait(getAct1PauseMs() || 3500, token);
      } else if (step.id === "colors") {
        setCamera("normal", Boolean(previewMode));
        balloons.red.el.hidden = false;
        balloons.blue.el.hidden = false;
        balloons.yellow.el.hidden = false;
        gsap.set(balloons.red.el, { left: "51%", top: "42%" });
        bluey.walkTo(41, 0.55, -1);
        gsap.fromTo(balloons.blue.el, { left: "26%", top: "66%" }, { top: "37%", duration: 1.1, ease: "power2.out" });
        gsap.fromTo(balloons.yellow.el, { left: "74%", top: "66%" }, { top: "38%", duration: 1.25, ease: "power2.out" });
        setTimeout(() => { if (token === state.runToken) bluey.face(1); }, 1650);
        if (!previewMode) bingo.cheer();
        if (previewMode) return;
        await sayLine(step.audio, step.fallbackSay, "bluey");
        if (token !== state.runToken) return;
        await wait(getAct1PauseMs() || 3500, token);
      } else if (step.id === "fan") {
        setCamera("normal", Boolean(previewMode));
        balloons.blue.el.hidden = true;
        balloons.yellow.el.hidden = true;
        balloons.red.el.hidden = false;
        gsap.set(balloons.red.el, { left: "48%", top: "42%" });
        bluey.setStance("relaxed", "closed");
        bluey.walkTo(31, 0.75, -1);
        await wait(780, token);
        if (token !== state.runToken) return;
        if (previewMode) return;
        // Interactive story tap: child taps the retro turquoise fan WITH Bluey!
        await waitForStoryTap("fan", 19, 53, state.pace === "manual" ? null : 5500, token);
        if (token !== state.runToken) return;
        bluey.pressButtonLean();
        await wait(240, token);
        if (token !== state.runToken) return;
        setFan(true);
        bluey.walkTo(36.5, 0.5, 1);
        gsap.to(balloons.red.el, { left: "66%", top: "30%", duration: 1.25, ease: "power2.out" });
        bingo.walkTo(68.5, 0.8);
        bingo.cheer();
        await sayLine(step.audio, step.fallbackSay, "bluey");
        if (token !== state.runToken) return;
        await wait(1600, token);
      } else if (step.id === "cliffhanger_pop") {
        setFan(true, Boolean(previewMode));
        setCamera("suspense", Boolean(previewMode));
        balloons.blue.el.hidden = true;
        balloons.yellow.el.hidden = true;
        balloons.red.el.hidden = false;
        bluey.setStance("pointing", "open");
        bluey.walkTo(38, 0.5, 1);
        bingo.walkTo(67, 0.5);
        gsap.to(treeShimmer, { opacity: 1, duration: 0.45 });
        gsap.to(balloons.red.el, { left: "57%", top: "27%", duration: 1.1, ease: "power1.inOut" });
        if (previewMode) return;
        await wait(1150, token);
        if (token !== state.runToken) return;
        gsap.to(balloons.red.img, { x: 5, scale: 1.12, duration: 0.08, yoyo: true, repeat: -1 });
        // Interactive story climax: child taps the wobbling balloon to trigger POP!
        await waitForStoryTap("red", 59, 29, state.pace === "manual" ? null : 4200, token);
        if (token !== state.runToken) return;
        gsap.killTweensOf(balloons.red.img, "x,scale");
        AudioEngine.popSfx();
        spawnPopRing(57, 27, "#ff7096", 115);
        spawnConfetti(57, 27, 44);
        balloons.red.el.hidden = true;
        gsap.set(balloons.red.img, { x: 0, scale: 1 });
        setFan(false);
        await sayLine(step.audio, step.fallbackSay, "bluey");
        if (token !== state.runToken) return;
        await wait(1400, token);
      }

      if (token === state.runToken && !state.paused && state.pace !== "manual") {
        idx += 1;
        runStep();
      }
    }

    btnNext.onclick = () => {
      if (idx + 1 < steps.length) startAct1(idx + 1);
      else startAct2(0);
    };
    runStep();
  }

  // ---- ACT 2: 6-STEP SCAFFOLDED SINGLE-PHONEME-FIRST TURN-TAKING RELAY ----
  // Strictly Single Phoneme FIRST (/b/ -> blue·balloon; /p/ -> pop!)
  function startAct2(startIndex = 0) {
    clearAllTimers();
    const token = state.runToken;
    state.act = 2;
    state.paused = false;
    coverOverlay.hidden = true;
    recapOverlay.hidden = true;
    playBanner.hidden = true;
    popBubblesGroup.hidden = true;
    gsap.set([treeShimmer, sunsetWash], { opacity: 0 });
    setFan(false, Boolean(previewMode));
    setCamera("teach", Boolean(previewMode));

    btnPause.hidden = false;
    btnPause.innerHTML = SVG_PAUSE;
    btnReplay.hidden = false;
    btnNext.hidden = false;

    const steps = LESSON.act2Steps;
    let idx = startIndex;

    async function runTeach() {
      if (token !== state.runToken) return;
      if (idx >= steps.length) {
        startAct3(0);
        return;
      }
      state.actStepIndex = idx;
      const step = steps[idx];
      const pct = 32 + Math.round((idx / steps.length) * 30);
      updateJourney(2, pct, `第二幕 · ${step.stepTag}（${idx + 1}/${steps.length}）`);
      setWordPill(step.badge, state.level === 1 ? step.enL1 : step.enL2, step.zh, idx, steps.length);

      MicListener.stopListening();
      bluey.crouchDown(false);
      bluey.listenTilt(false);
      bingo.listenTilt(false);
      bluey.setTurnRing(false);
      bingo.setTurnRing(false);
      bluey.phonicsO = Boolean(step.isPhonicsO);
      bingo.phonicsO = Boolean(step.isPhonicsO);

      bluey.walkTo(33.5, 0.5, 1);
      bingo.walkTo(66.5, 0.5);

      balloons.yellow.el.hidden = true;
      balloons.red.el.hidden = true;
      balloons.blue.el.hidden = true;
      setHalo(balloons.red.halo, false);
      setHalo(balloons.blue.halo, false);
      setHalo(fanHalo, false);

      if (step.balloonMode === "red" || step.balloonMode === "red_fan") {
        balloons.red.el.hidden = false;
        gsap.set(balloons.red.el, { left: "50%", top: "41%", opacity: 1 });
        gsap.set(balloons.red.img, { scale: 1 });
        if (step.balloonMode === "red_fan") setHalo(fanHalo, true);
      } else if (step.balloonMode === "blue_red") {
        balloons.blue.el.hidden = false;
        balloons.red.el.hidden = false;
        gsap.set(balloons.blue.el, { left: "46.5%", top: "40%", opacity: 1 });
        gsap.set(balloons.red.el, { left: "56.5%", top: "46%", opacity: 0.85 });
        gsap.set(balloons.blue.img, { scale: 1 });
        gsap.set(balloons.red.img, { scale: 0.88 });
      }
      // Center phonics orb cleanly when practicing single /b/ or single /p/ alone!
      if (step.phonicsBubble) {
        phonicsOrb.style.left = step.balloonMode === "none" ? "50%" : "62%";
        phonicsOrb.style.top = step.balloonMode === "none" ? "38%" : "36%";
      }
      showPhonicsOrb(step.phonicsBubble);

      if (previewMode === "act2_single_p") {
        bluey.setStance("pointing", "o");
        bingo.setStance("point_bluey");
        bluey.setTurnRing(true);
        showExpectantCue(`<b>Bluey</b>`, null);
        return;
      }
      if (previewMode === "act2_listen") {
        bluey.setStance("listen");
        bingo.setStance("listen");
        bluey.setTurnRing(true);
        bingo.setTurnRing(true);
        speakCue.hidden = true;
        micDock.hidden = false;
        waveBars.forEach((b, i) => { b.style.height = `${[10, 18, 25, 28, 22, 16, 12][i]}px`; });
        return;
      }

      // 0.55s calm visual lead-in
      bluey.setStance("relaxed", "closed");
      bingo.setStance("idle", "closed");
      speakCue.hidden = true;
      await wait(550, token);
      if (token !== state.runToken) return;

      // BEAT 1: Bluey points across RIGHT at Bingo -> Bingo reads!
      bluey.setStance("point_bingo");
      bingo.setStance("idle", "closed");
      bingo.setTurnRing(true);
      showExpectantCue(`<b>1 · Bingo</b>`, null);
      gsap.fromTo(blueyImg, { x: -4 }, { x: 4, duration: 0.28, yoyo: true, repeat: 1, ease: "power2.out" });

      await sayLine("turn_bluey_to_bingo", "Bingo! Your turn!", "bluey");
      if (token !== state.runToken) return;
      await wait(260, token);
      if (token !== state.runToken) return;

      gsap.fromTo(bingoImg, { y: 0 }, { y: -12, duration: 0.24, yoyo: true, repeat: 1, ease: "sine.inOut" });
      if (step.phonicsBubble) gsap.fromTo(phonicsOrb, { scale: 1 }, { scale: 1.14, duration: 0.26, yoyo: true, repeat: 1 });
      await sayLine(step.bingoAudio, step.bingoFallback, "bingo");
      if (token !== state.runToken) return;
      await wait(580, token);
      if (token !== state.runToken) return;

      // BEAT 2: Bingo points across LEFT at Bluey -> Bluey reads!
      bingo.setTurnRing(false);
      bluey.setTurnRing(true);
      bingo.setStance("point_bluey");
      bluey.setStance("pointing", "closed");
      showExpectantCue(`<b>2 · Bluey</b>`, null);
      gsap.fromTo(bingoImg, { x: 4 }, { x: -4, duration: 0.28, yoyo: true, repeat: 1, ease: "power2.out" });

      await sayLine("bingo_to_bluey", "Bluey! Your turn!", "bingo");
      if (token !== state.runToken) return;
      await wait(260, token);
      if (token !== state.runToken) return;

      if (step.id === "teach_red") squishBalloon(balloons.red);
      else if (step.id === "teach_words_b") {
        squishBalloon(balloons.blue);
        setTimeout(() => { if (token === state.runToken) squishBalloon(balloons.red, 0.88); }, 1100);
      } else if (step.id === "teach_word_pop") {
        setTimeout(() => {
          if (token === state.runToken) {
            squishBalloon(balloons.red);
            spawnPopRing(50, 41, "#ff7096", 74);
          }
        }, 700);
      } else if (step.id === "teach_up_fan") {
        bluey.jump(46);
      }
      await sayLine(step.blueyAudio, step.blueyFallback, "bluey");
      if (token !== state.runToken) return;
      await wait(580, token);
      if (token !== state.runToken) return;

      // BEAT 3: BOTH Bluey & Bingo point straight FORWARD at the child!
      bluey.setTurnRing(true);
      bingo.setTurnRing(true);
      bluey.setStance("point_you");
      bingo.setStance("point_you");
      showExpectantCue(`<b>3 · YOU!</b>`, null);
      gsap.fromTo([blueyImg, bingoImg], { scale: 1 }, { scale: 1.05, duration: 0.26, yoyo: true, repeat: 1, ease: "back.out(2)" });

      await sayLine("turn_both_to_you", "Now you! Your turn!", "both");
      if (token !== state.runToken) return;
      await wait(200, token);
      if (token !== state.runToken) return;

      // BEAT 4: BOTH cup paws behind ears listening + truly WAIT for child!
      AudioEngine.dingDong();
      bluey.setStance("listen");
      bingo.setStance("listen");
      bluey.listenTilt(true);
      bingo.listenTilt(true);

      if (state.pace === "slow") {
        showExpectantCue(`<b>YOU!</b>`, 5000);
        const ok = await wait(5000, token);
        if (!ok || state.paused || token !== state.runToken) return;
      } else {
        speakCue.hidden = true;
        const result = await MicListener.waitForChild(step, token);
        if (token !== state.runToken || result === "cancelled") return;
        if (result === "replay") {
          runTeach();
          return;
        }
      }

      // Instant Positive Celebration!
      bluey.listenTilt(false);
      bingo.listenTilt(false);
      bluey.setTurnRing(false);
      bingo.setTurnRing(false);
      AudioEngine.chord();
      spawnConfetti(50, 38, 34);
      bluey.cheer();
      bingo.cheer();
      showExpectantCue(`<b>Yay!</b>`, null);

      await sayLine(step.praiseAudio, step.praiseFallback, "bluey");
      if (token !== state.runToken) return;
      await wait(1150, token);
      if (token !== state.runToken || state.paused) return;

      idx += 1;
      runTeach();
    }

    btnNext.onclick = () => {
      if (idx + 1 < steps.length) startAct2(idx + 1);
      else startAct3(0);
    };
    runTeach();
  }

  // ---- ACT 3: 6-STAGE PLOT-CONNECTED INTERACTIVE GAME (Ending in Blowing Up a New Balloon!) ----
  const poppedSet = new Set();
  const bubbleMeta = [
    { ch: "p", audio: "ph_p", say: "Pah!", freq: 523.25, blueyX: 40 },
    { ch: "o", audio: "ph_o", say: "Ah!", freq: 659.25, blueyX: 49 },
    { ch: "p", audio: "ph_p", say: "Pah!", freq: 783.99, blueyX: 57 },
  ];

  function startAct3(taskIndex = 0) {
    clearAllTimers();
    state.act = 3;
    state.act3Task = taskIndex;
    state.upTaps = 0;
    state.pumpTaps = 0;
    state.redTargetX = 51;
    poppedSet.clear();
    coverOverlay.hidden = true;
    recapOverlay.hidden = true;
    speakCue.hidden = true;
    playBanner.hidden = true;
    hideTapHand();
    gsap.set([treeShimmer, sunsetWash], { opacity: 0 });
    showPhonicsOrb(null);
    setCamera("normal", Boolean(previewMode));
    setFan(false, Boolean(previewMode));

    bluey.phonicsO = false;
    bingo.phonicsO = false;
    bluey.crouchDown(false);
    bluey.setStance("relaxed", "closed");
    bingo.setStance("idle", "closed");
    bluey.walkTo(34.5, 0.5, 1);
    bingo.walkTo(66.5, 0.5);

    btnPause.hidden = true;
    btnReplay.hidden = false;
    btnNext.hidden = false;
    btnNext.onclick = () => {
      if (state.act3Task < 5) startAct3(state.act3Task + 1);
      else startAct4();
    };

    Object.values(balloons).forEach((b) => {
      b.el.hidden = true;
      gsap.set(b.el, { opacity: 1 });
      gsap.set(b.img, { scale: 1, x: 0 });
      setHalo(b.halo, false);
    });
    popBubblesGroup.hidden = true;
    setHalo(fanHalo, false);

    if (taskIndex === 0) {
      updateJourney(3, 66, "");
      setWordPill("colors", `<span class="hl">red</span> balloon?`, "", 0, 6);
      balloons.red.el.hidden = false;
      balloons.blue.el.hidden = false;
      balloons.yellow.el.hidden = false;
      gsap.set(balloons.red.el, { left: "51%", top: "43%" });
      gsap.set(balloons.blue.el, { left: "28.8%", top: "39%" });
      gsap.set(balloons.yellow.el, { left: "73.2%", top: "40%" });
      setHalo(balloons.red.halo, true);
      showTapHand(53, 45);
      sayLine("act3_find_red", "Where is the red balloon? Tap the red balloon!");
    } else if (taskIndex === 1) {
      updateJourney(3, 72, "");
      setWordPill("up", `Tap it <span class="hl">up</span>!`, "", 1, 6);
      balloons.red.el.hidden = false;
      gsap.set(balloons.red.el, { left: "51%", top: "46%" });
      setHalo(balloons.red.halo, true);
      showTapHand(53, 48);
      sayLine("act3_tap_up", "Tap it up! Keep the red balloon up!");
    } else if (taskIndex === 2) {
      updateJourney(3, 78, "");
      setWordPill("/f/", `<span class="hl">f</span>an on!`, "", 2, 6);
      balloons.red.el.hidden = false;
      gsap.set(balloons.red.el, { left: "51%", top: "43%" });
      setHalo(fanHalo, true);
      showTapHand(19, 53);
      sayLine("act3_find_fan", "Now turn on the fan! Fah, fah, fan!");
    } else if (taskIndex === 3) {
      updateJourney(3, 84, "");
      setWordPill("pop", `<span class="hl">p</span>op!`, "", 3, 6);
      setFan(true, Boolean(previewMode));
      gsap.to(treeShimmer, { opacity: 1, duration: 0.4 });
      balloons.red.el.hidden = false;
      gsap.set(balloons.red.el, { left: "56%", top: "30%" });
      setHalo(balloons.red.halo, true);
      showTapHand(58, 32);
      phonicsOrb.style.left = "68%";
      phonicsOrb.style.top = "36%";
      showPhonicsOrb({ letter: "p", color: "#dc3a60" });
      bluey.phonicsO = true;
      sayLine("act3_pop_ready", "Tap the red balloon! Pah, pah, pop!");
    } else if (taskIndex === 4) {
      updateJourney(3, 90, "");
      setWordPill("/p/", `<span class="hl">p</span> · o · <span class="hl">p</span>`, "", 4, 6);
      popBubblesGroup.hidden = false;
      showTapHand(41, 41);
      bubbleBtns.forEach((b, i) => {
        b.classList.remove("done");
        if (!previewMode) gsap.fromTo(b, { scale: 0.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, delay: i * 0.08, ease: "back.out(2.2)" });
      });
      if (previewMode) {
        bluey.setStance("jump");
        bingo.setStance("cheer");
      } else {
        sayLine("act3_pop_burst", "Pop! Look! Three bubbles! Tap them!");
      }
    } else if (taskIndex === 5) {
      updateJourney(3, 96, "");
      setWordPill("pump", `New <span class="hl">red balloon</span>!`, "", 5, 6);
      balloons.red.el.hidden = false;
      gsap.set(balloons.red.el, { left: "51%", top: "54%", opacity: 1 });
      gsap.set(balloons.red.img, { scale: 0.36 });
      setHalo(balloons.red.halo, true);
      showTapHand(53, 56);
      bluey.setStance("pointing", "open");
      if (!previewMode) {
        sayLine("act3_blow_intro", "Let's blow up a new red balloon! Tap, tap, tap!");
      }
    }
  }

  // Interactive Window Tree Click (Act 1 Beat 1!)
  treeShimmer.addEventListener("click", () => {
    if (state.act === 1 && state.act1TapTarget === "tree" && state.act1TapResolve) {
      state.act1TapResolve(true);
    }
  });

  Object.entries(balloons).forEach(([colorKey, b]) => {
    b.el.addEventListener("click", () => {
      // Act 1 interactive story taps + zero-dead-click joyful balloon bounce!
      if (state.act === 1) {
        if (colorKey === "red" && state.act1TapTarget === "red" && state.act1TapResolve) {
          state.act1TapResolve(true);
          return;
        }
        squishBalloon(b);
        AudioEngine.boingSfx();
        spawnPopRing(51, 42, "#ffd166", 62);
        return;
      }
      if (state.act !== 3) return;
      hideTapHand();
      const token = state.runToken;

      if (state.act3Task === 0) {
        if (colorKey !== "red") {
          gsap.to(b.img, { x: 10, duration: 0.08, yoyo: true, repeat: 3, onComplete: () => gsap.set(b.img, { x: 0 }) });
          bluey.shakeNo();
          AudioEngine.tone(360, 0.14, "sine");
          if (colorKey === "blue") {
            setWordPill("no", `No, <span class="hl">blue</span>! Find <span class="hl">red</span>!`, "这是蓝气球哦～找找红气球！", 0, 6);
            sayLine("act3_no_blue", "No, blue balloon! Find the red balloon!");
          } else {
            setWordPill("no", `No, <span class="hl">yellow</span>! Find <span class="hl">red</span>!`, "这是黄气球哦～找找红气球！", 0, 6);
            sayLine("act3_no_yellow", "No, yellow balloon! Find the red balloon!");
          }
          return;
        }
        setHalo(balloons.red.halo, false);
        AudioEngine.chord();
        earnStar(1);
        squishBalloon(balloons.red);
        spawnConfetti(51, 42, 30);
        setWordPill("balloon", `Yes! <span class="hl">red balloon</span>!`, "答对啦！就是红气球！", 0, 6);
        bluey.walkTo(41, 0.45, 1);
        bingo.walkTo(62, 0.45);
        setTimeout(() => { if (token === state.runToken) { bluey.cheer(); bingo.cheer(); } }, 420);
        sayLine("act3_yes_red", "Yes! Red balloon!").then(() => {
          if (token === state.runToken) state.stepTimer = setTimeout(() => startAct3(1), 1300);
        });
        return;
      }

      if (state.act3Task === 1 && colorKey === "red") {
        state.upTaps += 1;
        // Balloon drifts playfully across left / center / right so Bluey really chases & leaps underneath it!
        const nextPositions = [44, 57, 51];
        const nextX = nextPositions[(state.upTaps - 1) % nextPositions.length];
        const runX = Math.max(30, Math.min(56, state.redTargetX - 4));
        bluey.walkTo(runX, 0.34, 1);
        setTimeout(() => {
          if (token !== state.runToken) return;
          bluey.jump(82, () => {
            AudioEngine.boingSfx();
            squishBalloon(balloons.red);
            spawnConfetti(state.redTargetX, 30, 16);
            state.redTargetX = nextX;
            gsap.to(balloons.red.el, {
              left: `${nextX}%`, top: "19%", duration: 0.5, ease: "power2.out",
              onComplete: () => gsap.to(balloons.red.el, { top: "48%", duration: 1.05, ease: "sine.inOut" }),
            });
          });
        }, 300);
        const remain = 3 - state.upTaps;
        setWordPill("up", `<span class="hl">Up!</span> Up! Red balloon!`, remain <= 0 ? "拍得好高呀！气球没落地！" : `真棒！再拍 ${remain} 下把它拍高高！`, 1, 6);
        sayLine("act3_up_cheer", "Up! Up! Red balloon!");
        if (state.upTaps >= 3) {
          earnStar(2);
          state.stepTimer = setTimeout(() => { if (token === state.runToken) startAct3(2); }, 2300);
        }
        return;
      }

      if (state.act3Task === 3 && colorKey === "red") {
        AudioEngine.popSfx();
        gsap.to(balloons.red.img, {
          scale: 1.32, duration: 0.14, ease: "power2.out",
          onComplete: () => {
            spawnPopRing(56, 30, "#ff7096", 120);
            spawnConfetti(56, 30, 42);
            balloons.red.el.hidden = true;
            gsap.set(balloons.red.img, { scale: 1 });
            showPhonicsOrb(null);
            setFan(false);
            bluey.cheer();
            bingo.cheer();
            startAct3(4);
          },
        });
        return;
      }

      if (state.act3Task === 5 && colorKey === "red") {
        state.pumpTaps += 1;
        const scales = [0.62, 0.86, 1.08];
        const tops = ["48%", "42%", "32%"];
        const sc = scales[Math.min(state.pumpTaps - 1, 2)];
        const tp = tops[Math.min(state.pumpTaps - 1, 2)];
        AudioEngine.inflateSfx(state.pumpTaps);
        spawnPopRing(51, 46, "#ffd166", 55 + state.pumpTaps * 18);
        gsap.to(balloons.red.el, { top: tp, duration: 0.45, ease: "power2.out" });
        gsap.to(balloons.red.img, { scale: sc, duration: 0.45, ease: "elastic.out(1, 0.45)" });

        if (state.pumpTaps < 3) {
          setWordPill("pump", `Bigger! <span class="hl">balloon</span>!`, `气球鼓起来啦！再点 ${3 - state.pumpTaps} 下吹满它！`, 5, 6);
          bluey.jump(36);
          sayLine("act3_blow_step", "Bigger! Buh, balloon!");
        } else {
          setHalo(balloons.red.halo, false);
          earnStar(3);
          AudioEngine.chord();
          spawnConfetti(51, 32, 46);
          setWordPill("balloon", `Yay! New <span class="hl">red balloon</span>!`, "全新的红气球飞起来啦！Keepy Uppy 大成功！", 5, 6);
          bluey.cheer();
          bingo.cheer();
          sayLine("act3_blow_done", "Yay! A brand new red balloon! Keepy Uppy!").then(() => {
            if (token === state.runToken) state.stepTimer = setTimeout(() => startAct4(), 1500);
          });
        }
      }
    });
  });

  propFan.addEventListener("click", () => {
    if (state.act === 1 && state.act1TapTarget === "fan" && state.act1TapResolve) {
      state.act1TapResolve(true);
      return;
    }
    if (state.act !== 3) return;
    hideTapHand();
    if (state.act3Task === 2 && !state.fanOn) {
      const token = state.runToken;
      setHalo(fanHalo, false);
      bluey.walkTo(29.5, 0.55, -1);
      setTimeout(() => {
        if (token !== state.runToken) return;
        bluey.pressButtonLean();
        setFan(true);
        AudioEngine.chord();
        setWordPill("/f/", `Yes! <span class="hl">f</span>an on! Whoosh!`, "风扇转起来啦，窗帘和气球都被吹飞咯！", 2, 6);
        gsap.to(balloons.red.el, { left: "69%", top: "29%", duration: 1.15, ease: "power2.out" });
        bingo.walkTo(70, 0.7);
        bingo.cheer();
        setTimeout(() => { if (token === state.runToken) bluey.walkTo(36.5, 0.45, 1); }, 360);
        sayLine("act3_fan_on", "Yes! Fan on! Fah, fan! Whoosh!").then(() => {
          if (token === state.runToken) state.stepTimer = setTimeout(() => startAct3(3), 1800);
        });
      }, 520);
    } else if (state.act3Task !== 2) {
      setFan(!state.fanOn);
      AudioEngine.tone(state.fanOn ? 587 : 392, 0.18);
    }
  });

  bubbleBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (state.act !== 3 || state.act3Task !== 4) return;
      hideTapHand();
      const idx = Number(btn.dataset.bubble);
      const cfg = bubbleMeta[idx];
      const token = state.runToken;
      poppedSet.add(idx);
      btn.classList.add("done");
      AudioEngine.tone(cfg.freq, 0.24, "triangle");
      spawnPopRing(40 + idx * 11, 38, "#6ec6f5", 66);
      spawnConfetti(40 + idx * 11, 38, 18);
      gsap.fromTo(btn, { scale: 1.24 }, { scale: 0.92, duration: 0.26, ease: "back.out(2)" });

      bluey.phonicsO = true;
      bluey.walkTo(cfg.blueyX, 0.35, 1);
      setTimeout(() => {
        if (token === state.runToken && poppedSet.size < 3) bluey.setStance("pointing", "o");
      }, 340);

      if (poppedSet.size >= 3) {
        setWordPill("pop", `<span class="hl">p · o · p → POP!!</span>`, "太棒啦！会拼读 pop 啦！快去吹一只新红气球！", 4, 6);
        AudioEngine.chord();
        bluey.cheer();
        bingo.cheer();
        spawnConfetti(51, 38, 42);
        sayLine("ph_pop_blend", "Pah, ah, pah! Pop! Hooray!").then(() => {
          if (token === state.runToken) state.stepTimer = setTimeout(() => startAct3(5), 1600);
        });
      } else {
        setWordPill(`/${cfg.ch}/`, `${cfg.ch} ...`, `真棒！还剩 ${3 - poppedSet.size} 个泡泡！`, 4, 6);
        sayLine(cfg.audio, cfg.say);
      }
    });
  });

  // ---- ACT 4: GOLDEN SUNSET RECAP & STICKER CEREMONY ----
  function startAct4() {
    clearAllTimers();
    state.act = 4;
    earnStar(3);
    coverOverlay.hidden = true;
    wordPill.hidden = true;
    speakCue.hidden = true;
    playBanner.hidden = true;
    recapOverlay.hidden = false;
    showPhonicsOrb(null);
    popBubblesGroup.hidden = true;
    setFan(false, Boolean(previewMode));
    setCamera("recap", Boolean(previewMode));

    bluey.walkTo(34.5, 0.5, 1);
    bingo.walkTo(66.5, 0.5);
    balloons.blue.el.hidden = true;
    balloons.yellow.el.hidden = true;
    balloons.red.el.hidden = false;
    gsap.set(balloons.red.el, { left: "51%", top: "24%", opacity: 1 });
    gsap.set(balloons.red.img, { scale: 1 });
    setHalo(balloons.red.halo, false);

    if (previewMode) {
      gsap.set(sunsetWash, { opacity: 1 });
    } else {
      gsap.to(sunsetWash, { opacity: 1, duration: 0.85 });
      AudioEngine.chord();
      spawnConfetti(50, 35, 40);
      bluey.cheer();
      bingo.cheer();
      sayLine("act4_hooray", "Hooray! You did it! Red balloon! Up! Fan! Pop!");
    }

    btnPause.hidden = true;
    btnReplay.hidden = true;
    btnNext.hidden = true;
    updateJourney(4, 100, "第四幕 · 恭喜获得红气球小勋章！点词卡随时重听");
  }

  // ---- Global UI Button Bindings ----
  document.getElementById("btn-start").addEventListener("click", () => {
    AudioEngine.unlockForSafari();
    AudioEngine.chord();
    if (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1") {
      MicListener.ensureMic();
    }
    startAct1(0);
  });

  btnReplay.addEventListener("click", () => {
    AudioEngine.unlockForSafari();
    sayLine(state.lastAudioKey, state.lastAudioFallback, state.lastAudioSpeaker);
  });

  btnPause.addEventListener("click", () => {
    state.paused = !state.paused;
    btnPause.innerHTML = state.paused ? SVG_PLAY : SVG_PAUSE;
    if (state.paused) {
      state.runToken += 1;
      clearTimeout(state.stepTimer);
      MicListener.stopListening();
      gsap.killTweensOf(speakCueFill);
      AudioEngine.stop();
      showExpectantCue("⏸", null);
    } else {
      AudioEngine.unlockForSafari();
      if (state.act === 1) startAct1(state.actStepIndex);
      else if (state.act === 2) startAct2(state.actStepIndex);
    }
  });

  document.querySelectorAll("[data-journey]").forEach((btn) =>
    btn.addEventListener("click", () => {
      AudioEngine.unlockForSafari();
      const a = Number(btn.dataset.journey);
      if (a === 1) startAct1(0);
      else if (a === 2) startAct2(0);
      else if (a === 3) startAct3(0);
      else if (a === 4) startAct4();
    })
  );

  document.querySelectorAll("[data-recap-audio]").forEach((btn) =>
    btn.addEventListener("click", () => {
      AudioEngine.unlockForSafari();
      AudioEngine.tone(659, 0.16);
      bluey.cheer();
      sayLine(btn.dataset.recapAudio, btn.dataset.recapFallback);
    })
  );

  document.getElementById("btn-replay-episode").addEventListener("click", () => startAct1(0));
  document.getElementById("btn-play-again-games").addEventListener("click", () => startAct3(0));

  document.getElementById("btn-parent-open").addEventListener("click", () => { parentBackdrop.hidden = false; });
  document.getElementById("btn-parent-close").addEventListener("click", () => { parentBackdrop.hidden = true; });
  parentBackdrop.addEventListener("click", (e) => { if (e.target === parentBackdrop) parentBackdrop.hidden = true; });

  if (btnEnableMic) {
    btnEnableMic.addEventListener("click", () => {
      AudioEngine.unlockForSafari();
      MicListener.ensureMic();
    });
  }

  document.querySelectorAll("[data-set-level]").forEach((btn) =>
    btn.addEventListener("click", () => {
      state.level = Number(btn.dataset.setLevel);
      document.querySelectorAll("[data-set-level]").forEach((b) => b.classList.toggle("active", b === btn));
    })
  );

  document.querySelectorAll("[data-set-pace]").forEach((btn) =>
    btn.addEventListener("click", () => {
      state.pace = btn.dataset.setPace;
      document.querySelectorAll("[data-set-pace]").forEach((b) => b.classList.toggle("active", b === btn));
    })
  );

  document.querySelectorAll("[data-jump-act]").forEach((btn) =>
    btn.addEventListener("click", () => {
      AudioEngine.unlockForSafari();
      parentBackdrop.hidden = true;
      const a = Number(btn.dataset.jumpAct);
      if (a === 0) showCover();
      else if (a === 1) startAct1(0);
      else if (a === 2) startAct2(0);
      else if (a === 3) startAct3(0);
      else if (a === 4) startAct4();
    })
  );

  // ---- Lock iPad Safari Rubber-Band Vertical Dragging (Allow scroll ONLY inside Parent Modal!) ----
  document.addEventListener("touchmove", (e) => {
    if (!e.target || !e.target.closest(".parent-modal")) {
      e.preventDefault();
    }
  }, { passive: false });

  // ---- Boot & Preview Hooks ----
  if (previewMode === "act1_tree") {
    startAct1(0);
  } else if (previewMode === "act1_down") {
    startAct1(4);
  } else if (previewMode === "act2_bingo_talk") {
    startAct2(0);
    bluey.setStance("point_bingo");
    bingo.setStance("idle", "open");
    bingo.setTurnRing(true);
    showExpectantCue(`<b>1 · Bingo</b>`, null);
  } else if (previewMode === "act3_fan") {
    startAct3(2);
    setFan(true, true);
    setHalo(fanHalo, false);
    hideTapHand();
    gsap.set(actorBlueyEl, { left: "36.5%" });
    bluey.face(1, true);
    bluey.setStance("pointing", "open");
    bingo.setStance("cheer");
    gsap.set(balloons.red.el, { left: "67%", top: "30%" });
    drawFX();
  } else if (previewMode === "act2_listen") {
    startAct2(3);
  } else if (previewMode === "act3_blow") {
    earnStar(2);
    startAct3(5);
  } else if (previewMode === "act4") {
    startAct4();
  } else {
    showCover();
  }
})();
