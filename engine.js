// Keepy Uppy • film playback, live invitations and the original six free-play activities.
(function () {
  const gsap = window.gsap;
  const LESSON = window.KEEPY_UPPY_LESSON;

  const params = new URLSearchParams(location.search);
  const previewMode = ["act3_fan","act3_blow","act4"].includes(params.get("preview")) ? params.get("preview") : null;

  // Preload all 20 unified foot-locked expression & gesture cels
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
        if (p && p.then) p.then(() => { if(voicePlayer.src.startsWith("data:"))voicePlayer.pause(); }).catch(() => { this.unlocked=false; });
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

        // Remain on the same voice and step on a denied play() or network interruption.
        const playFallback = () => {
          if(finished||this._resolveCurrent!==done||state.paused)return;
          const retry=()=>{
            if(finished||this._resolveCurrent!==done)return;
            if(voicePlayer.error)voicePlayer.load();
            voicePlayer.play().catch(playFallback);
          };
          offerRetry(retry,voicePlayer?.error?'↻ 重试':'▶');
        };
        if (!voicePlayer) {
          done();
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

  // ---- Live 7-Bar Rainbow Microphone Voice-Activity Detector ----
  const MicListener = {
    ready: false,
    unavailableReason: null,
    stream: null,
    analyser: null,
    dataArr: null,
    activeCancel: null,

    disabled:false,
    requestId:0,
    enableTrack(on){
      if(this.stream)for(const track of this.stream.getAudioTracks())track.enabled=on;
    },
    release(stop=true){
      this.requestId++;if(stop)this.stopListening();
      if(this.stream)this.stream.getTracks().forEach(track=>track.stop());
      if(this.source)this.source.disconnect();
      this.stream=this.source=this.analyser=null;
      this.ready=false;this.updateParentNote();
    },
    async ensureMic() {
      if(previewMode||this.disabled)return false;
      if(this.ready&&this.stream?.active)return true;
      if(!navigator.mediaDevices?.getUserMedia||!isSecureContext||location.protocol==='file:'){
        this.unavailableReason='当前地址请点「完成」。在 HTTPS 下可开启麦克风。';this.updateParentNote();return false;
      }
      const rev=++this.requestId;
      try{
        AudioEngine.initCtx();
        const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
        if(rev!==this.requestId){stream.getTracks().forEach(t=>t.stop());return false}
        this.stream=stream;
        this.source=AudioEngine.ctx.createMediaStreamSource(stream);
        this.analyser=AudioEngine.ctx.createAnalyser();this.analyser.fftSize=1024;
        this.source.connect(this.analyser);this.dataArr=new Uint8Array(this.analyser.fftSize);
        this.ready=true;this.enableTrack(here('listen')&&!state.paused);this.unavailableReason='';this.updateParentNote();return true;
      }catch{
        if(rev===this.requestId){
          this.disabled=true;this.unavailableReason='未获麦克风权限，读完后请点「完成」。';this.release(false);
        }
        return false;
      }
    },
    updateParentNote(){
      pmMicNote.textContent=this.ready?'麦克风就绪，跟读时会显示声波':this.unavailableReason||(this.disabled?'麦克风已关闭，读完后请点「完成」。':'跟读时检测声音。未授权时点「完成」。');
      btnEnableMic.textContent=this.ready?'关闭麦克风':'开启麦克风';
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
        const manual=state.pace==='manual';
        let finished=false,rafId=null;
        micDock.hidden=false;micDock.classList.add('manual');
        const cleanup=result=>{
          if(finished)return;
          finished=true;cancelAnimationFrame(rafId);
          btnChildDone.onclick=btnReplayTurn.onclick=null;
          micDock.hidden=true;micDock.classList.remove('hearing');
          this.activeCancel=null;
          this.enableTrack(false);if(!this.ready)this.requestId++;
          resolve(result);
        };
        this.activeCancel=()=>cleanup('cancelled');
        btnChildDone.onclick=()=>{if(!state.paused)cleanup('done')};
        btnReplayTurn.onclick=()=>{if(!state.paused)cleanup('replay')};
        if(!manual&&!this.disabled&&!this.ready)await this.ensureMic();
        if(finished||token!==state.runToken)return;
        this.enableTrack(!state.paused&&!manual);
        let startTs = performance.now();
        let baselineSum = 0;
        let baselineCount = 0;
        let baseline = 0.012;
        let voiceHoldMs = 0;
        let speechStarted = false;

        let lastVoiceTs = 0;
        let prevTs = startTs;

        const tick = (now) => {
          if (finished || token !== state.runToken) return;
          const dt = Math.min(80, now - prevTs);
          prevTs = now;

          if(state.paused){lastVoiceTs=now;rafId=requestAnimationFrame(tick);return}
          const hasMic=!manual&&this.ready&&this.stream?.active&&this.analyser;
          micDock.classList.toggle('manual',!hasMic);
          if(hasMic){
            this.analyser.getByteTimeDomainData(this.dataArr);
            let sumSq = 0;
            for (let i = 0; i < this.dataArr.length; i++) {
              const v = (this.dataArr[i] - 128) / 128;
              sumSq += v * v;
            }
            const rms = Math.sqrt(sumSq / this.dataArr.length);

            if (now - startTs < 140) {
              baselineSum += rms;
              baselineCount += 1;
              baseline = Math.max(0.008, Math.min(0.045, baselineSum / baselineCount));
            } else {
              const startThresh = Math.max(0.024, baseline * 2.35);
              const keepThresh = Math.max(0.017, baseline * 1.75);

              if (!speechStarted) {
                if (rms > startThresh) {
                  voiceHoldMs += dt;
                  if (voiceHoldMs >= (step.sound ? 27 : 95)) {
                    speechStarted = true;

                    lastVoiceTs = now;

                    micDock.classList.add("hearing");
                    micStatus.textContent = "听到宝宝的声音啦！真响亮，说完就撒花～";
                  }
                } else {
                  voiceHoldMs = Math.max(0, voiceHoldMs - dt * 1.4);
                }
              } else {
                if (rms > keepThresh) lastVoiceTs = now;
                if (now - lastVoiceTs >= (step.words.length>1 ? 2100 : 1450)) {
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
            speechStarted=false;voiceHoldMs=0;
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
    if(state.paused||(state.act!==3&&!confetti.length&&!popRings.length)){
      if(!state.paused)fctx.clearRect(0,0,960,540);
      if(!previewMode)requestAnimationFrame(drawFX);return;
    }
    fxTick += 0.028;
    fctx.clearRect(0, 0, 960, 540);

    if(state.act===3)for (const d of dust) {
      d.y -= d.vy;
      d.x += Math.sin(fxTick + d.ph) * 0.22;
      if (d.y < 30) d.y = 445;
      fctx.beginPath();
      fctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      fctx.fillStyle = "rgba(255, 252, 228, 0.54)";
      fctx.fill();
    }

    if (state.fanOn&&state.act===3) {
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
      else gsap.set(blueyFlip, { scaleX: dir });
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
      planWalk(this,targetPct,duration,endFace);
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
      tl.to(blueyImg, { rotation: -9, x: -8, duration: 0.22, ease: "power2.in" })
        .to(blueyImg, { rotation: 0, x: 0, scaleY: 1, duration: 0.36, ease: "elastic.out(1, 0.5)" });
      return tl;
    },
    jump(px = 78, onApex) {
      planHop(this,px,.39);
      const prevStance = this.stance === "jump" ? "relaxed" : this.stance;
      const tl = gsap.timeline();
      tl.to(blueyImg, { y: 3, duration: 0.11, ease: "power2.in" })
        .to(blueyShadow, { scale: 1.06, duration: 0.11 }, "<")
        .add(() => this.setStance("jump"))
        .to(blueyImg, { y: -px, duration: 0.28, ease: "power2.out" })
        .to(blueyShadow, { scale: 0.56, opacity: 0.15, duration: 0.26 }, "<")
        .add(() => { if (onApex) onApex(); })
        .to(blueyImg, { y: 0, duration: 0.3, ease: "power2.in" })
        .to(blueyShadow, { scale: 1.04, opacity: 1, duration: 0.3 }, "<")
        .add(() => this.setStance(prevStance, "closed"))
        .to(blueyImg, { duration: 0.09 })
        .to(blueyImg, { scaleX: 1, scaleY: 1, duration: 0.26, ease: "elastic.out(1, 0.55)" })
        .to(blueyShadow, { scale: 1, duration: 0.26 }, "<");
      return tl;
    },
    cheer() {
      planHop(this,42,.39);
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
      planWalk(this,targetPct,duration,-1);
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
      planHop(this,33,.54);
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
    if(state.act!==3&&state.act!==4)return;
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
    for(const actor of [bluey,bingo]) actor.hop=actor.travel=null;
    gsap.set(bingoImg, { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 });
  }

  function sayLine(key, fallback, speaker = "bluey") {
    state.lastAudioKey = key;
    state.lastAudioFallback = fallback;
    state.lastAudioSpeaker = speaker;
    return AudioEngine.play(key, fallback, speaker);
  }

  // ---- Same actors, same scene, one persistent Safari video element. ----
  const byId = id => document.getElementById(id);
  const Art = window.SunnyStage, P = window.Puppets, shell = document.querySelector('.app-shell');
  const film = byId('film'), resumeMedia = byId('media-resume'), buffer = byId('buffer');
  const target = byId('scene-target'), endScene = byId('end-scene');
  const rear = byId('film-bg').getContext('2d'), front = byId('film-front').getContext('2d');
  const rigs = { A:[actorBlueyEl,byId('bluey-puppet').getContext('2d')], B:[actorBingoEl,byId('bingo-puppet').getContext('2d')] };
  const images = {};
  let ready = false, clock = 0, activeFrame = 0, lastFrame = 0, role = '', voiceMark = '', pausedByDrawer = false;
  let bufferTimer, blocked = null, stepPause = null, handBack = null;
  const scene = () => LESSON.act1Steps[state.actStepIndex];
  const liveMode = () => shell.classList.contains('film-mode');
  const phase = name => { shell.dataset.phase=name; };
  const here = name => shell.dataset.phase===name;
  const valid = token => state.runToken===token;
  // The live invitation and the matching film share a rig, a camera and a timeline.
  // Set textures are local data URLs. The original cels remain a capability fallback.
  const stage3D=byId('stage-3d');
  let stageRig=null, lostRig=false, cueTime=0, frameId=null, revealTimer;
  function enableStudio(){
    if(!window.Sunny3D||!window.WebGL2RenderingContext)return;
    try{
      if(!stage3D.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'}))return;
      // Keep the interaction frame sharp across Retina, desktop and compact displays.
      // Coordinates stay in the original 1280 x 720 space used by the touch overlay.
      const display=Math.min(innerWidth,innerHeight*16/9)*Math.min(devicePixelRatio||1,2);
      const width=display>1650?1920:display>1300?1600:display>960?1280:960;
      stageRig=Sunny3D.create(stage3D,{width});
    }catch{stageRig=null}
  }
  stage3D.addEventListener('webglcontextlost',event=>{
    event.preventDefault();lostRig=true;shell.classList.remove('studio-ready');
  });
  stage3D.addEventListener('webglcontextrestored',()=>{
    lostRig=false;animateStage();
  });
  if(window.Sunny3D)Sunny3D.ready.then(()=>{enableStudio();animateStage()}).catch(()=>{});
  function renderDepth(s){
    if(!stageRig||lostRig)return false;
    try{
      s.live=true;
      stageRig.render(s);
      if(!shell.classList.contains('studio-ready'))shell.classList.add('studio-ready');
      return true;
    }catch{
      stageRig=null;shell.classList.remove('studio-ready');return false;
    }
  }
  const preloaded = Promise.all(Object.entries(Art.urls).map(([name,path])=>new Promise((resolve,reject)=>{
    const img=images[name]=new Image();
    img.onload=resolve;img.onerror=()=>reject(Error(path));img.src=path;
  }))).then(()=>{ready=true;paintLive()}).catch(()=>{
    if(!stageRig||lostRig)offerRetry(()=>location.reload(),'重新载入');
  });

  function offerRetry(fn,label='▶'){
    blocked=fn;resumeMedia.textContent=label;resumeMedia.hidden=false;
    buffer.hidden=true;clearTimeout(bufferTimer);
  }
  resumeMedia.onclick=()=>{
    const fn=blocked;blocked=null;resumeMedia.hidden=true;AudioEngine.unlockForSafari();
    if(fn)fn();
  };
  function loading(hide=false){
    clearTimeout(bufferTimer);buffer.hidden=true;
    if(!hide)bufferTimer=setTimeout(()=>{if(!blocked&&!state.paused&&here('loading'))buffer.hidden=false},650);
  }
  function paintPuppet(who,a,t){
    const [node,c]=rigs[who], grid=P.grids[who];
    const pos=(k,v)=>{if(node.style.getPropertyValue(k)!==v)node.style.setProperty(k,v)};
    pos('--track',a.x/12.8+'%');pos('--floor',(720-a.y-14*a.scale)/7.2+'%');pos('--size',grid.h*a.scale/7.2+'%');
    c.clearRect(0,0,800,870);
    P.actor(c,images,who,{...a,x:400,y:856,scale:1,lift:a.lift/a.scale},t);
  }
  function paintLive(){
    if(!liveMode()){paintFreePlay();return}
    if(here('movie')||(!ready&&!stageRig))return;
    let s;
    if(here('cover')){
      s=Art.cover(clock);s.cover=true;
    }else{
      const i=state.actStepIndex;
      s=Art.state(i,here('loading')&&handBack===null?cueTime:Art.lengths[i]-1/30);
      if(s.ball){s.ball.y+=5*Math.sin(2.4*clock);s.ball.x+=4*Math.sin(1.7*clock)}
    }
    s.t+=clock;
    if(here('echo')||here('listen')){
      if(s.block)s.block[1]-=62*P.clamp(clock/.8);
      Object.assign(s.A,{pose:role==='bingo'?'across':role==='child'?'you':role==='listen'?'listen':'idle',tilt:0,flip:false});
      Object.assign(s.B,{pose:role==='bluey'?'across':role==='child'?'you':role==='listen'?'listen':'idle',tilt:0,flip:false});
      s.A.dx=.66;s.B.dx=-.66;s.A.dy=s.B.dy=0;
      if(role==='child'||role==='listen'){
        s.A.dx=-.48;s.B.dx=.57;s.A.dy=s.B.dy=.16;
        s.A.tilt=role==='listen'?5.3:0;s.B.tilt=-s.A.tilt;
      }
      if(s.leaf)s.leaf=[639,373+8*Math.sin(clock*2)];
      if(s.ball?.size>0&&s.n!==6){
        const ease=.5-.5*Math.cos(Math.PI*P.clamp(clock/.86));
        s.ball.size+=(.55-s.ball.size)*ease;
        s.ball.y+=(239+5*Math.cos(clock*2)-s.ball.y)*ease;
      }
    }
    if(AudioEngine.speaking && !state.paused){
      const time=voicePlayer.currentTime;
      const sound=voiceMark.includes('single');
      const curve=window.Sunny3D?.voices?.[voiceMark];
      const v=curve?Art.enunciate(curve,time*30+.3):sound?(time>.097&&time<.24?.64:0):.46;
      const round=/_(blue|balloon|word_pop|single_p|you)$/.test(voiceMark);
      for(const id of ['A','B']){
        if(AudioEngine.activeSpeaker==='both'||AudioEngine.activeSpeaker===(id==='A'?'bluey':'bingo')){
          const a=s[id];
          a.mouth=v;
          a.round=round?Math.min(1,v*1.76)*.75:0;
          a.emphasis=v*.66;
          a.nod=.43*Math.sin(Math.min(1,time/.57)*Math.PI);
        }
      }
    }
    if(here('reward')||here('loading')&&handBack!==null){
      if(s.block&&scene().event==='balloon')s.block[1]-=62*(1-P.clamp((clock-handBack)/1.1));
      const u=P.clamp((clock-handBack)/1.24),jump=Math.sin(Math.PI*u);
      if(scene().event==='fan'){
        s.wind=u*1.7;s.bg=u>.52?'windy':'sunny';
        s.A.lean=4*jump;
      }else if(LESSON.targets[scene().event]){
        if(s.ball)s.ball.squish=jump*(1-u);
      }else{
        // Ease the listening prop back to its film mark while the two celebrate.
        const hold=.5+.5*Math.cos(Math.PI*P.clamp((clock-handBack)/1.05));
        if(s.ball?.size>0&&s.n!==6){
          s.ball.size+=(.55-s.ball.size)*hold;
          s.ball.y+=(239+5*Math.cos(clock*2)-s.ball.y)*hold;
        }
        if(s.leaf){
          s.leaf[0]+=(639-s.leaf[0])*hold;
          s.leaf[1]+=(373+8*Math.sin(clock*2)-s.leaf[1])*hold;
        }
        for(const a of [s.A,s.B]){
          const beat=clock-handBack-(a===s.A?0:.13);
          // Keep the landing compression and recovery, even after the feet touch down.
          Art.leap(a,beat,.58,a===s.A?53:41);
        }
      }
    }
    if(here('echo')&&(role==='bingo'||role==='bluey'))s.speaker=role;
    if(renderDepth(s)||!ready)return;
    if(s.cover){
      rear.clearRect(0,0,1280,720);front.clearRect(0,0,1280,720);
      for(const [,c] of Object.values(rigs))c.clearRect(0,0,800,870);
      return;
    }
    Art.backdrop(rear,images,s);front.clearRect(0,0,1280,720);
    paintPuppet('A',s.A,s.t);paintPuppet('B',s.B,s.t);Art.front(front,images,s);
  }
  // Extra games keep their existing touch targets and sprite fallback. For
  // the 3D stage only, reuse the filmed gait and stop before the takeoff.
  function planWalk(actor,target,duration,face){
    const heading=(face??actor.facing??-1)*.54;
    const start=actor.mark||[actor.xPct*12.8,(actor.facing??-1)*.54];
    const x=target*12.8;
    const count=Math.max(2,1+Math.ceil(Math.abs(start[0]-x)/44));
    const secs=previewMode?0:Math.max(duration,Math.min(.84,.138*count));
    const move=Math.abs(start[0]-x)>.2||Math.abs(start[1]-heading)>.01;
    actor.travel=move&&secs?{track:[start,[0,secs,x,heading,count]],at:clock,end:clock+secs}:null;
    actor.mark=[x,heading];
    actor.hop=null;
  }
  function planHop(actor,height,delay){
    const ground=actor.travel?.end??clock;
    actor.hop={height,at:Math.max(clock+delay,ground+.292*Math.sqrt(height/80)+.015)};
  }
  function paintFreePlay(){
    if(!stageRig||lostRig)return;
    const scene3=Art.state(3,0);
    scene3.t=clock;scene3.fan=true;scene3.wind=state.fanOn?1:0;
    scene3.bg=state.fanOn?'windy':'sunny';
    const bounds=cameraWorld.getBoundingClientRect();
    if(!bounds.width)return;
    const pixelX=1280/bounds.width,pixelY=720/bounds.height;
    const toys=scene3.bonus={};
    for(const [colour,{el,img}] of Object.entries(balloons)){
      if(el.hidden||el.style.opacity==='0')continue;
      const r=img.getBoundingClientRect();
      const x=(r.left+r.width*.5-bounds.left)*pixelX;
      const y=(r.top+r.height*.30-bounds.top)*pixelY;
      toys[colour]={x:640+(x-640)*.918,y:360+(y-360)*.918-13,
        size:r.width*pixelX/242,roll:0};
    }
    scene3.ball=toys.red||null;
    if(scene3.ball&&state.act3Task===1){
      // Keep the tap target over the ball when it shares the paw's depth.
      scene3.ball.x=640+(scene3.ball.x-640)*.97/.918;
      scene3.ball.depth=68;
      const radius=.114*1280/242;
      scene3.ball.squish=P.clamp((scene3.ball.size/radius-1)/.19,-.38,1);
      scene3.ball.size=radius;
      bluey.lastBall={x:scene3.ball.x,y:scene3.ball.y};
    }
    for(const [a,actor,img,scale] of [[scene3.A,bluey,blueyImg,.582],[scene3.B,bingo,bingoImg,.51]]){
      const little=actor===bingo;
      const goal=toys.red||{x:640,y:290};
      const mark=actor.mark||[actor.xPct*12.8,little?-.54:.54];
      const travel=actor.travel;
      const path=Art.footwork(travel?.track||[mark],travel?clock-travel.at:0,scale/.9*(little?.981:1));
      Object.assign(a,path,{scale});
      actor.mark=[a.x,a.heading];
      a.flip=little?a.heading>0:a.heading<0;
      a.pose=actor.stance==='pointing'?'show':'idle';
      if(actor.hop){
        Art.leap(a,clock,actor.hop.at,actor.hop.height);
        const delta=clock-actor.hop.at;
        if(actor.hop.target&&Math.abs(delta)<.74){
          a.strike={...actor.hop.target,delta};
          a.attention=1;
        }
      }
      else if(previewMode&&(actor.stance==='jump'||actor.stance==='cheer'))a.pose='jump';
      // The sprite walk has its own vertical bob and rocking. Never apply
      // that transform on top of the physical leg motion.
      a.tilt=a.walk?0:-Number(gsap.getProperty(img,'rotation'))*.65;
      a.dx=P.clamp((goal.x-a.x)*(a.flip?-1:1)/225,-1,1);
      a.dy=P.clamp((goal.y-410+a.lift)/158,-1,1);
      const speaking=AudioEngine.speaking&&[little?'bingo':'bluey','both'].includes(AudioEngine.activeSpeaker);
      const curve=speaking&&window.Sunny3D?.voices?.[state.lastAudioKey];
      a.mouth=curve?Art.enunciate(curve,voicePlayer.currentTime*30+.3):actor.mouth==='closed'?0:.9;
      a.ooo=actor.mouth==='o'&&actor.phonicsO;
    }
    renderDepth(scene3);
  }
  function liveFrame(now){
    if((!liveMode()&&!stageRig)||here('movie')){activeFrame=0;return}
    if(now-lastFrame>=31){
      if(!state.paused){clock+=Math.min(.065,(now-lastFrame)/1000);paintLive()}
      lastFrame=now;
    }
    activeFrame=requestAnimationFrame(liveFrame);
  }
  function animateStage(){
    if(!activeFrame){lastFrame=performance.now();activeFrame=requestAnimationFrame(liveFrame)}
    paintLive();
  }
  function markRole(next){
    role=next;
    bluey.setTurnRing(next==='bluey');bingo.setTurnRing(next==='bingo');
  }
  function showWord(word){
    if(!word){wordPill.hidden=true;return}
    wordPill.dataset.tone=word==='b'||word==='blue'?'blue':'red';
    setWordPill('',word,'');
  }
  function clearReveal(){
    clearTimeout(revealTimer);
    if(frameId!==null)film.cancelVideoFrameCallback?.(frameId);
    frameId=null;
  }
  function unloadStage() {
    clearReveal();
    shell.classList.remove("on-hold");clearAllTimers();loading(true);markRole('');
    if(stepPause){stepPause();stepPause=null}
    film.onloadedmetadata=film.onended=film.onplaying=film.onwaiting=film.onerror=null;film.pause();
    blocked=null;resumeMedia.hidden=true;state.paused=false;
    handBack=null;wordPill.hidden=speakCue.hidden=playBanner.hidden=target.hidden=recapOverlay.hidden=coverOverlay.hidden=endScene.hidden=true;
    popBubblesGroup.hidden=phonicsOrb.hidden=true;btnNext.hidden=true;
    btnPause.innerHTML=SVG_PAUSE;gsap.globalTimeline.resume();
    clearTimeout(state.stepTimer);
  }
  function showCover(){
    unloadStage();MicListener.release();
    state.act=0;state.actStepIndex=0;
    shell.classList.add('film-mode');phase('cover');film.classList.remove('playing');
    btnPause.hidden=btnReplay.hidden=true;coverOverlay.hidden=false;clock=0;
    animateStage();
  }
  function leaveCinema(){
    unloadStage();MicListener.release();
    shell.classList.remove('film-mode');phase('extra');film.classList.remove('playing');
    gsap.set(cameraWorld,{scale:1,xPercent:0,yPercent:0});
    for(const elem of [actorBlueyEl,actorBingoEl])elem.style.removeProperty('left');
    bluey.xPct=34.5;bingo.xPct=66.5;
    bluey.mark=bingo.mark=null;
    state.stars=0;clock=0;animateStage();
  }
  // Elapsed-time waits pause along with the media, including mid-demonstration.
  async function rest(sec,token){
    const end=clock+sec;
    while(valid(token)&&(state.paused||clock<end)){
      await new Promise(resolve=>{const id=setTimeout(resolve,42);stepPause=()=>{clearTimeout(id);resolve()}});
    }
    stepPause=null;return valid(token);
  }
  async function line(key,who,token){
    if(!await rest(0,token))return false;
    voiceMark=key;
    await sayLine(key,'',who);return valid(token);
  }
  function beginMovie(i,offset=0){
    AudioEngine.unlockForSafari();
    const keep=liveMode()&&!here('cover')&&!here('end')&&i===state.actStepIndex+1;
    const prior=handBack;
    unloadStage();shell.classList.add('film-mode');
    if(!keep){state.actStepIndex=i;clock=0}
    else handBack=prior;
    const token=state.runToken, item=LESSON.act1Steps[i];
    cueTime=Math.max(0,Math.min(item.duration-.5,offset));
    state.act=1;phase('loading');btnPause.hidden=false;btnReplay.hidden=true;
    film.classList.remove('playing');loading();animateStage();
    // A fresh URL keeps Safari from reusing a 720p byte range from the old movie.
    const url='video/'+item.id+'.mp4'+(location.protocol==='file:'?'':'?v=film6');
    // play() is issued synchronously on the initial tap, never from canplay.
    const retry=()=>{if(valid(token)) beginMovie(i,offset)};
    const attempt=()=>{
      const p=film.play();
      if(p)p.catch(e=>{
        if(!valid(token)||state.paused)return;
        if(e.name==='NotAllowedError')offerRetry(attempt);else offerRetry(retry,'↻ 重试');
      });
    };
    film.onplaying=()=>{
      if(!valid(token))return;
      if(state.paused){film.pause();return}
      loading(true);resumeMedia.hidden=true;blocked=null;
      state.actStepIndex=i;phase('movie');btnReplay.hidden=false;handBack=null;
      if(film.classList.contains('playing'))return;
      // Keep the last complete stage frame until the decoder hands a frame
      // to the compositor. Pausing immediately must not strand the curtain.
      clearReveal();
      const reveal=()=>{
        if(!valid(token)||!here('movie'))return;
        clearReveal();
        film.classList.add('playing');
      };
      if(film.requestVideoFrameCallback){
        frameId=film.requestVideoFrameCallback(reveal);
        revealTimer=setTimeout(reveal,140);
      }else reveal();
    };
    film.onwaiting=()=>{if(here('loading'))loading()};
    film.onerror=()=>{if(valid(token))offerRetry(retry,'↻ 重试')};
    film.onended=async()=>{
      if(!valid(token))return;
      if(!stageRig||lostRig)await preloaded;
      if(!valid(token)||(!ready&&(!stageRig||lostRig)))return;
      clearReveal();clock=0;phase('handoff');animateStage();
      film.classList.remove('playing');
      if(item.event==='end'){finishEpisode();return}
      if(state.pace==='watch'){beginMovie(i+1);return}
      if(LESSON.targets[item.event])offerTap();
      else startAct2();
    };
    // Select the media source at play time. The parent may have just
    // switched from a network response to a fully saved offline film.
    film.onloadedmetadata=()=>{
      if(valid(token)&&offset>0)film.currentTime=Math.min(item.duration-.5,offset);
      film.onloadedmetadata=null;
    };
    film.src=url;
    attempt();
  }
  function startAct1(index=0){beginMovie(index)}
  function offerTap(){
    const {x,y,label}=LESSON.targets[scene().event];
    phase('tap');target.style.left=x/12.8+'%';target.style.top=y/7.2+'%';
    target.setAttribute('aria-label',label);target.hidden=false;
    showTapHand((x+34)/12.8,(y+38)/7.2);btnReplay.hidden=false;
  }
  target.addEventListener('click',()=>{
    if(state.paused||!here('tap'))return;
    AudioEngine.unlockForSafari();const cfg=LESSON.targets[scene().event];
    target.hidden=true;hideTapHand();AudioEngine.boingSfx();
    spawnPopRing(cfg.x/12.8,cfg.y/7.2,'#fff5ab',88);
    celebrate(false);
  });
  async function celebrate(spoken){
    const token=state.runToken,key=scene().event;
    phase('reward');handBack=clock;markRole('');btnReplay.hidden=true;
    showWord(null);
    if(spoken){spawnConfetti(50,39,32);AudioEngine.chord()}
    if(!await rest(spoken?.48:.1,token))return;
    const phrase=state.level===2?(LESSON.act2Steps[key]||LESSON.targets[key]).plus:null;
    if(phrase||spoken){
      if(!await line(phrase||(key==='pop'?'warm_yes':'warm_yay'),phrase||key==='pop'?'bluey':'bingo',token))return;
    }
    if(await rest(spoken?.62:.29,token))beginMovie(state.actStepIndex+1);
  }
  // Reuse the existing peer relay at each conversational opening.
  async function startAct2(){
    const token=state.runToken;
    const step=LESSON.act2Steps[scene().event];
    phase('echo');state.act=2;markRole('');showWord(null);
    btnReplay.hidden=true;speakCue.hidden=true;MicListener.stopListening();
    if(!await rest(.68,token))return;
    for(const who of ['bingo','bluey']){
      const isB=who==='bingo';markRole(who);
      if(!await rest(.33,token))return;
      if(!await line(isB?'turn_bluey_to_bingo':'bingo_to_bluey',isB?'bluey':'bingo',token))return;
      if(!await rest(.37,token))return;
      for(let j=0;j<step.words.length;j++){
        // A short consonant is heard first. The letter arrives after the release.
        if(!step.sound)showWord(step.words[j]);
        if(!await line(step[who+'Audio'][j],who,token))return;
        if(step.sound)showWord(step.words[j]);
        if(!await rest(step.sound?1.02:.75,token))return;
      }
    }
    markRole('child');
    if(!await rest(.25,token)||!await line('turn_both_to_you','both',token))return;
    if(!await rest(.26,token))return;
    markRole('listen');phase('listen');
    const result=await MicListener.waitForChild(step,token);
    if(!valid(token)||result==='cancelled')return;
    if(result==='replay'){startAct2();return}
    celebrate(true);
  }
  function finishEpisode(){
    loading(true);phase('end');state.act=4;MicListener.release();markRole('');
    btnReplay.hidden=btnPause.hidden=true;endScene.hidden=false;
    spawnConfetti(50,32,32);animateStage();
  }
  function pauseStage(paused){
    if(here('cover')||here('end'))return;
    state.paused=paused;btnPause.innerHTML=paused?SVG_PLAY:SVG_PAUSE;
    if(here('listen'))MicListener.enableTrack(!paused);
    if(paused){
      film.pause();voicePlayer.pause();gsap.globalTimeline.pause();
      shell.classList.add('on-hold');loading(true);
    }else{
      shell.classList.remove('on-hold');gsap.globalTimeline.resume();AudioEngine.unlockForSafari();
      if(here('movie')||here('loading')){
        const resume=()=>film.play().catch(()=>offerRetry(resume));
        resume();
      } else if(AudioEngine._resolveCurrent){
        const resume=()=>voicePlayer.play().catch(()=>offerRetry(resume));resume();
      }
    }
  }

  // ---- ACT 3: 6-STAGE PLOT-CONNECTED INTERACTIVE GAME (Ending in Blowing Up a New Balloon!) ----
  const poppedSet = new Set();
  const bubbleMeta = [
    { ch: "p", audio: "ph_p", say: "", freq: 523.25, blueyX: 40 },
    { ch: "o", audio: "ph_o", say: "Ah!", freq: 659.25, blueyX: 49 },
    { ch: "p", audio: "ph_p", say: "", freq: 783.99, blueyX: 57 },
  ];

  function startAct3(taskIndex = 0) {
    clearAllTimers();
    state.act = 3;
    state.act3Task = taskIndex;
    state.upTaps = 0;
    state.queuedHits=0;state.tapping=false;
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
      sayLine("act3_find_fan", "Now turn on the fan! Fan!");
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
      sayLine("act3_pop_ready", "Tap the red balloon! Pop!");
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

  function playBounce(token){
    if(token!==state.runToken||!state.queuedHits)return;
    state.tapping=true;
    setHalo(balloons.red.halo,false);
    state.queuedHits--;
    const nextX=[44,57,51][state.upTaps++];
    const remain=3-state.upTaps;
    const runX=stageRig&&!lostRig?50+(state.redTargetX-50)*.97-13.8:state.redTargetX-4;
    bluey.walkTo(runX,.34,1);
    setWordPill("up",`<span class="hl">Up!</span> Up! Red balloon!`,remain?`真棒！再拍 ${remain} 下把它拍高高！`:"拍得好高呀！气球没落地！",1,6);
    sayLine("act3_up_cheer","Up! Up! Red balloon!");
    const afterFlight=()=>{
      if(token!==state.runToken)return;
      state.tapping=false;
      if(!remain){
        earnStar(2);
        state.stepTimer=setTimeout(()=>{if(token===state.runToken)startAct3(2)},350);
      }else if(state.queuedHits)playBounce(token);
      else setHalo(balloons.red.halo,true);
    };
    setTimeout(()=>{
      if(token!==state.runToken)return;
      bluey.jump(82,()=>{
        if(token!==state.runToken)return;
        AudioEngine.boingSfx();
        squishBalloon(balloons.red);
        spawnConfetti(state.redTargetX,30,16);
        state.redTargetX=nextX;
        gsap.timeline({onComplete:afterFlight})
          .to(balloons.red.el,{left:nextX+'%',top:'30%',duration:.5,ease:'power2.out'})
          .to(balloons.red.el,{top:'48%',duration:1.05,ease:'sine.inOut'});
      });
      bluey.hop.target=bluey.lastBall;
    },Math.max(300,1000*((bluey.travel?.end??clock)-clock-.04)));
  }

  Object.entries(balloons).forEach(([colorKey, b]) => {
    b.el.addEventListener("click", () => {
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
        // A second quick tap belongs to the next bounce. Never start
        // another run or kick the balloon away during a landing.
        if(state.upTaps+state.queuedHits<3){
          state.queuedHits++;
          if(!state.tapping)playBounce(token);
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
          sayLine("act3_blow_step", "A new red balloon!");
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
        sayLine("act3_fan_on", "Yes! Fan on! Fan! Whoosh!").then(() => {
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
        sayLine("ph_pop_blend", "Pop!").then(() => {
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

  // ---- Family controls. Episode and chapter bookmarks also work over file:// ----
  const entry=(()=>{
    const requested=Number(params.get('chapter'));
    let idx=Number.isInteger(requested)&&requested>=1&&requested<=4?(requested-1)*2:0;
    const sample=params.get('sample');
    if(sample==='tap')idx=3;
    if(sample==='speak')idx=2;
    if(sample==='fan')idx=4;
    const preview=['speak','tap','fan'].includes(sample);
    return {idx, offset:preview?LESSON.act1Steps[idx].duration-(idx===3?8:9):0};
  })();
  const startFromLink=()=>beginMovie(entry.idx,entry.offset);
  byId('btn-start').addEventListener('click',startFromLink);
  byId('restart-film').onclick=byId('btn-replay-episode').onclick=()=>startAct1(0);
  byId('btn-play-again-games').onclick=()=>startAct3(0);
  btnPause.onclick=()=>pauseStage(!state.paused);
  btnReplay.onclick=()=>{
    AudioEngine.unlockForSafari();
    if(here('movie')){
      const times=scene().cues.filter(t=>t<=film.currentTime-.08);
      film.currentTime=Math.max(0,(times[times.length-1]||0)-.22);
      if(state.paused)pauseStage(false);
    }else if(here('tap')&&!state.paused){
      sayLine(LESSON.targets[scene().event].hint,'','bluey');
    }else if(!liveMode()&&!state.paused)sayLine(state.lastAudioKey,state.lastAudioFallback,state.lastAudioSpeaker);
  };
  let review=0;
  document.querySelectorAll('[data-recap-audio]').forEach(btn=>btn.onclick=async()=>{
    AudioEngine.unlockForSafari();const token=state.runToken,id=++review;
    const first=btn.dataset.recapAudio;
    const more=first==='bluey_single_b'?['bluey_blue','bluey_balloon']:first==='bluey_single_p'?['bluey_word_pop']:[];
    for(const key of [first,...more]){
      if(!valid(token)||review!==id)return;
      await sayLine(key,'');if(!more.length)return;
      await new Promise(res=>setTimeout(res,850));
    }
  });
  function closeDrawer(resume=true){
    parentBackdrop.hidden=true;
    if(resume&&pausedByDrawer&&state.paused)pauseStage(false);
    pausedByDrawer=false;
  }
  byId('btn-parent-open').onclick=()=>{
    pausedByDrawer=!state.paused;pauseStage(true);
    parentBackdrop.hidden=false;byId('btn-parent-close').focus({preventScroll:true});
  };
  byId('btn-parent-close').onclick=()=>closeDrawer();
  parentBackdrop.onclick=e=>{if(e.target===parentBackdrop)closeDrawer()};
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!parentBackdrop.hidden)closeDrawer()});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&!state.paused&&!here('cover')&&!here('end'))pauseStage(true);
  });
  window.addEventListener('pagehide',()=>MicListener.release());
  btnEnableMic.onclick=async()=>{
    AudioEngine.unlockForSafari();
    if(MicListener.ready){MicListener.release(false);MicListener.disabled=true;MicListener.updateParentNote();return}
    MicListener.disabled=false;await MicListener.ensureMic();
  };
  for(const preference of ['pace','level']){
    const attr='data-set-'+preference;
    const group=[...document.querySelectorAll('['+attr+']')];
    const apply=val=>{
      if(!group.some(b=>b.getAttribute(attr)===val))return;
      state[preference]=preference==='level'?Number(val):val;
      group.forEach(other=>{const active=other.getAttribute(attr)===val;other.classList.toggle('active',active);other.setAttribute('aria-pressed',String(active))});
    };
    try{apply(localStorage.getItem('keepy-'+preference)||String(state[preference]))}catch{}
    group.forEach(btn=>btn.onclick=()=>{
      const val=btn.getAttribute(attr);apply(val);
      try{localStorage.setItem('keepy-'+preference,val)}catch{}
    });
  }
  for(const btn of document.querySelectorAll('[data-chapter]'))btn.onclick=()=>{
    closeDrawer(false);beginMovie(Number(btn.dataset.chapter));
  };
  for(const btn of document.querySelectorAll('[data-jump-act]'))btn.onclick=()=>{
    closeDrawer(false);AudioEngine.unlockForSafari();
    const jump=btn.dataset.jumpAct;review++;
    if(jump==='0')showCover();
    else{
      leaveCinema();if(jump==='3')startAct3(0);else startAct4();
    }
  };
  const download=byId('download-episode'),message=byId('download-state');
  if('serviceWorker' in navigator&&isSecureContext&&location.protocol!=='file:'){
    let received=false;
    navigator.serviceWorker.ready.then(reg=>{
      download.disabled=false;
      reg.active.postMessage({type:'check'});
      download.onclick=()=>{download.disabled=true;message.textContent='正在准备…';reg.active.postMessage({type:'save'})};
    });
    navigator.serviceWorker.addEventListener('message',e=>{
      const m=e.data||{};
      if(m.bytes)byId('save-size').textContent='约 '+Math.ceil(m.bytes/1000000)+' MB';
      if(m.type==='ready'||(m.type==='availability'&&m.ready)){
        received=true;download.disabled=true;message.textContent='全片已保存，可以离线观看';download.textContent='已保存';
      }else if(m.type==='progress'&&!received)message.textContent='已保存 '+m.count+' / '+m.total+' 段';
      else if(m.type==='failed'){message.textContent='网络或空间不足，可重试';download.disabled=false}
    });
  }else message.textContent='请在 HTTPS 站点中保存全片';
  document.addEventListener('touchmove',e=>{
    if(!e.target?.closest?.('.parent-modal'))e.preventDefault();
  },{passive:false});
  if(previewMode==='act3_fan'||previewMode==='act3_blow'||previewMode==='act4'){
    leaveCinema();
    if(previewMode==='act4')startAct4();else startAct3(previewMode==='act3_fan'?2:5);
  }else showCover();
})();
