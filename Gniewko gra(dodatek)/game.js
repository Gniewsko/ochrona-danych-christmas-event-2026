(() => {
  'use strict';

  // =========================================================================
  // KONFIGURACJA ARENY I STAŁE
  // =========================================================================
  const WORLD_W = 1280;
  const WORLD_H = 720;
  const CORE_X = WORLD_W / 2;
  const CORE_Y = WORLD_H / 2;
  const CORE_R = 44;
  const STORAGE_BEST_SCORE = 'sys_defender_best_score_v1';
  const STORAGE_BEST_WAVE = 'sys_defender_best_wave_v1';
  const STORAGE_SKIN = 'sys_defender_skin_v1';

  const ENEMY_INFO = {
    ddos: {
      name: 'DDoS / Botnet',
      icon: '▲',
      color: '#ff6b35',
      desc: 'Szybkie roje małych dronów przeciążających system i zaporę.',
      tip: 'Przed atakami DDoS chroni filtrowanie ruchu (WAF/CDN), rate-limiting i dobrze skonfigurowany firewall.'
    },
    worm: {
      name: 'Robak (Worm)',
      icon: '≈',
      color: '#46f58f',
      desc: 'Zwinny, segmentowany wirus. Po trafieniu dzieli się na dwa mini-robaki!',
      tip: 'Robaki rozprzestrzeniają się same po sieci — regularnie aktualizuj system i izoluj podatne segmenty sieci.'
    },
    trojan: {
      name: 'Koń Trojański',
      icon: '□',
      color: '#ff3e6c',
      desc: 'Podszywa się pod bezpieczną aktualizację UPD.EXE. Ujawnia się z bliska lub po trafieniu!',
      tip: 'Nigdy nie uruchamiaj podejrzanych instalatorów i zawsze weryfikuj sumy kontrolne / podpisy cyfrowe plików.'
    },
    phishing: {
      name: 'Phishing (Haczyk)',
      icon: '✉',
      color: '#ffd147',
      desc: 'Krąży z daleka i strzela fałszywymi linkami w stronę informatyka.',
      tip: 'Sprawdzaj domenę nadawcy, nie klikaj pilnych linków i korzystaj z menedżera haseł oraz 2FA.'
    },
    spyware: {
      name: 'Spyware (Szpieg)',
      icon: '◉',
      color: '#a38bff',
      desc: 'Cyber-oko śledzące każdy ruch i wysyłające szybkie wiązki szpiegujące.',
      tip: 'Minimalizuj uprawnienia aplikacji, sprawdzaj procesy w tle i korzystaj z szyfrowanych połączeń TLS/VPN.'
    },
    ransomware: {
      name: 'Ransomware (Szyfrator)',
      icon: '⛨',
      color: '#d95bff',
      desc: 'Opancerzony kłódko-wirus idący wprost na Bazę Danych. Zadaje duże straty integralności.',
      tip: 'Najlepszą obroną przed ransomware są offline’owe kopie zapasowe według zasady 3-2-1 oraz zasada najmniejszych uprawnień.'
    },
    boss: {
      name: 'Zero-Day Rootkit (BOSS)',
      icon: '✦',
      color: '#ff3366',
      desc: 'Pojawia się co 3. falę. Fazy ataku: spirala pocisków, salwy celowane i zrzuty botnetu.',
      tip: 'Luki Zero-Day wymagają obrony warstwowej (Defense in Depth), monitorowania anomalii i szybkiego reagowania na incydenty.'
    }
  };

  const POWERUP_INFO = {
    backup: { name: 'Backup 3-2-1', icon: '✚', color: '#38f29c', desc: 'Przywraca +25% Bazy Danych i +24 HP informatyka.' },
    aes: { name: 'Tarcza AES-256', icon: '⬡', color: '#00e8ff', desc: '8 s bariery wokół Ciebie i Bazy — odbija wrogie pociski!' },
    antivirus: { name: 'Antywirus PRO', icon: '⚡', color: '#ffbe3b', desc: '9 s potrójnego, szybkostrzelnego blastera „piu piu”!' },
    twofa: { name: 'Dron 2FA', icon: '◈', color: '#5effb8', desc: '11 s dodatkowej wieżyczki krążącej wokół Ciebie.' },
    emp: { name: 'Firewall EMP', icon: '◎', color: '#63d6ff', desc: 'Natychmiast odpala falę uderzeniową i resetuje E / PPM.' },
    overclock: { name: 'OVERCLOCK!', icon: '🔥', color: '#ff4fa3', desc: '6 s szaleństwa: mega szybkostrzelność, prędkość i tęczowe strzały!' },
    nova: { name: 'NOVA LASER', icon: '═', color: '#ff8a3d', desc: '5.5 s potężnych przebijających wiązek tnących całe fale!' },
    freeze: { name: 'ZERO-FREEZE', icon: '❄', color: '#8be9ff', desc: '5 s zamraża wszystkie wirusy i spowalnia ich pociski!' },
    jackpot: { name: 'ZŁOTY PAKIET', icon: '★', color: '#ffe066', desc: 'Deszcz 14 kryształów XP + 500 pkt + fajerwerki!' }
  };

  const UPGRADE_POOL = [
    { id: 'firerate', name: 'Podkręcony Blaster', icon: '⚡', color: '#ffbe3b', max: 6, desc: '+22% szybkostrzelności „piu piu”.' },
    { id: 'damage', name: 'Kwantowy Rdzeń', icon: '◆', color: '#ff5b83', max: 6, desc: '+28% obrażeń każdego pocisku.' },
    { id: 'multishot', name: 'Rozszczepienie Wiązki', icon: '⫶', color: '#00f6ff', max: 4, desc: '+1 dodatkowy równoległy / kątowy laser!' },
    { id: 'pierce', name: 'Przebicie Pakietu', icon: '➤', color: '#7ff4ff', max: 4, desc: 'Pociski przebijają przez +1 kolejnego wirusa.' },
    { id: 'bounce', name: 'Rykoszet Firewalla', icon: '↻', color: '#a38bff', max: 3, desc: 'Pociski odbijają się od krawędzi areny (+1 odbicie).' },
    { id: 'crit', name: 'Krytyczny Exploit', icon: '✦', color: '#ffe066', max: 5, desc: '+14% szansy na KRYT (×2.2 obrażeń + wybuch!).' },
    { id: 'drone', name: 'Współprocesor 2FA', icon: '◈', color: '#38f29c', max: 3, desc: 'Stały dron obronny strzelający obok Ciebie (max 3!).' },
    { id: 'magnet', name: 'Magnes Danych', icon: '🧲', color: '#5effb8', max: 4, desc: '+55% zasięgu zbierania kryształów XP i dropów.' },
    { id: 'speed', name: 'Turbo VPN', icon: '»', color: '#47b8ff', max: 4, desc: '+14% prędkości ruchu i -18% cooldownu Dash.' },
    { id: 'armor', name: 'Pancerz Systemu', icon: '⛨', color: '#2df09c', max: 5, desc: '+25 Max HP, leczenie +35 HP i +15% Bazy Danych.' },
    { id: 'emp', name: 'Przeciążenie EMP', icon: '◎', color: '#ff4fa3', max: 4, desc: '-20% cooldownu E/PPM, +60 zasięgu i +35 dmg.' }
  ];

  const WAVE_TIPS = [
    'Zasada 3-2-1: 3 kopie danych, 2 różne nośniki, 1 kopia poza siedzibą.',
    'Silne hasło + 2FA (FIDO2/TOTP) blokuje większość prób przejęcia konta.',
    'Nie ufaj załącznikom „FAKTURA_PILNE.exe” — sprawdzaj rozszerzenia i nadawcę.',
    'Aktualizacje systemu łatają krytyczne luki zanim wykorzystają je robaki.',
    'Szyfruj dane w spoczynku (AES-256) i w transmisji (TLS 1.3).',
    'Firewall filtruje nieautoryzowany ruch — używaj E / PPM, gdy robi się gorąco!',
    'Zasada najmniejszych uprawnień ogranicza zasięg ewentualnego ransomware.'
  ];

  const HYPE_CALLOUTS = ['PIU PIU MAX!', 'MASAKRA!', 'ZERO LITOŚCI!', 'LEGENDARNY ADMIN!', 'CZYSZCZENIE!', 'GODLIKE!'];

  // =========================================================================
  // PERSONALIZACJA SKINA (WARSZTAT)
  // =========================================================================
  const SKIN_DEFAULT = {
    suit: '#1163a8',
    visor: '#00f6ff',
    laser: '#00f6ff',
    hat: 'classic',
    eyes: 'goggles',
    weapon: 'blaster',
    trail: 'bits'
  };

  const SKIN_OPTIONS = {
    suitSwatches: ['#1163a8', '#15803d', '#9f1239', '#6d28d9', '#d97706', '#0f766e', '#1f2937', '#db2777'],
    visorSwatches: ['#00f6ff', '#38f29c', '#ff4fa3', '#ffe066', '#bd63ff', '#ff5b5b', '#ffffff'],
    laserSwatches: ['#00f6ff', '#ffda59', '#ff4fa3', '#38f29c', '#c084fc', '#ff5252', '#ff8c24'],
    hats: [
      { id: 'classic', label: 'Admin' },
      { id: 'hoodie', label: 'Kaptur' },
      { id: 'cap', label: 'Czapka' },
      { id: 'cat', label: 'Kocie RGB' },
      { id: 'crown', label: 'Korona' },
      { id: 'helmet', label: 'Cyber-Kask' }
    ],
    eyes: [
      { id: 'goggles', label: 'Gogle' },
      { id: 'retro', label: 'Okulary' },
      { id: 'laser', label: 'Laserowe' },
      { id: 'glitch', label: 'Glitch' }
    ],
    weapons: [
      { id: 'blaster', label: 'Pistolet' },
      { id: 'twin', label: 'Dwulufowy' },
      { id: 'cannon', label: 'Plazma' },
      { id: 'wand', label: 'Różdżka' }
    ],
    trails: [
      { id: 'none', label: 'Brak' },
      { id: 'bits', label: 'Bity 0/1' },
      { id: 'sparks', label: 'Iskry' },
      { id: 'rainbow', label: 'RGB' },
      { id: 'matrix', label: 'Matrix' }
    ],
    presets: [
      { name: 'Cyber Admin', skin: { suit: '#1163a8', visor: '#00f6ff', laser: '#00f6ff', hat: 'classic', eyes: 'goggles', weapon: 'blaster', trail: 'bits' } },
      { name: 'Czerwony Haker', skin: { suit: '#1f2937', visor: '#ff5b5b', laser: '#ff5252', hat: 'hoodie', eyes: 'glitch', weapon: 'twin', trail: 'sparks' } },
      { name: 'Matrix Ninja', skin: { suit: '#0d3b26', visor: '#38f29c', laser: '#38f29c', hat: 'hoodie', eyes: 'retro', weapon: 'blaster', trail: 'matrix' } },
      { name: 'Złoty Boss', skin: { suit: '#9f1239', visor: '#ffe066', laser: '#ffda59', hat: 'crown', eyes: 'laser', weapon: 'cannon', trail: 'sparks' } },
      { name: 'Neon Gamer', skin: { suit: '#6d28d9', visor: '#ff4fa3', laser: '#ff4fa3', hat: 'cat', eyes: 'goggles', weapon: 'wand', trail: 'rainbow' } },
      { name: 'Cyber-Rycerz', skin: { suit: '#0f766e', visor: '#00f6ff', laser: '#c084fc', hat: 'helmet', eyes: 'laser', weapon: 'cannon', trail: 'rainbow' } }
    ]
  };

  function loadSkin() {
    try {
      const raw = localStorage.getItem(STORAGE_SKIN);
      if (!raw) return { ...SKIN_DEFAULT };
      const parsed = JSON.parse(raw);
      return { ...SKIN_DEFAULT, ...parsed };
    } catch (_) {
      return { ...SKIN_DEFAULT };
    }
  }

  let skin = loadSkin();

  function saveSkin() {
    try {
      localStorage.setItem(STORAGE_SKIN, JSON.stringify(skin));
    } catch (_) {}
  }

  // =========================================================================
  // DOM REFERENCJE
  // =========================================================================
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const previewCanvas = document.getElementById('skin-preview-canvas');
  const pCtx = previewCanvas ? previewCanvas.getContext('2d') : null;

  // Zgodność ze starszymi przeglądarkami (brak roundRect)
  if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
      const rad = Math.min(typeof r === 'number' ? r : 0, Math.abs(w) / 2, Math.abs(h) / 2);
      this.moveTo(x + rad, y);
      this.arcTo(x + w, y, x + w, y + h, rad);
      this.arcTo(x + w, y + h, x, y + h, rad);
      this.arcTo(x, y + h, x, y, rad);
      this.arcTo(x, y, x + w, y, rad);
      this.closePath();
      return this;
    };
  }

  const ui = {
    hud: document.getElementById('hud'),
    lvl: document.getElementById('hud-lvl'),
    hpBar: document.getElementById('hud-hp-bar'),
    hpText: document.getElementById('hud-hp-text'),
    xpBar: document.getElementById('hud-xp-bar'),
    xpText: document.getElementById('hud-xp-text'),
    dbBar: document.getElementById('hud-db-bar'),
    dbText: document.getElementById('hud-db-text'),
    wave: document.getElementById('hud-wave'),
    score: document.getElementById('hud-score'),
    combo: document.getElementById('hud-combo'),
    overdrive: document.getElementById('hud-overdrive'),
    bossWrap: document.getElementById('hud-boss-wrap'),
    bossName: document.getElementById('hud-boss-name'),
    bossBar: document.getElementById('hud-boss-bar'),
    abDash: document.getElementById('ab-dash'),
    abEmp: document.getElementById('ab-emp'),
    btnHudSkin: document.getElementById('btn-hud-skin'),
    btnAutoAim: document.getElementById('btn-autoaim'),
    autoAimState: document.getElementById('autoaim-state'),
    btnMute: document.getElementById('btn-mute'),
    btnPause: document.getElementById('btn-pause'),
    activeBuffs: document.getElementById('active-buffs'),
    activeUpgrades: document.getElementById('active-upgrades'),
    waveBanner: document.getElementById('wave-banner'),
    waveBannerTitle: document.getElementById('wave-banner-title'),
    waveBannerSub: document.getElementById('wave-banner-sub'),

    screenStart: document.getElementById('screen-start'),
    screenSkin: document.getElementById('screen-skin'),
    screenLevelUp: document.getElementById('screen-levelup'),
    screenBestiary: document.getElementById('screen-bestiary'),
    screenPause: document.getElementById('screen-pause'),
    screenGameOver: document.getElementById('screen-gameover'),

    levelUpNum: document.getElementById('levelup-num'),
    levelUpCards: document.getElementById('levelup-cards'),

    startBest: document.getElementById('start-best'),
    startBestWave: document.getElementById('start-best-wave'),
    goReasonTag: document.getElementById('gameover-reason-tag'),
    goSummary: document.getElementById('gameover-summary'),
    goScore: document.getElementById('go-score'),
    goBest: document.getElementById('go-best'),
    goWave: document.getElementById('go-wave'),
    goKills: document.getElementById('go-kills'),
    goCombo: document.getElementById('go-combo'),
    goAcc: document.getElementById('go-acc'),
    goTip: document.getElementById('go-tip'),

    bestiaryEnemies: document.getElementById('bestiary-enemies'),
    bestiaryPowerups: document.getElementById('bestiary-powerups'),

    // Warsztat skina
    colorSuit: document.getElementById('skin-color-suit'),
    colorVisor: document.getElementById('skin-color-visor'),
    colorLaser: document.getElementById('skin-color-laser'),
    swatchesSuit: document.getElementById('swatches-suit'),
    swatchesVisor: document.getElementById('swatches-visor'),
    swatchesLaser: document.getElementById('swatches-laser'),
    optsHat: document.getElementById('opts-hat'),
    optsEyes: document.getElementById('opts-eyes'),
    optsWeapon: document.getElementById('opts-weapon'),
    optsTrail: document.getElementById('opts-trail'),
    skinPresets: document.getElementById('skin-presets'),

    // Przyciski
    btnStart: document.getElementById('btn-start'),
    btnSkin: document.getElementById('btn-skin'),
    btnCloseSkin: document.getElementById('btn-close-skin'),
    btnSkinRandom: document.getElementById('btn-skin-random'),
    btnSkinSave: document.getElementById('btn-skin-save'),
    btnBestiary: document.getElementById('btn-bestiary'),
    btnCloseBestiary: document.getElementById('btn-close-bestiary'),
    btnResume: document.getElementById('btn-resume'),
    btnPauseSkin: document.getElementById('btn-pause-skin'),
    btnPauseBestiary: document.getElementById('btn-pause-bestiary'),
    btnRestartPause: document.getElementById('btn-restart-pause'),
    btnMenuPause: document.getElementById('btn-menu-pause'),
    btnRetry: document.getElementById('btn-retry'),
    btnGoSkin: document.getElementById('btn-go-skin'),
    btnMenuGo: document.getElementById('btn-menu-go')
  };

  // =========================================================================
  // PROCEDURALNE EFEKTY DŹWIĘKOWE (Web Audio API — zero plików!)
  // =========================================================================
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.drive = null;
      this.reverb = null;
      this.noiseBuf = null;
      this.rumbleBuf = null;
      this.muted = false;
      this.lastShotAt = 0;
      this.lastVocalShotAt = 0;
      this.lastDeathAt = 0;
      this.lastXpAt = 0;
      this.xpStreak = 0;
      this.shotCount = 0;
      this.deathEnds = [];
    }

    unlock() {
      if (this.muted) return;
      try {
        if (!this.ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          this.ctx = new AC();
          // Kompresor chroniący przed przesterem przy masowych wybuchach
          const comp = this.ctx.createDynamicsCompressor();
          comp.threshold.value = -16;
          comp.knee.value = 18;
          comp.ratio.value = 6;
          comp.attack.value = 0.004;
          comp.release.value = 0.14;
          const gain = this.ctx.createGain();
          gain.gain.value = 0.96;
          comp.connect(gain);
          gain.connect(this.ctx.destination);
          this.master = comp;

          // Ciepłe analogowe nasycenie (ciężki przester artyleryjski!)
          const shaper = this.ctx.createWaveShaper();
          const curve = new Float32Array(1024);
          for (let i = 0; i < 1024; i++) {
            const x = (i * 2) / 1024 - 1;
            curve[i] = Math.tanh(x * 3.1);
          }
          shaper.curve = curve;
          shaper.oversample = '2x';
          const driveGain = this.ctx.createGain();
          driveGain.gain.value = 0.9;
          shaper.connect(driveGain);
          driveGain.connect(this.master);
          this.drive = shaper;

          // Echo / pogłos hali stalowej (ConvolverNode — zero zewnętrznych plików!)
          try {
            const revLen = Math.floor(this.ctx.sampleRate * 1.45);
            const revBuf = this.ctx.createBuffer(2, revLen, this.ctx.sampleRate);
            for (let ch = 0; ch < 2; ch++) {
              const rd = revBuf.getChannelData(ch);
              let last = 0;
              for (let i = 0; i < revLen; i++) {
                const env = Math.pow(1 - i / revLen, 2.35);
                const white = Math.random() * 2 - 1;
                last = last * 0.72 + white * 0.28;
                rd[i] = last * env;
              }
            }
            const conv = this.ctx.createConvolver();
            conv.buffer = revBuf;
            const revGain = this.ctx.createGain();
            revGain.gain.value = 0.42;
            conv.connect(revGain);
            revGain.connect(this.master);
            this.reverb = conv;
          } catch (_) {
            this.reverb = null;
          }

          // Wspólny bufor szumu białego (trzask wystrzału, P!, wydechy)
          const len = Math.floor(this.ctx.sampleRate * 1.6);
          this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
          const data = this.noiseBuf.getChannelData(0);
          for (let i = 0; i < len; i++) {
            data[i] = Math.random() * 2 - 1;
          }

          // Ciężki szum brązowy (niski dudniący huk artylerii!)
          const rLen = Math.floor(this.ctx.sampleRate * 1.8);
          this.rumbleBuf = this.ctx.createBuffer(1, rLen, this.ctx.sampleRate);
          const rData = this.rumbleBuf.getChannelData(0);
          let lastR = 0;
          for (let i = 0; i < rLen; i++) {
            lastR = (lastR + 0.04 * (Math.random() * 2 - 1)) / 1.04;
            rData[i] = Math.max(-1, Math.min(1, lastR * 3.4));
          }
        }
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
      } catch (_) {}
    }

    toggleMute() {
      this.muted = !this.muted;
      return this.muted;
    }

    _out(heavy = false) {
      if (heavy && this.drive) return this.drive;
      return this.master || (this.ctx && this.ctx.destination);
    }

    _tone(freqStart, freqEnd, duration, type = 'triangle', gainPeak = 0.08, delay = 0, heavy = false) {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      try {
        const t = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(Math.max(30, freqStart), t);
        if (freqEnd !== freqStart) {
          osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), t + duration);
        }
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(gainPeak, t + 0.007);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
        osc.connect(gain);
        gain.connect(this._out(heavy));
        osc.start(t);
        osc.stop(t + duration + 0.015);
      } catch (_) {}
    }

    // Mosiężny, gruby strzał (podwójny detuned sawtooth przez filtr dolnoprzepustowy!)
    _brassBlast(startFreq, endFreq, duration, gainPeak = 0.19, delay = 0) {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      try {
        const t = this.ctx.currentTime + delay;
        const oscA = this.ctx.createOscillator();
        const oscB = this.ctx.createOscillator();
        oscA.type = 'sawtooth';
        oscB.type = 'sawtooth';
        oscA.frequency.setValueAtTime(Math.max(40, startFreq), t);
        oscA.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t + duration);
        oscB.frequency.setValueAtTime(Math.max(40, startFreq * 1.016), t);
        oscB.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq * 0.992), t + duration);

        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.Q.setValueAtTime(3.6, t);
        lp.frequency.setValueAtTime(Math.min(4800, startFreq * 6.5), t);
        lp.frequency.exponentialRampToValueAtTime(210, t + duration);

        const env = this.ctx.createGain();
        env.gain.setValueAtTime(0.0001, t);
        env.gain.linearRampToValueAtTime(gainPeak, t + 0.006);
        env.gain.exponentialRampToValueAtTime(0.0001, t + duration);

        oscA.connect(lp);
        oscB.connect(lp);
        lp.connect(env);
        env.connect(this._out(true));
        oscA.start(t); oscB.start(t);
        oscA.stop(t + duration + 0.02); oscB.stop(t + duration + 0.02);
      } catch (_) {}
    }

    _noiseSweep(startFreq, endFreq, duration, q = 1.6, gainPeak = 0.08, delay = 0, heavy = false) {
      if (this.muted || !this.ctx || this.ctx.state !== 'running' || !this.noiseBuf) return;
      try {
        const t = this.ctx.currentTime + delay;
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuf;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.Q.setValueAtTime(q, t);
        filter.frequency.setValueAtTime(Math.max(80, startFreq), t);
        filter.frequency.exponentialRampToValueAtTime(Math.max(80, endFreq), t + duration);
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(gainPeak, t + Math.min(0.025, duration * 0.25));
        gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(this._out(heavy));
        src.start(t, Math.random() * 0.4, duration + 0.02);
        src.stop(t + duration + 0.03);
      } catch (_) {}
    }

    // Formantowy krzyk wokalny (np. "PIU!", "AAGH!", "NOOOO!")
    _formantVoice(opts) {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      try {
        const {
          delay = 0, duration = 0.16,
          pStart = 600, pPeak = null, pEnd = 220,
          f1Start = 350, f1End = 310,
          f2Start = 2200, f2End = 780,
          q = 6.5, gainPeak = 0.11,
          vibratoHz = 0, vibratoDepth = 0,
          onDone = null
        } = opts;
        const t = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(Math.max(45, pStart), t);
        if (pPeak) {
          osc.frequency.exponentialRampToValueAtTime(Math.max(45, pPeak), t + duration * 0.22);
        }
        osc.frequency.exponentialRampToValueAtTime(Math.max(45, pEnd), t + duration);

        // Opcjonalne drżenie głosu (dramatyczne ostatnie tchnienie!)
        let lfo = null;
        if (vibratoHz > 0 && vibratoDepth > 0) {
          lfo = this.ctx.createOscillator();
          const lfoGain = this.ctx.createGain();
          lfo.frequency.setValueAtTime(vibratoHz, t);
          lfoGain.gain.setValueAtTime(vibratoDepth, t);
          lfo.connect(lfoGain);
          lfoGain.connect(osc.frequency);
          lfo.start(t);
          lfo.stop(t + duration + 0.03);
        }

        const f1 = this.ctx.createBiquadFilter();
        f1.type = 'bandpass';
        f1.Q.setValueAtTime(q, t);
        f1.frequency.setValueAtTime(Math.max(120, f1Start), t);
        f1.frequency.exponentialRampToValueAtTime(Math.max(120, f1End), t + duration);

        const f2 = this.ctx.createBiquadFilter();
        f2.type = 'bandpass';
        f2.Q.setValueAtTime(q * 0.9, t);
        f2.frequency.setValueAtTime(Math.max(200, f2Start), t);
        f2.frequency.exponentialRampToValueAtTime(Math.max(200, f2End), t + duration);

        const g1 = this.ctx.createGain();
        g1.gain.value = 0.72;
        const g2 = this.ctx.createGain();
        g2.gain.value = 0.55;

        const env = this.ctx.createGain();
        env.gain.setValueAtTime(0.0001, t);
        env.gain.linearRampToValueAtTime(gainPeak, t + Math.min(0.018, duration * 0.14));
        env.gain.exponentialRampToValueAtTime(0.0001, t + duration);

        osc.connect(f1); osc.connect(f2);
        f1.connect(g1); f2.connect(g2);
        g1.connect(env); g2.connect(env);
        env.connect(this._out(opts.heavy));

        osc.start(t);
        osc.stop(t + duration + 0.03);
        if (onDone) osc.onended = onDone;
      } catch (_) {}
    }

    shoot(upgraded = false, overclock = false) {
      const now = performance.now();
      const minGap = overclock ? 72 : 98;
      if (now - this.lastShotAt < minGap) {
        // Szybki ogień w Overclock: mniejsze basowe uderzenie, zero piskliwego szumu
        if (now - this.lastShotAt >= 45) {
          this._tone(110, 32, 0.1, 'sine', 0.16, 0, true);
        }
        return;
      }
      this.lastShotAt = now;
      this.shotCount += 1;
      const jitter = 0.9 + Math.random() * 0.2;
      const heavyGun = skin.weapon === 'cannon';
      const power = overclock ? 1.18 : heavyGun ? 1.15 : upgraded ? 1.06 : 1;

      try {
        const t = this.ctx && this.ctx.state === 'running' ? this.ctx.currentTime : -1;
        if (t < 0 || this.muted) return;

        // 1. SEJSMICZNY SUB-BAS (kopnięcie działa 155 mm!)
        const subA = this.ctx.createOscillator();
        const subAG = this.ctx.createGain();
        subA.type = 'sine';
        subA.frequency.setValueAtTime((heavyGun ? 128 : 146) * jitter, t);
        subA.frequency.exponentialRampToValueAtTime(24, t + (heavyGun ? 0.32 : 0.26));
        subAG.gain.setValueAtTime(0.0001, t);
        subAG.gain.linearRampToValueAtTime(Math.min(0.55, 0.44 * power), t + 0.006);
        subAG.gain.exponentialRampToValueAtTime(0.0001, t + (heavyGun ? 0.36 : 0.3));
        subA.connect(subAG);
        subAG.connect(this._out(true));
        subA.start(t); subA.stop(t + 0.39);

        // Drugi niski korpus (słyszalny też na małych głośnikach laptopa!)
        const subB = this.ctx.createOscillator();
        const subBG = this.ctx.createGain();
        subB.type = 'triangle';
        subB.frequency.setValueAtTime((heavyGun ? 210 : 240) * jitter, t);
        subB.frequency.exponentialRampToValueAtTime(42, t + 0.16);
        subBG.gain.setValueAtTime(0.0001, t);
        subBG.gain.linearRampToValueAtTime(Math.min(0.36, 0.28 * power), t + 0.004);
        subBG.gain.exponentialRampToValueAtTime(0.0001, t + 0.19);
        subB.connect(subBG);
        subBG.connect(this._out(true));
        subB.start(t); subB.stop(t + 0.21);

        // 2. POTĘŻNY HUK PROCHOWY + TOCZĄCY SIĘ GRZMOT (brązowy szum przez LP!)
        if (this.rumbleBuf) {
          const rSrc = this.ctx.createBufferSource();
          rSrc.buffer = this.rumbleBuf;
          const rLp = this.ctx.createBiquadFilter();
          rLp.type = 'lowpass';
          rLp.Q.setValueAtTime(1.4, t);
          rLp.frequency.setValueAtTime((heavyGun ? 680 : 820) * jitter, t);
          rLp.frequency.exponentialRampToValueAtTime(62, t + (heavyGun ? 0.52 : 0.42));
          const rGain = this.ctx.createGain();
          rGain.gain.setValueAtTime(0.0001, t);
          rGain.gain.linearRampToValueAtTime(Math.min(0.65, 0.52 * power), t + 0.005);
          rGain.gain.exponentialRampToValueAtTime(0.0001, t + (heavyGun ? 0.58 : 0.46));
          rSrc.connect(rLp);
          rLp.connect(rGain);
          rGain.connect(this._out(true));
          if (this.reverb) rGain.connect(this.reverb);
          rSrc.start(t, Math.random() * 0.45, 0.65);
          rSrc.stop(t + 0.68);
        }

        // 3. OSTRY TRZASK FALI UDERZENIOWEJ ("KRAK!!" z lufy)
        if (this.noiseBuf) {
          const cSrc = this.ctx.createBufferSource();
          cSrc.buffer = this.noiseBuf;
          const cBp = this.ctx.createBiquadFilter();
          cBp.type = 'bandpass';
          cBp.Q.setValueAtTime(0.75, t);
          cBp.frequency.setValueAtTime(1450 * jitter, t);
          cBp.frequency.exponentialRampToValueAtTime(220, t + 0.095);
          const cGain = this.ctx.createGain();
          cGain.gain.setValueAtTime(0.0001, t);
          cGain.gain.linearRampToValueAtTime(Math.min(0.45, 0.34 * power), t + 0.002);
          cGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
          cSrc.connect(cBp);
          cBp.connect(cGain);
          cGain.connect(this._out(true));
          if (this.reverb) cGain.connect(this.reverb);
          cSrc.start(t, Math.random() * 0.5, 0.14);
          cSrc.stop(t + 0.15);
        }

        // 4. Ciężki stalowy łoskot zamka / odrzutu armaty po strzale
        this._tone(165 * jitter, 48, 0.09, 'triangle', 0.14, 0.075, true);
        if (this.shotCount % 2 === 0) {
          this._tone(2150 * jitter, 1480 * jitter, 0.055, 'triangle', 0.024, 0.13);
        }
      } catch (_) {}
    }

    droneShoot() {
      const jitter = 0.94 + Math.random() * 0.12;
      this._tone(1450 * jitter, 620 * jitter, 0.05, 'sine', 0.022);
    }

    hit() {
      this._tone(240 + Math.random() * 110, 120, 0.04, 'square', 0.02);
    }

    crit() {
      this._tone(980, 1760, 0.09, 'triangle', 0.075);
      this._tone(420, 140, 0.1, 'sawtooth', 0.045);
    }

    xp() {
      const now = performance.now();
      if (now - this.lastXpAt < 38) return;
      if (now - this.lastXpAt > 650) this.xpStreak = 0;
      else this.xpStreak = Math.min(12, this.xpStreak + 1);
      this.lastXpAt = now;
      const scale = [523, 587, 659, 784, 880, 987, 1046, 1175, 1318, 1397, 1568, 1760, 1975];
      const f = scale[this.xpStreak] || 1046;
      this._tone(f, f * 1.18, 0.08, 'sine', 0.042);
    }

    levelUp() {
      const notes = [523, 659, 784, 1046, 1318];
      notes.forEach((n, idx) => {
        this._tone(n, n * 1.02, 0.16, 'triangle', 0.08, idx * 0.055);
      });
      this._tone(1046, 2092, 0.28, 'sine', 0.055, 0.24);
    }

    kill(heavy = false, combo = 1, enemyType = 'ddos') {
      const pitchBoost = Math.min(1.5, 1 + (combo - 1) * 0.04);
      const now = performance.now();
      const jitter = 0.88 + Math.random() * 0.24;

      if (heavy) {
        this._tone(190, 42, 0.28, 'sawtooth', 0.1);
        this._tone(540 * pitchBoost, 150, 0.2, 'triangle', 0.068, 0.02);
      } else {
        this._tone(360 * pitchBoost, 92, 0.11, 'sawtooth', 0.048);
        this._tone(740 * pitchBoost, 240, 0.09, 'triangle', 0.036, 0.015);
      }

      // Ostatnie tchnienie wirusa! (limit polifonii na znacznikach czasu — bezpieczne przy EMP)
      this.deathEnds = this.deathEnds.filter((ts) => ts > now);
      if (enemyType !== 'boss' && (this.deathEnds.length >= 4 || now - this.lastDeathAt < 58)) return;
      this.lastDeathAt = now;
      const done = null;

      if (enemyType === 'boss') {
        this.deathEnds.push(now + 1150);
        // Epickie "NOOOOOO... *pssshhh*"
        this._formantVoice({
          duration: 1.05, pStart: 270, pPeak: 310, pEnd: 52,
          f1Start: 620, f1End: 260, f2Start: 1080, f2End: 580,
          q: 5.5, gainPeak: 0.22, vibratoHz: 9, vibratoDepth: 16, onDone: done, heavy: true
        });
        this._noiseSweep(1900, 260, 1.15, 1.2, 0.16, 0.06, true);
        this._tone(140, 32, 0.72, 'sine', 0.34, 0.02, true);
        this._tone(110, 26, 0.62, 'sawtooth', 0.14, 0.35, true);
      } else if (enemyType === 'ransomware') {
        this.deathEnds.push(now + 560);
        // Głębokie stęknięcie "UOOOOGHhh... *wydech*"
        this._formantVoice({
          duration: 0.52, pStart: 185 * jitter, pPeak: 215 * jitter, pEnd: 58,
          f1Start: 460, f1End: 280, f2Start: 880, f2End: 540,
          q: 5.8, gainPeak: 0.18, vibratoHz: 11, vibratoDepth: 12, onDone: done
        });
        this._noiseSweep(1400, 300, 0.55, 1.4, 0.12, 0.05);
      } else if (enemyType === 'ddos' || enemyType === 'miniworm') {
        this.deathEnds.push(now + 240);
        // Szybki komiczny pisk-wydech "EEK! *pf*"
        this._formantVoice({
          duration: 0.21, pStart: 560 * jitter, pPeak: 690 * jitter, pEnd: 170 * jitter,
          f1Start: 420, f1End: 310, f2Start: 2250, f2End: 880,
          q: 6.4, gainPeak: 0.11, vibratoHz: 18, vibratoDepth: 14, onDone: done
        });
        this._noiseSweep(2100, 620, 0.18, 2.0, 0.055, 0.04);
      } else {
        this.deathEnds.push(now + 430);
        // Dramatyczne "AAA-UGHHH... *ostatnie tchnienie*"
        this._formantVoice({
          duration: 0.39, pStart: 350 * jitter, pPeak: 410 * jitter, pEnd: 92 * jitter,
          f1Start: 780, f1End: 330, f2Start: 1320, f2End: 680,
          q: 5.6, gainPeak: 0.145, vibratoHz: 13, vibratoDepth: 13, onDone: done
        });
        this._noiseSweep(1750, 340, 0.42, 1.5, 0.095, 0.055);
      }
    }

    trojanReveal() {
      this._tone(300, 680, 0.09, 'square', 0.06);
      this._tone(680, 180, 0.18, 'sawtooth', 0.065, 0.09);
    }

    dash() {
      this._tone(520, 1320, 0.11, 'sine', 0.055);
      this._tone(260, 90, 0.14, 'triangle', 0.04);
    }

    emp() {
      this._tone(180, 40, 0.44, 'sawtooth', 0.11);
      this._tone(880, 140, 0.34, 'sine', 0.08, 0.02);
      this._tone(1320, 320, 0.24, 'triangle', 0.05, 0.05);
    }

    freeze() {
      [1568, 1318, 1175, 1760].forEach((f, i) => {
        this._tone(f, f * 0.92, 0.22, 'sine', 0.06, i * 0.045);
      });
    }

    overclock() {
      [330, 440, 554, 659, 880, 1108].forEach((f, i) => {
        this._tone(f, f * 1.06, 0.14, 'sawtooth', 0.05, i * 0.04);
      });
    }

    powerup() {
      this._tone(523, 523, 0.08, 'triangle', 0.065, 0);
      this._tone(659, 659, 0.08, 'triangle', 0.065, 0.06);
      this._tone(784, 784, 0.09, 'triangle', 0.065, 0.12);
      this._tone(1046, 1046, 0.16, 'sine', 0.075, 0.18);
    }

    hurt() {
      this._tone(190, 72, 0.18, 'sawtooth', 0.095);
    }

    dbHit() {
      this._tone(130, 58, 0.22, 'square', 0.085);
    }

    waveStart(isBoss = false) {
      if (isBoss) {
        this._tone(220, 110, 0.28, 'sawtooth', 0.08, 0);
        this._tone(196, 98, 0.28, 'sawtooth', 0.08, 0.26);
        this._tone(164, 72, 0.45, 'sawtooth', 0.1, 0.52);
      } else {
        this._tone(440, 440, 0.09, 'triangle', 0.05, 0);
        this._tone(554, 554, 0.09, 'triangle', 0.05, 0.09);
        this._tone(659, 659, 0.18, 'sine', 0.06, 0.18);
      }
    }

    gameOver() {
      this._tone(392, 349, 0.18, 'sawtooth', 0.075, 0);
      this._tone(330, 277, 0.22, 'sawtooth', 0.075, 0.18);
      this._tone(220, 82, 0.55, 'sawtooth', 0.095, 0.38);
    }
  }

  const sfx = new SoundEngine();

  // =========================================================================
  // SKALOWANIE OKNA
  // =========================================================================
  let viewScale = 1;
  let viewOffX = 0;
  let viewOffY = 0;
  let cssW = window.innerWidth;
  let cssH = window.innerHeight;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cssW = window.innerWidth;
    cssH = window.innerHeight;
    canvas.width = Math.floor(cssW * dpr);
    canvas.height = Math.floor(cssH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const sx = (cssW - 24) / WORLD_W;
    const sy = (cssH - 24) / WORLD_H;
    viewScale = Math.max(0.25, Math.min(sx, sy));
    viewOffX = (cssW - WORLD_W * viewScale) * 0.5;
    viewOffY = (cssH - WORLD_H * viewScale) * 0.5;
  }

  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  function clientToWorld(cx, cy) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (cx - rect.left - viewOffX) / viewScale,
      y: (cy - rect.top - viewOffY) / viewScale
    };
  }

  // =========================================================================
  // DEKORACJA PCB + TŁO MATRIX
  // =========================================================================
  const pcbTraces = [];
  const pcbNodes = [];
  const dataPackets = [];
  const ambientBits = [];

  function initPCB() {
    pcbTraces.length = 0;
    pcbNodes.length = 0;
    dataPackets.length = 0;
    ambientBits.length = 0;

    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
    for (let i = 0; i < 30; i++) {
      const base = dirs[i % dirs.length];
      const angleOffset = (Math.floor(i / dirs.length) - 1.5) * 0.14;
      const startAngle = Math.atan2(base[1], base[0]) + angleOffset;
      const pts = [];
      let px = CORE_X + Math.cos(startAngle) * (CORE_R + 18 + (i % 3) * 14);
      let py = CORE_Y + Math.sin(startAngle) * (CORE_R + 18 + (i % 3) * 14);
      pts.push({ x: px, y: py });
      px += Math.cos(startAngle) * (80 + ((i * 53) % 140));
      py += Math.sin(startAngle) * (80 + ((i * 53) % 140));
      pts.push({ x: px, y: py });
      const turnDir = i % 2 === 0 ? 1 : -1;
      const orthoAngle = Math.round((startAngle + turnDir * Math.PI * 0.25) / (Math.PI / 2)) * (Math.PI / 2);
      px += Math.cos(orthoAngle) * (150 + ((i * 97) % 240));
      py += Math.sin(orthoAngle) * (150 + ((i * 97) % 240));
      pts.push({ x: px, y: py });
      px += Math.cos(startAngle) * (180 + ((i * 41) % 220));
      py += Math.sin(startAngle) * (180 + ((i * 41) % 220));
      pts.push({ x: px, y: py });
      pcbTraces.push(pts);
      pcbNodes.push(pts[1], pts[2]);
      dataPackets.push({
        traceIndex: i,
        progress: Math.random(),
        speed: 0.12 + Math.random() * 0.18,
        dir: Math.random() > 0.35 ? -1 : 1,
        color: i % 5 === 0 ? '#38f29c' : i % 7 === 0 ? '#ff4fa3' : '#00e8ff'
      });
    }

    for (let i = 0; i < 36; i++) {
      ambientBits.push({
        x: Math.random() * WORLD_W,
        y: Math.random() * WORLD_H,
        spd: 14 + Math.random() * 28,
        char: Math.random() > 0.5 ? '1' : '0',
        alpha: 0.08 + Math.random() * 0.12
      });
    }
  }
  initPCB();

  // =========================================================================
  // STAN GRY
  // =========================================================================
  let mode = 'menu'; // 'menu' | 'playing' | 'paused' | 'levelup' | 'gameover'
  let returnFromOverlay = 'menu';
  let modeBeforeSkin = 'menu';
  let animTime = 0;
  let lastFrame = performance.now();

  let bestScore = parseInt(localStorage.getItem(STORAGE_BEST_SCORE) || '0', 10) || 0;
  let bestWave = parseInt(localStorage.getItem(STORAGE_BEST_WAVE) || '0', 10) || 0;

  const keys = new Set();
  const mouse = { x: CORE_X + 180, y: CORE_Y, down: false, active: false, lastMoveAt: 0 };
  let autoAim = false;

  const state = {
    score: 0,
    wave: 1,
    kills: 0,
    shotsFired: 0,
    shotsHit: 0,
    combo: 0,
    maxCombo: 1,
    comboTimer: 0,
    overdrive: false,
    lastHypeAt: 0,
    dbHp: 100,
    dbMaxHp: 100,
    dbHitFlash: 0,
    freezeTimer: 0,
    shake: 0,
    hitstop: 0,
    empWaves: [],
    rings: [],
    decals: [],
    waveState: 'spawning',
    spawnQueue: [],
    spawnTimer: 0,
    intermissionTimer: 0,
    bannerTimer: 0,
    lastKillerType: 'ddos',
    deathReason: 'db',
    lockedTarget: null,
    // XP / Level-Up
    level: 1,
    xp: 0,
    xpNext: 80,
    pendingLevelUps: 0,
    levelUpChoices: [],
    upgrades: {}
  };

  let player = null;
  let bullets = [];
  let enemyBullets = [];
  let enemies = [];
  let telegraphs = [];
  let powerups = [];
  let xpShards = [];
  let particles = [];
  let shellCasings = [];
  let floatTexts = [];
  let ghostTrail = [];
  let trailSpawnAcc = 0;
  let previewBullets = [];
  let previewFireTimer = 0;

  function resetPlayer() {
    player = {
      x: CORE_X + 135,
      y: CORE_Y,
      r: 17,
      angle: 0,
      hp: 100,
      maxHp: 100,
      invuln: 0,
      fireCd: 0,
      muzzleFlash: 0,
      dashCd: 0,
      dashMaxCd: 2.6,
      dashTimer: 0,
      dashDx: 1,
      dashDy: 0,
      empCd: 0,
      empMaxCd: 8.0,
      shieldTimer: 0,
      rapidTimer: 0,
      overclockTimer: 0,
      novaTimer: 0,
      droneTimer: 0,
      droneAngle: 0,
      droneFireCd: 0,
      hitFlash: 0,
      recoil: 0
    };
  }
  resetPlayer();

  function getUpg(id) {
    return state.upgrades[id] || 0;
  }

  function updateCursorClass() {
    document.body.classList.toggle('show-cursor', mode !== 'playing' || !ui.screenSkin.classList.contains('hidden'));
  }

  // =========================================================================
  // UI: BESTIARIUSZ & WARSZTAT SKINA
  // =========================================================================
  function populateBestiary() {
    ui.bestiaryEnemies.innerHTML = '';
    Object.values(ENEMY_INFO).forEach((item) => {
      const card = document.createElement('div');
      card.className = 'enc-card';
      card.innerHTML = `
        <div class="enc-icon" style="color:${item.color}">${item.icon}</div>
        <div class="enc-body">
          <h4 style="color:${item.color}">${item.name}</h4>
          <p>${item.desc}</p>
        </div>`;
      ui.bestiaryEnemies.appendChild(card);
    });

    ui.bestiaryPowerups.innerHTML = '';
    Object.values(POWERUP_INFO).forEach((item) => {
      const card = document.createElement('div');
      card.className = 'enc-card';
      card.innerHTML = `
        <div class="enc-icon" style="color:${item.color}">${item.icon}</div>
        <div class="enc-body">
          <h4 style="color:${item.color}">${item.name}</h4>
          <p>${item.desc}</p>
        </div>`;
      ui.bestiaryPowerups.appendChild(card);
    });
  }
  populateBestiary();

  function buildSwatchRow(container, swatches, key, colorInput) {
    container.innerHTML = '';
    swatches.forEach((hex) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch';
      btn.style.background = hex;
      btn.style.color = hex;
      btn.setAttribute('aria-label', hex);
      btn.dataset.hex = hex.toLowerCase();
      btn.addEventListener('click', () => {
        skin[key] = hex;
        colorInput.value = hex;
        saveSkin();
        syncSkinUI();
      });
      container.appendChild(btn);
    });
    colorInput.addEventListener('input', () => {
      skin[key] = colorInput.value;
      saveSkin();
      syncSkinUI();
    });
  }

  function buildOptionChips(container, options, key) {
    container.innerHTML = '';
    options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'opt-chip';
      btn.dataset.val = opt.id;
      btn.textContent = opt.label;
      btn.addEventListener('click', () => {
        skin[key] = opt.id;
        saveSkin();
        syncSkinUI();
        sfx.hit();
      });
      container.appendChild(btn);
    });
  }

  function buildSkinUI() {
    buildSwatchRow(ui.swatchesSuit, SKIN_OPTIONS.suitSwatches, 'suit', ui.colorSuit);
    buildSwatchRow(ui.swatchesVisor, SKIN_OPTIONS.visorSwatches, 'visor', ui.colorVisor);
    buildSwatchRow(ui.swatchesLaser, SKIN_OPTIONS.laserSwatches, 'laser', ui.colorLaser);
    buildOptionChips(ui.optsHat, SKIN_OPTIONS.hats, 'hat');
    buildOptionChips(ui.optsEyes, SKIN_OPTIONS.eyes, 'eyes');
    buildOptionChips(ui.optsWeapon, SKIN_OPTIONS.weapons, 'weapon');
    buildOptionChips(ui.optsTrail, SKIN_OPTIONS.trails, 'trail');

    ui.skinPresets.innerHTML = '';
    SKIN_OPTIONS.presets.forEach((pr) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'preset-btn';
      btn.textContent = pr.name;
      btn.addEventListener('click', () => {
        skin = { ...pr.skin };
        saveSkin();
        syncSkinUI();
        sfx.powerup();
      });
      ui.skinPresets.appendChild(btn);
    });
    syncSkinUI();
  }

  function syncSkinUI() {
    ui.colorSuit.value = skin.suit;
    ui.colorVisor.value = skin.visor;
    ui.colorLaser.value = skin.laser;

    const markSwatches = (el, val) => {
      Array.from(el.children).forEach((c) => c.classList.toggle('active', c.dataset.hex === String(val).toLowerCase()));
    };
    const markChips = (el, val) => {
      Array.from(el.children).forEach((c) => c.classList.toggle('active', c.dataset.val === val));
    };
    markSwatches(ui.swatchesSuit, skin.suit);
    markSwatches(ui.swatchesVisor, skin.visor);
    markSwatches(ui.swatchesLaser, skin.laser);
    markChips(ui.optsHat, skin.hat);
    markChips(ui.optsEyes, skin.eyes);
    markChips(ui.optsWeapon, skin.weapon);
    markChips(ui.optsTrail, skin.trail);
  }

  function randomizeSkin() {
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    skin = {
      suit: pick(SKIN_OPTIONS.suitSwatches),
      visor: pick(SKIN_OPTIONS.visorSwatches),
      laser: pick(SKIN_OPTIONS.laserSwatches),
      hat: pick(SKIN_OPTIONS.hats).id,
      eyes: pick(SKIN_OPTIONS.eyes).id,
      weapon: pick(SKIN_OPTIONS.weapons).id,
      trail: pick(SKIN_OPTIONS.trails).id
    };
    saveSkin();
    syncSkinUI();
    sfx.xp();
  }

  buildSkinUI();

  function openSkinWorkshop() {
    sfx.unlock();
    modeBeforeSkin = mode === 'playing' ? 'resume-playing' : mode;
    if (mode === 'playing') {
      mode = 'paused';
      keys.clear();
      mouse.down = false;
    }
    setOverlay('skin');
    updateCursorClass();
  }

  function closeSkinWorkshop() {
    if (modeBeforeSkin === 'resume-playing') {
      mode = 'playing';
      lastFrame = performance.now();
      setOverlay(null);
    } else if (modeBeforeSkin === 'menu') {
      setOverlay('menu');
    } else if (modeBeforeSkin === 'gameover') {
      setOverlay('gameover');
    } else {
      mode = 'paused';
      setOverlay('pause');
    }
    updateCursorClass();
  }

  function refreshBestLabels() {
    ui.startBest.textContent = bestScore.toLocaleString('pl-PL');
    ui.startBestWave.textContent = String(bestWave);
  }
  refreshBestLabels();

  // =========================================================================
  // EKRANY / PRZEŁĄCZANIE STANU
  // =========================================================================
  function setOverlay(active) {
    ui.screenStart.classList.toggle('hidden', active !== 'menu');
    ui.screenSkin.classList.toggle('hidden', active !== 'skin');
    ui.screenLevelUp.classList.toggle('hidden', active !== 'levelup');
    ui.screenBestiary.classList.toggle('hidden', active !== 'bestiary');
    ui.screenPause.classList.toggle('hidden', active !== 'pause');
    ui.screenGameOver.classList.toggle('hidden', active !== 'gameover');
    updateCursorClass();
  }

  function startGame() {
    sfx.unlock();
    mode = 'playing';
    keys.clear();
    mouse.down = false;

    state.score = 0;
    state.wave = 1;
    state.kills = 0;
    state.shotsFired = 0;
    state.shotsHit = 0;
    state.combo = 0;
    state.maxCombo = 1;
    state.comboTimer = 0;
    state.overdrive = false;
    state.lastHypeAt = 0;
    state.dbHp = 100;
    state.dbMaxHp = 100;
    state.dbHitFlash = 0;
    state.freezeTimer = 0;
    state.shake = 0;
    state.hitstop = 0;
    state.empWaves = [];
    state.rings = [];
    state.decals = [];
    state.spawnQueue = [];
    state.spawnTimer = 0;
    state.intermissionTimer = 0;
    state.bannerTimer = 0;
    state.lastKillerType = 'ddos';
    state.deathReason = 'db';
    state.lockedTarget = null;
    state.level = 1;
    state.xp = 0;
    state.xpNext = 80;
    state.pendingLevelUps = 0;
    state.levelUpChoices = [];
    state.upgrades = {};

    bullets = [];
    enemyBullets = [];
    enemies = [];
    telegraphs = [];
    powerups = [];
    xpShards = [];
    particles = [];
    shellCasings = [];
    floatTexts = [];
    ghostTrail = [];
    resetPlayer();

    ui.hud.classList.remove('hidden');
    ui.hud.setAttribute('aria-hidden', 'false');
    setOverlay(null);
    beginWave(1);
    updateHUD();
  }

  function pauseGame() {
    if (mode !== 'playing') return;
    mode = 'paused';
    keys.clear();
    mouse.down = false;
    setOverlay('pause');
  }

  function resumeGame() {
    if (mode !== 'paused') return;
    mode = 'playing';
    lastFrame = performance.now();
    setOverlay(null);
  }

  function goToMenu() {
    mode = 'menu';
    keys.clear();
    mouse.down = false;
    enemies = [];
    bullets = [];
    enemyBullets = [];
    telegraphs = [];
    powerups = [];
    xpShards = [];
    state.empWaves = [];
    state.rings = [];
    state.decals = [];
    ui.hud.classList.add('hidden');
    ui.waveBanner.classList.add('hidden');
    setOverlay('menu');
    refreshBestLabels();
  }

  function triggerGameOver(reason, killerType) {
    if (mode === 'gameover') return;
    mode = 'gameover';
    state.deathReason = reason;
    state.lastKillerType = killerType || 'ddos';
    keys.clear();
    mouse.down = false;
    sfx.gameOver();

    if (state.score > bestScore) {
      bestScore = state.score;
      localStorage.setItem(STORAGE_BEST_SCORE, String(bestScore));
    }
    if (state.wave > bestWave) {
      bestWave = state.wave;
      localStorage.setItem(STORAGE_BEST_WAVE, String(bestWave));
    }

    const killer = ENEMY_INFO[state.lastKillerType] || ENEMY_INFO.ddos;
    const acc = state.shotsFired > 0 ? Math.min(100, Math.round((state.shotsHit / state.shotsFired) * 100)) : 0;

    if (reason === 'db') {
      ui.goReasonTag.textContent = 'BAZA DANYCH PRZEJĘTA';
      ui.goSummary.textContent = `Integralność serwera spadła do 0%. Ostatni cios zadał: ${killer.name}.`;
    } else {
      ui.goReasonTag.textContent = 'INFORMATYK ZNEUTRALIZOWANY';
      ui.goSummary.textContent = `System stracił administratora! Pokonał Cię: ${killer.name}.`;
    }

    ui.goScore.textContent = state.score.toLocaleString('pl-PL');
    ui.goBest.textContent = bestScore.toLocaleString('pl-PL');
    ui.goWave.textContent = `${state.wave} / L${state.level}`;
    ui.goKills.textContent = String(state.kills);
    ui.goCombo.textContent = `x${state.maxCombo}`;
    ui.goAcc.textContent = `${acc}%`;
    ui.goTip.textContent = killer.tip;

    ui.waveBanner.classList.add('hidden');
    ui.bossWrap.classList.add('hidden');
    setOverlay('gameover');
    refreshBestLabels();
  }

  // =========================================================================
  // XP & LEVEL-UP KARTY ULEPSZEŃ
  // =========================================================================
  function spawnXpShards(x, y, amount, isBig = false) {
    const count = isBig ? Math.min(16, Math.max(5, Math.ceil(amount / 18))) : Math.min(5, Math.max(1, Math.ceil(amount / 18)));
    const each = Math.max(8, Math.round(amount / count));
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 65 + Math.random() * (isBig ? 190 : 120);
      xpShards.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        val: each,
        color: each >= 20 ? '#ffe066' : '#38f29c',
        r: each >= 20 ? 6.5 : 5,
        life: 16,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  function gainXP(amount) {
    state.xp += amount;
    while (state.xp >= state.xpNext) {
      state.xp -= state.xpNext;
      state.level += 1;
      state.xpNext = Math.round(state.xpNext * 1.28 + 30);
      state.pendingLevelUps += 1;
    }
    if (state.pendingLevelUps > 0 && mode === 'playing') {
      openLevelUpPicker();
    }
  }

  function openLevelUpPicker() {
    mode = 'levelup';
    keys.clear();
    mouse.down = false;
    sfx.levelUp();
    spawnRing(player.x, player.y, '#ffe066', 180, 0.55, 8);
    burstParticles(player.x, player.y, '#ffe066', 28, 300);

    const available = UPGRADE_POOL.filter((u) => getUpg(u.id) < u.max);
    const pool = available.length >= 3 ? [...available] : [...UPGRADE_POOL];
    shuffle(pool);
    state.levelUpChoices = pool.slice(0, 3);

    ui.levelUpNum.textContent = String(state.level);
    ui.levelUpCards.innerHTML = '';
    state.levelUpChoices.forEach((u, idx) => {
      const cur = getUpg(u.id);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'upg-card';
      card.style.setProperty('--card-accent', u.color);
      card.innerHTML = `
        <span class="upg-hotkey">${idx + 1}</span>
        <span class="upg-tier">LVL ${cur} → ${cur + 1}</span>
        <div class="upg-icon">${u.icon}</div>
        <h3 class="upg-name">${u.name}</h3>
        <p class="upg-desc">${u.desc}</p>
      `;
      card.addEventListener('click', () => chooseUpgrade(idx));
      ui.levelUpCards.appendChild(card);
    });
    setOverlay('levelup');
  }

  function chooseUpgrade(idx) {
    if (mode !== 'levelup') return;
    const picked = state.levelUpChoices[idx];
    if (!picked) return;

    state.upgrades[picked.id] = (state.upgrades[picked.id] || 0) + 1;
    sfx.powerup();

    if (picked.id === 'armor') {
      player.maxHp += 25;
      player.hp = Math.min(player.maxHp, player.hp + 35);
      state.dbHp = Math.min(state.dbMaxHp, state.dbHp + 15);
    } else if (picked.id === 'speed') {
      player.dashMaxCd = Math.max(1.0, player.dashMaxCd * 0.82);
    } else if (picked.id === 'emp') {
      player.empMaxCd = Math.max(3.0, player.empMaxCd * 0.8);
      player.empCd = 0;
    }

    addFloatText(player.x, player.y - 34, `ULEPSZENIE: ${picked.name.toUpperCase()}!`, picked.color, 17);
    spawnRing(player.x, player.y, picked.color, 150, 0.45, 7);
    burstParticles(player.x, player.y, picked.color, 26, 260);

    state.pendingLevelUps = Math.max(0, state.pendingLevelUps - 1);
    if (state.pendingLevelUps > 0) {
      openLevelUpPicker();
    } else {
      mode = 'playing';
      lastFrame = performance.now();
      setOverlay(null);
      updateHUD();
    }
  }

  // =========================================================================
  // BANER FALI + POMOCNICY
  // =========================================================================
  function showWaveBanner(title, sub, isBoss = false, duration = 2.6) {
    ui.waveBannerTitle.textContent = title;
    ui.waveBannerSub.textContent = sub;
    ui.waveBanner.classList.toggle('boss', isBoss);
    ui.waveBanner.classList.remove('hidden');
    state.bannerTimer = duration;
  }

  function spawnRing(x, y, color, maxR, duration = 0.35, width = 5) {
    state.rings.push({ x, y, color, r: 8, maxR, life: duration, maxLife: duration, width });
  }

  function pushCluster(queue, type, count) {
    for (let i = 0; i < count; i++) queue.push(type);
  }

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function beginWave(waveNum) {
    state.wave = waveNum;
    const queue = [];
    const isBossWave = waveNum % 3 === 0;

    if (waveNum === 1) {
      pushCluster(queue, 'ddos', 7);
      pushCluster(queue, 'worm', 3);
      shuffle(queue);
    } else if (waveNum === 2) {
      pushCluster(queue, 'ddos', 8);
      pushCluster(queue, 'worm', 4);
      pushCluster(queue, 'phishing', 2);
      pushCluster(queue, 'trojan', 2);
      shuffle(queue);
    } else {
      const scale = waveNum;
      pushCluster(queue, 'ddos', 6 + scale * 2);
      pushCluster(queue, 'worm', 3 + Math.floor(scale * 0.9));
      pushCluster(queue, 'phishing', 2 + Math.floor(scale * 0.6));
      pushCluster(queue, 'trojan', 1 + Math.floor(scale * 0.65));
      if (waveNum >= 3) pushCluster(queue, 'ransomware', Math.min(6, Math.floor(scale / 2)));
      if (waveNum >= 4) pushCluster(queue, 'spyware', Math.min(5, Math.floor((scale - 2) * 0.7)));
      shuffle(queue);
      if (isBossWave) queue.splice(Math.min(3, queue.length), 0, 'boss');
    }

    state.spawnQueue = queue;
    state.spawnTimer = 0.35;
    state.waveState = 'spawning';

    const tip = WAVE_TIPS[(waveNum - 1) % WAVE_TIPS.length];
    if (isBossWave) {
      showWaveBanner(`FALA ${waveNum} — ALERT!`, 'Wykryto bossa: ZERO-DAY ROOTKIT! Używaj VPN i Firewall!', true, 3.2);
      sfx.waveStart(true);
    } else {
      showWaveBanner(`FALA ${waveNum}`, tip, false, 2.5);
      sfx.waveStart(false);
    }
  }

  function randomEdgePoint() {
    const side = Math.floor(Math.random() * 4);
    const margin = 38;
    if (side === 0) return { x: margin + Math.random() * (WORLD_W - margin * 2), y: margin };
    if (side === 1) return { x: WORLD_W - margin, y: margin + Math.random() * (WORLD_H - margin * 2) };
    if (side === 2) return { x: margin + Math.random() * (WORLD_W - margin * 2), y: WORLD_H - margin };
    return { x: margin, y: margin + Math.random() * (WORLD_H - margin * 2) };
  }

  function queueEnemySpawn(type, customPos = null) {
    let pos = customPos || randomEdgePoint();
    for (let attempt = 0; attempt < 5 && !customPos; attempt++) {
      if (Math.hypot(pos.x - player.x, pos.y - player.y) > 150) break;
      pos = randomEdgePoint();
    }
    telegraphs.push({
      x: pos.x,
      y: pos.y,
      type,
      timer: type === 'boss' ? 1.1 : 0.6,
      maxTimer: type === 'boss' ? 1.1 : 0.6,
      color: (ENEMY_INFO[type] || ENEMY_INFO.ddos).color
    });
  }

  function createEnemy(type, x, y) {
    const waveScale = 1 + (state.wave - 1) * 0.12;
    const base = {
      type, x, y, vx: 0, vy: 0,
      angle: Math.atan2(CORE_Y - y, CORE_X - x),
      r: 16, hp: 20, maxHp: 20, speed: 90, score: 100, xp: 16,
      dmgCore: 7, dmgPlayer: 11,
      fireCd: 1.4 + Math.random() * 1.2,
      phase: Math.random() * Math.PI * 2,
      hitFlash: 0, atkCd: 0, disguised: false, revealTimer: 0,
      orbitDir: Math.random() > 0.5 ? 1 : -1,
      history: []
    };

    switch (type) {
      case 'ddos':
        base.r = 12;
        base.hp = Math.round(14 * (1 + (state.wave - 1) * 0.08));
        base.speed = 132 + Math.random() * 34 + Math.min(45, state.wave * 3);
        base.score = 60; base.xp = 14; base.dmgCore = 4; base.dmgPlayer = 9;
        break;
      case 'worm':
        base.r = 16;
        base.hp = Math.round(32 * waveScale);
        base.speed = 86 + Math.min(35, state.wave * 2.5);
        base.score = 110; base.xp = 24; base.dmgCore = 7; base.dmgPlayer = 12;
        for (let i = 0; i < 6; i++) base.history.push({ x, y });
        break;
      case 'miniworm':
        base.r = 10;
        base.hp = Math.round(14 * (1 + (state.wave - 1) * 0.06));
        base.speed = 132 + Math.random() * 20;
        base.score = 50; base.xp = 10; base.dmgCore = 3; base.dmgPlayer = 7;
        for (let i = 0; i < 4; i++) base.history.push({ x, y });
        break;
      case 'trojan':
        base.r = 18;
        base.hp = Math.round(46 * waveScale);
        base.speed = 66; base.score = 160; base.xp = 32; base.dmgCore = 10; base.dmgPlayer = 14;
        base.disguised = true;
        break;
      case 'phishing':
        base.r = 17;
        base.hp = Math.round(34 * waveScale);
        base.speed = 84; base.score = 140; base.xp = 28; base.dmgCore = 6; base.dmgPlayer = 11;
        base.fireCd = 1.6 + Math.random() * 0.9;
        break;
      case 'spyware':
        base.r = 16;
        base.hp = Math.round(40 * waveScale);
        base.speed = 100; base.score = 175; base.xp = 34; base.dmgCore = 7; base.dmgPlayer = 12;
        base.fireCd = 1.2 + Math.random() * 0.7;
        break;
      case 'ransomware':
        base.r = 25;
        base.hp = Math.round(125 * waveScale);
        base.speed = 45 + Math.min(24, state.wave * 1.5);
        base.score = 320; base.xp = 58; base.dmgCore = 15; base.dmgPlayer = 18;
        base.fireCd = 2.1;
        break;
      case 'boss': {
        const tier = Math.floor(state.wave / 3);
        base.r = 46;
        base.hp = 680 + (tier - 1) * 420;
        base.speed = 44 + Math.min(18, tier * 4);
        base.score = 1500 + tier * 500;
        base.xp = 220 + tier * 60;
        base.dmgCore = 24; base.dmgPlayer = 24;
        base.fireCd = 1.3;
        base.bossPattern = 0;
        base.summonCd = 6.5;
        base.bossName = tier === 1 ? 'ZERO-DAY ROOTKIT' : `ZERO-DAY ROOTKIT v${tier}.0`;
        break;
      }
    }
    base.maxHp = base.hp;
    return base;
  }

  // =========================================================================
  // STRZELANIE I UMIEJĘTNOŚCI
  // =========================================================================
  function findNearestEnemy(fromX, fromY, maxDist = 1400) {
    let best = null;
    let bestD2 = maxDist * maxDist;
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      const dx = e.x - fromX;
      const dy = e.y - fromY;
      const d2 = dx * dx + dy * dy;
      if (d2 < bestD2) {
        bestD2 = d2;
        best = e;
      }
    }
    return best;
  }

  function spawnPlayerShot(angle, speed, dmg, fromX, fromY, color, opts = {}) {
    bullets.push({
      x: fromX,
      y: fromY,
      px: fromX,
      py: fromY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: opts.radius || (opts.fromDrone ? 4 : 5),
      dmg,
      life: opts.life || 1.6,
      color: color || skin.laser,
      fromDrone: !!opts.fromDrone,
      pierce: opts.pierce !== undefined ? opts.pierce : getUpg('pierce'),
      bounces: opts.bounces !== undefined ? opts.bounces : getUpg('bounce'),
      nova: !!opts.nova,
      hitIds: new Set()
    });
  }

  function firePlayerBlaster(forceAuto = false) {
    if (player.fireCd > 0) return;

    const upgraded = player.rapidTimer > 0;
    const overclock = player.overclockTimer > 0;
    const nova = player.novaTimer > 0;
    const frMult = Math.pow(0.82, getUpg('firerate'));
    let baseCd = (skin.weapon === 'cannon' ? 0.175 : skin.weapon === 'twin' ? 0.13 : 0.142) * frMult;
    if (upgraded) baseCd *= 0.72;
    if (overclock) baseCd *= 0.56;
    if (state.overdrive) baseCd *= 0.85;
    player.fireCd = Math.max(0.048, baseCd);

    let aimAngle = player.angle;
    if (forceAuto || autoAim) {
      const target = findNearestEnemy(player.x, player.y);
      if (target) {
        aimAngle = Math.atan2(target.y - player.y, target.x - player.x);
        player.angle = aimAngle;
        state.lockedTarget = target;
      }
    }

    const dmgBase = (skin.weapon === 'cannon' ? 22 : 16) * (1 + getUpg('damage') * 0.28) * (nova ? 1.5 : 1);
    const totalShots = 1 + getUpg('multishot') + (upgraded ? 2 : 0) + (skin.weapon === 'twin' ? 1 : 0);
    const muzzleX = player.x + Math.cos(aimAngle) * 26;
    const muzzleY = player.y + Math.sin(aimAngle) * 26;

    const spreadStep = totalShots >= 5 ? 0.1 : 0.125;
    const boltColor = overclock
      ? `hsl(${(animTime * 420) % 360}, 95%, 65%)`
      : nova ? '#ff9d3d' : skin.laser;

    for (let i = 0; i < totalShots; i++) {
      const offset = (i - (totalShots - 1) / 2) * spreadStep;
      const a = aimAngle + offset + (Math.random() - 0.5) * 0.018;
      spawnPlayerShot(a, nova ? 980 : overclock ? 920 : 840, dmgBase, muzzleX, muzzleY, boltColor, {
        radius: nova ? 11 : skin.weapon === 'cannon' ? 7 : 5,
        pierce: getUpg('pierce') + (nova ? 8 : 0),
        nova
      });
    }

    state.shotsFired += totalShots;
    player.muzzleFlash = 0.095;
    player.recoil = skin.weapon === 'cannon' ? 8.2 : 6.4;
    state.shake = Math.max(state.shake, nova ? 5.8 : skin.weapon === 'cannon' ? 5.0 : overclock ? 4.2 : 3.6);
    sfx.shoot(upgraded, overclock || nova);
    // Kłąb dymu prochowego z lufy artylerii!
    for (let i = 0; i < (skin.weapon === 'cannon' ? 6 : 4); i++) {
      const sa = aimAngle + (Math.random() - 0.5) * 0.9;
      const ss = 45 + Math.random() * 110;
      particles.push({
        x: muzzleX, y: muzzleY,
        vx: Math.cos(sa) * ss, vy: Math.sin(sa) * ss,
        size: 5 + Math.random() * 5,
        color: i % 2 === 0 ? 'rgba(255, 200, 110, 0.85)' : 'rgba(170, 185, 205, 0.55)',
        life: 0.28 + Math.random() * 0.16, maxLife: 0.44
      });
    }
    // Wylatujące mosiężne łuski z boku broni!
    if (shellCasings.length > 42) shellCasings.shift();
    const ejectAng = aimAngle + Math.PI * 0.55 + (Math.random() - 0.5) * 0.45;
    const ejectSpd = 95 + Math.random() * 85;
    shellCasings.push({
      x: player.x + Math.cos(aimAngle) * 10,
      y: player.y + Math.sin(aimAngle) * 10,
      vx: Math.cos(ejectAng) * ejectSpd,
      vy: Math.sin(ejectAng) * ejectSpd,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 18,
      life: 1.35,
      maxLife: 1.35
    });
    if (Math.random() < (overclock ? 0.45 : 0.22)) {
      const piuLabel = overclock ? 'KABOOM!' : skin.weapon === 'cannon' ? 'BOOM!' : Math.random() > 0.5 ? 'BUM!' : 'HUK!';
      addFloatText(muzzleX + (Math.random() - 0.5) * 14, muzzleY - 12, piuLabel, '#ffda59', overclock ? 13 : 11);
    }

    // Iskry z lufy
    const sparkCount = overclock ? 7 : upgraded ? 5 : 3;
    for (let i = 0; i < sparkCount; i++) {
      const a = aimAngle + (Math.random() - 0.5) * 0.85;
      const spd = 90 + Math.random() * 170;
      particles.push({
        x: muzzleX, y: muzzleY,
        vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
        size: 2.2 + Math.random() * 2.5,
        color: boltColor,
        life: 0.16, maxLife: 0.16
      });
    }
  }

  function triggerDash() {
    if (mode !== 'playing' || player.dashCd > 0 || player.dashTimer > 0) return;
    let dx = 0; let dy = 0;
    if (keys.has('KeyW') || keys.has('ArrowUp')) dy -= 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) dy += 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) dx -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) dx += 1;
    if (dx === 0 && dy === 0) {
      dx = Math.cos(player.angle); dy = Math.sin(player.angle);
    } else {
      const len = Math.hypot(dx, dy); dx /= len; dy /= len;
    }
    player.dashDx = dx; player.dashDy = dy;
    player.dashTimer = 0.17;
    player.dashCd = player.dashMaxCd;
    player.invuln = Math.max(player.invuln, 0.3);
    sfx.dash();
    spawnRing(player.x, player.y, skin.visor, 62, 0.28, 4);
    addFloatText(player.x, player.y - 26, 'TUNEL VPN!', skin.visor, 13);
  }

  function triggerEMP(freeBurst = false) {
    if (mode !== 'playing') return;
    if (!freeBurst && player.empCd > 0) return;
    if (!freeBurst) player.empCd = player.empMaxCd;

    const empLvl = getUpg('emp');
    const originX = freeBurst ? player.x : CORE_X;
    const originY = freeBurst ? player.y : CORE_Y;
    const radius = 340 + empLvl * 60;
    const empDmg = 58 + empLvl * 35;

    state.empWaves.push({ x: originX, y: originY, r: 22, maxR: radius, life: 0.58, maxLife: 0.58 });
    spawnRing(originX, originY, '#00f6ff', radius * 0.9, 0.48, 8);
    state.shake = Math.max(state.shake, 13);
    state.hitstop = 0.04;
    sfx.emp();
    addFloatText(originX, originY - 36, 'FIREWALL EMP!', '#63d6ff', 20);

    let clearedBullets = 0;
    for (let i = enemyBullets.length - 1; i >= 0; i--) {
      const b = enemyBullets[i];
      if (Math.hypot(b.x - originX, b.y - originY) <= radius) {
        burstParticles(b.x, b.y, '#00e8ff', 4, 130);
        enemyBullets.splice(i, 1);
        clearedBullets++;
      }
    }
    if (clearedBullets > 0) {
      addFloatText(player.x, player.y - 46, `ZABLOKOWANO x${clearedBullets}`, '#7ff4ff', 14);
    }

    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      const dx = e.x - originX;
      const dy = e.y - originY;
      const d = Math.hypot(dx, dy) || 1;
      if (d <= radius + e.r) {
        const push = e.type === 'boss' ? 95 : 195;
        e.vx += (dx / d) * push * 3;
        e.vy += (dy / d) * push * 3;
        damageEnemy(e, e.type === 'boss' ? empDmg * 1.35 : empDmg, true);
      }
    }
  }

  // =========================================================================
  // CZĄSTECZKI, NAPISY, POWER-UPY
  // =========================================================================
  function burstParticles(x, y, color, count = 10, maxSpeed = 200) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * maxSpeed;
      const life = 0.24 + Math.random() * 0.36;
      particles.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: 2.2 + Math.random() * 4.2,
        color,
        life, maxLife: life
      });
    }
  }

  function addFloatText(x, y, text, color = '#ffffff', size = 14) {
    floatTexts.push({ x, y, text, color, size, life: 0.9, maxLife: 0.9 });
  }

  function maybeDropPowerup(e) {
    const chance =
      e.type === 'boss' ? 1.0 :
      e.type === 'ransomware' ? 0.56 :
      e.type === 'trojan' ? 0.32 :
      e.type === 'spyware' ? 0.28 :
      e.type === 'miniworm' ? 0.05 : 0.16;

    if (Math.random() > chance) return;

    const pool = ['backup', 'aes', 'antivirus', 'twofa', 'emp', 'overclock', 'nova', 'freeze', 'jackpot'];
    let pick = pool[Math.floor(Math.random() * pool.length)];
    if (state.dbHp < 55 && Math.random() < 0.38) pick = 'backup';

    powerups.push({
      type: pick,
      x: Math.max(48, Math.min(WORLD_W - 48, e.x)),
      y: Math.max(48, Math.min(WORLD_H - 48, e.y)),
      r: 18,
      life: 14,
      phase: Math.random() * Math.PI * 2
    });
  }

  function collectPowerup(p) {
    const info = POWERUP_INFO[p.type];
    spawnRing(p.x, p.y, info.color, 95, 0.42, 6);
    burstParticles(p.x, p.y, info.color, 24, 260);
    state.shake = Math.max(state.shake, 5);

    switch (p.type) {
      case 'backup':
        sfx.powerup();
        state.dbHp = Math.min(state.dbMaxHp, state.dbHp + 25);
        player.hp = Math.min(player.maxHp, player.hp + 24);
        addFloatText(p.x, p.y - 18, '+BACKUP 3-2-1!', info.color, 17);
        break;
      case 'aes':
        sfx.powerup();
        player.shieldTimer = 8.0;
        addFloatText(p.x, p.y - 18, 'TARCZA AES-256!', info.color, 17);
        break;
      case 'antivirus':
        sfx.powerup();
        player.rapidTimer = 9.0;
        addFloatText(p.x, p.y - 18, 'ANTYWIRUS PRO!', info.color, 17);
        break;
      case 'twofa':
        sfx.powerup();
        player.droneTimer = 11.0;
        addFloatText(p.x, p.y - 18, 'DRON 2FA!', info.color, 17);
        break;
      case 'emp':
        player.empCd = 0;
        triggerEMP(true);
        break;
      case 'overclock':
        sfx.overclock();
        player.overclockTimer = 6.0;
        state.shake = Math.max(state.shake, 9);
        addFloatText(p.x, p.y - 22, '🔥 OVERCLOCK! 🔥', '#ff4fa3', 20);
        break;
      case 'nova':
        sfx.overclock();
        player.novaTimer = 5.5;
        addFloatText(p.x, p.y - 22, 'NOVA LASER!', '#ff9d3d', 20);
        break;
      case 'freeze':
        sfx.freeze();
        state.freezeTimer = 5.0;
        addFloatText(p.x, p.y - 22, '❄ ZERO-FREEZE! ❄', '#8be9ff', 20);
        spawnRing(p.x, p.y, '#8be9ff', 380, 0.55, 8);
        break;
      case 'jackpot':
        sfx.levelUp();
        state.score += 500;
        spawnXpShards(p.x, p.y, 260, true);
        addFloatText(p.x, p.y - 22, '★ JACKPOT! +500 ★', '#ffe066', 21);
        burstParticles(p.x, p.y, '#ffe066', 36, 340);
        break;
    }
    state.score += 90;
  }

  // =========================================================================
  // OBRAŻENIA, KRYTY, OVERDRIVE
  // =========================================================================
  function revealTrojan(e) {
    if (!e.disguised) return;
    e.disguised = false;
    e.revealTimer = 0.55;
    e.speed = 118 + Math.min(35, state.wave * 3);
    sfx.trojanReveal();
    spawnRing(e.x, e.y, '#ff3e6c', 60, 0.32, 4);
    burstParticles(e.x, e.y, '#ff3e6c', 18, 220);
    addFloatText(e.x, e.y - 24, 'TO TROJAN!', '#ff5b83', 15);
  }

  function damageEnemy(e, dmg, fromSpecial = false, isCrit = false) {
    if (e.hp <= 0) return;

    if (e.type === 'trojan' && e.disguised) revealTrojan(e);

    e.hp -= dmg;
    e.hitFlash = 0.1;

    if (isCrit) {
      sfx.crit();
      state.hitstop = Math.max(state.hitstop, 0.025);
      state.shake = Math.max(state.shake, 5);
      addFloatText(e.x + (Math.random() - 0.5) * 16, e.y - e.r - 6, `KRYT! ${Math.round(dmg)}`, '#ffe066', 15);
      burstParticles(e.x, e.y, '#ffe066', 8, 200);
    }

    if (e.hp > 0) {
      if (!fromSpecial && !isCrit) sfx.hit();
      return;
    }

    const idx = enemies.indexOf(e);
    if (idx !== -1) enemies.splice(idx, 1);

    state.kills += 1;
    state.combo += 1;
    state.comboTimer = 3.5;
    const multiplier = Math.min(8, 1 + Math.floor(state.combo / 4));
    state.maxCombo = Math.max(state.maxCombo, multiplier);

    // Aktywacja OVERDRIVE przy combo >= 12!
    const wasOverdrive = state.overdrive;
    state.overdrive = state.combo >= 12;
    if (state.overdrive && !wasOverdrive) {
      addFloatText(CORE_X, CORE_Y - 96, '⚡ OVERDRIVE AKTYWNY! ⚡', '#ff4fa3', 23);
      spawnRing(player.x, player.y, '#ff4fa3', 240, 0.55, 8);
      sfx.overclock();
    } else if (state.combo >= 10 && state.combo % 10 === 0 && animTime - state.lastHypeAt > 1.8) {
      state.lastHypeAt = animTime;
      const hype = HYPE_CALLOUTS[Math.floor(Math.random() * HYPE_CALLOUTS.length)];
      addFloatText(player.x, player.y - 46, hype, '#ffe066', 20);
    }

    const gained = e.score * multiplier;
    state.score += gained;

    const info = ENEMY_INFO[e.type] || ENEMY_INFO.worm;
    const isHeavy = e.type === 'boss' || e.type === 'ransomware';
    burstParticles(e.x, e.y, info.color, e.type === 'boss' ? 68 : isHeavy ? 32 : 16, e.type === 'boss' ? 420 : 250);
    spawnRing(e.x, e.y, info.color, e.type === 'boss' ? 180 : isHeavy ? 88 : 44, e.type === 'boss' ? 0.6 : 0.3, isHeavy ? 6 : 3.5);
    addFloatText(e.x, e.y - 12, `+${gained}`, multiplier >= 4 ? '#ff4fa3' : multiplier >= 2 ? '#ffe066' : info.color, isHeavy ? 19 : 14);
    if (e.type === 'boss') {
      addFloatText(e.x, e.y - 44, 'NOOOOOO... x_x', '#ff7092', 20);
    } else if (Math.random() < 0.42 || isHeavy) {
      const gasps = ['AGH!', 'BLEH!', 'x_x', 'UGHH!', 'PFF!'];
      addFloatText(e.x + (Math.random() - 0.5) * 20, e.y + 8, gasps[Math.floor(Math.random() * gasps.length)], '#ffb3c4', isHeavy ? 14 : 11);
    }
    sfx.kill(isHeavy, multiplier, e.type);

    // Ślad / wypalenie glitch na płycie głównej
    if (state.decals.length > 32) state.decals.shift();
    state.decals.push({ x: e.x, y: e.y, r: e.r * 1.15, color: info.color, life: 6.5, maxLife: 6.5 });

    // Kryształy XP!
    spawnXpShards(e.x, e.y, e.xp, isHeavy);

    state.shake = Math.max(state.shake, e.type === 'boss' ? 18 : isHeavy ? 8 : 3.5);
    if (e.type === 'boss') {
      state.hitstop = 0.14;
      addFloatText(CORE_X, CORE_Y - 82, 'ROOTKIT ZNEUTRALIZOWANY!', '#38f29c', 24);
      maybeDropPowerup(e);
      powerups.push({
        type: 'jackpot',
        x: Math.max(60, Math.min(WORLD_W - 60, e.x + 30)),
        y: Math.max(60, Math.min(WORLD_H - 60, e.y - 10)),
        r: 18, life: 16, phase: 0
      });
    } else {
      maybeDropPowerup(e);
    }

    if (e.type === 'worm') {
      for (let s = -1; s <= 1; s += 2) {
        const ang = e.angle + s * 0.9;
        const mini = createEnemy('miniworm', e.x + Math.cos(ang) * 14, e.y + Math.sin(ang) * 14);
        mini.vx = Math.cos(ang) * 180;
        mini.vy = Math.sin(ang) * 180;
        enemies.push(mini);
      }
      addFloatText(e.x, e.y + 12, 'PODZIAŁ!', '#46f58f', 11);
    }
  }

  function damagePlayer(amount, killerType) {
    if (player.invuln > 0) return;
    if (player.shieldTimer > 0) {
      addFloatText(player.x, player.y - 24, 'AES BLOK!', '#00e8ff', 13);
      burstParticles(player.x, player.y, '#00e8ff', 8, 160);
      player.invuln = 0.25;
      return;
    }
    player.hp = Math.max(0, player.hp - amount);
    player.invuln = 0.6;
    player.hitFlash = 0.22;
    state.shake = Math.max(state.shake, 8);
    state.combo = 0;
    state.comboTimer = 0;
    state.overdrive = false;
    sfx.hurt();
    burstParticles(player.x, player.y, '#ff3e6c', 12, 180);
    addFloatText(player.x, player.y - 22, `-${amount} HP`, '#ff6b90', 14);

    if (player.hp <= 0) triggerGameOver('player', killerType);
  }

  function damageCore(amount, killerType) {
    if (player.shieldTimer > 0) {
      amount = Math.max(1, Math.round(amount * 0.25));
      addFloatText(CORE_X, CORE_Y - 56, 'AES REDUKCJA!', '#00e8ff', 12);
    }
    state.dbHp = Math.max(0, state.dbHp - amount);
    state.dbHitFlash = 0.26;
    state.shake = Math.max(state.shake, 7);
    sfx.dbHit();
    burstParticles(CORE_X, CORE_Y, '#ff3e6c', 10, 170);
    addFloatText(CORE_X, CORE_Y - 46, `-${amount}% DANYCH`, '#ff5b83', 14);

    if (state.dbHp <= 0) triggerGameOver('db', killerType);
  }

  // =========================================================================
  // AKTUALIZACJA
  // =========================================================================
  function updateAmbient(dt) {
    animTime += dt;
    for (let i = 0; i < dataPackets.length; i++) {
      const p = dataPackets[i];
      p.progress += p.dir * p.speed * dt * (state.overdrive ? 2.1 : 1);
      if (p.progress < 0) p.progress = 1;
      if (p.progress > 1) p.progress = 0;
    }
    for (let i = 0; i < ambientBits.length; i++) {
      const b = ambientBits[i];
      b.y += b.spd * dt * (state.overdrive ? 2.4 : 1);
      if (b.y > WORLD_H + 10) {
        b.y = -10;
        b.x = Math.random() * WORLD_W;
      }
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.93;
      pt.vy *= 0.93;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }
    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const ft = floatTexts[i];
      ft.y -= 42 * dt;
      ft.life -= dt;
      if (ft.life <= 0) floatTexts.splice(i, 1);
    }
    for (let i = state.rings.length - 1; i >= 0; i--) {
      const r = state.rings[i];
      r.life -= dt;
      const t = 1 - r.life / r.maxLife;
      r.r = 8 + (r.maxR - 8) * (1 - Math.pow(1 - t, 3));
      if (r.life <= 0) state.rings.splice(i, 1);
    }
    for (let i = state.decals.length - 1; i >= 0; i--) {
      state.decals[i].life -= dt;
      if (state.decals[i].life <= 0) state.decals.splice(i, 1);
    }
    for (let i = shellCasings.length - 1; i >= 0; i--) {
      const c = shellCasings[i];
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.vx *= Math.pow(0.08, dt);
      c.vy *= Math.pow(0.08, dt);
      c.rot += c.vrot * dt;
      c.vrot *= Math.pow(0.14, dt);
      c.life -= dt;
      if (c.life <= 0) shellCasings.splice(i, 1);
    }
  }

  function spawnTrailParticles(dt, moving) {
    if (skin.trail === 'none' || !moving) return;
    trailSpawnAcc += dt;
    if (trailSpawnAcc < 0.045) return;
    trailSpawnAcc = 0;

    let color = skin.visor;
    let char = null;
    if (skin.trail === 'rainbow') color = `hsl(${(animTime * 260) % 360}, 95%, 62%)`;
    else if (skin.trail === 'matrix') { color = '#38f29c'; char = Math.random() > 0.5 ? '1' : '0'; }
    else if (skin.trail === 'bits') { color = skin.visor; char = Math.random() > 0.5 ? '0' : '1'; }

    particles.push({
      x: player.x - Math.cos(player.angle) * 10 + (Math.random() - 0.5) * 12,
      y: player.y - Math.sin(player.angle) * 10 + (Math.random() - 0.5) * 12,
      vx: (Math.random() - 0.5) * 28,
      vy: (Math.random() - 0.5) * 28,
      size: 3.4 + Math.random() * 2,
      color,
      char,
      life: 0.34,
      maxLife: 0.34
    });
  }

  function updateGame(dt) {
    if (state.hitstop > 0) {
      state.hitstop -= dt;
      updateAmbient(dt * 0.25);
      return;
    }

    updateAmbient(dt);

    if (state.bannerTimer > 0) {
      state.bannerTimer -= dt;
      if (state.bannerTimer <= 0) ui.waveBanner.classList.add('hidden');
    }
    state.shake = Math.max(0, state.shake - dt * 28);
    state.dbHitFlash = Math.max(0, state.dbHitFlash - dt);
    state.freezeTimer = Math.max(0, state.freezeTimer - dt);

    if (state.comboTimer > 0) {
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) {
        state.combo = 0;
        state.overdrive = false;
      }
    }

    for (let i = state.empWaves.length - 1; i >= 0; i--) {
      const w = state.empWaves[i];
      w.life -= dt;
      const t = 1 - w.life / w.maxLife;
      w.r = 22 + (w.maxR - 22) * (1 - Math.pow(1 - t, 3));
      if (w.life <= 0) state.empWaves.splice(i, 1);
    }

    // Spawnowanie wrogów
    if (state.waveState === 'spawning') {
      state.spawnTimer -= dt;
      if (state.spawnTimer <= 0 && state.spawnQueue.length > 0) {
        const nextType = state.spawnQueue.shift();
        queueEnemySpawn(nextType);
        if (nextType === 'ddos' && state.spawnQueue[0] === 'ddos' && Math.random() < 0.7) {
          queueEnemySpawn(state.spawnQueue.shift());
        }
        state.spawnTimer = Math.max(0.3, 0.9 - state.wave * 0.045);
        if (state.spawnQueue.length === 0) state.waveState = 'clearing';
      }
    }

    for (let i = telegraphs.length - 1; i >= 0; i--) {
      const tg = telegraphs[i];
      tg.timer -= dt;
      if (tg.timer <= 0) {
        enemies.push(createEnemy(tg.type, tg.x, tg.y));
        burstParticles(tg.x, tg.y, tg.color, tg.type === 'boss' ? 30 : 9, 170);
        telegraphs.splice(i, 1);
      }
    }

    if (state.waveState === 'clearing' && telegraphs.length === 0 && enemies.length === 0) {
      state.waveState = 'intermission';
      state.intermissionTimer = 1.9;
      const waveBonus = 280 + state.wave * 110;
      state.score += waveBonus;
      state.dbHp = Math.min(state.dbMaxHp, state.dbHp + 10);
      addFloatText(CORE_X, CORE_Y - 72, `FALA ${state.wave} WYCZYSZCZONA! +${waveBonus}`, '#38f29c', 20);
      showWaveBanner(`FALA ${state.wave} UKOŃCZONA!`, 'System stabilny • +10% integralności Bazy Danych', false, 1.75);
    } else if (state.waveState === 'intermission') {
      state.intermissionTimer -= dt;
      if (state.intermissionTimer <= 0) beginWave(state.wave + 1);
    }

    // ---- GRACZ ----
    player.fireCd = Math.max(0, player.fireCd - dt);
    player.muzzleFlash = Math.max(0, player.muzzleFlash - dt);
    player.recoil = Math.max(0, player.recoil - dt * 28);
    player.invuln = Math.max(0, player.invuln - dt);
    player.hitFlash = Math.max(0, player.hitFlash - dt);
    player.dashCd = Math.max(0, player.dashCd - dt);
    player.empCd = Math.max(0, player.empCd - dt);
    player.shieldTimer = Math.max(0, player.shieldTimer - dt);
    player.rapidTimer = Math.max(0, player.rapidTimer - dt);
    player.overclockTimer = Math.max(0, player.overclockTimer - dt);
    player.novaTimer = Math.max(0, player.novaTimer - dt);
    player.droneTimer = Math.max(0, player.droneTimer - dt);

    let moving = false;
    if (player.dashTimer > 0) {
      moving = true;
      player.dashTimer -= dt;
      player.x += player.dashDx * 660 * dt;
      player.y += player.dashDy * 660 * dt;
      ghostTrail.push({ x: player.x, y: player.y, angle: player.angle, life: 0.24 });
    } else {
      let mx = 0; let my = 0;
      if (keys.has('KeyW') || keys.has('ArrowUp')) my -= 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) my += 1;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) mx -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) mx += 1;
      if (mx !== 0 || my !== 0) {
        moving = true;
        const len = Math.hypot(mx, my);
        mx /= len; my /= len;
        const speed = 300 * (1 + getUpg('speed') * 0.14) * (player.overclockTimer > 0 ? 1.28 : 1);
        player.x += mx * speed * dt;
        player.y += my * speed * dt;
      }
    }
    spawnTrailParticles(dt, moving);

    player.x = Math.max(26, Math.min(WORLD_W - 26, player.x));
    player.y = Math.max(26, Math.min(WORLD_H - 26, player.y));

    const pdx = player.x - CORE_X;
    const pdy = player.y - CORE_Y;
    const pdist = Math.hypot(pdx, pdy) || 1;
    const minCoreDist = CORE_R + player.r + 6;
    if (pdist < minCoreDist) {
      player.x = CORE_X + (pdx / pdist) * minCoreDist;
      player.y = CORE_Y + (pdy / pdist) * minCoreDist;
    }

    for (let i = ghostTrail.length - 1; i >= 0; i--) {
      ghostTrail[i].life -= dt;
      if (ghostTrail[i].life <= 0) ghostTrail.splice(i, 1);
    }

    state.lockedTarget = null;
    if (autoAim) {
      const target = findNearestEnemy(player.x, player.y);
      if (target) {
        player.angle = Math.atan2(target.y - player.y, target.x - player.x);
        state.lockedTarget = target;
      } else if (mouse.active) {
        player.angle = Math.atan2(mouse.y - player.y, mouse.x - player.x);
      }
    } else if (mouse.active) {
      player.angle = Math.atan2(mouse.y - player.y, mouse.x - player.x);
    }

    if (mouse.down) firePlayerBlaster(autoAim);
    else if (keys.has('Space')) {
      const useAuto = autoAim || (performance.now() - mouse.lastMoveAt > 1200);
      firePlayerBlaster(useAuto);
    }

    // Drony 2FA (stałe z ulepszenia + bonusowy tymczasowy power-up!)
    const totalDrones = getUpg('drone') + (player.droneTimer > 0 ? 1 : 0);
    if (totalDrones > 0) {
      player.droneAngle += dt * 2.9;
      player.droneFireCd -= dt;
      if (player.droneFireCd <= 0) {
        let fired = false;
        for (let k = 0; k < totalDrones; k++) {
          const angOff = (k / totalDrones) * Math.PI * 2;
          const dx = player.x + Math.cos(player.droneAngle + angOff) * 52;
          const dy = player.y + Math.sin(player.droneAngle + angOff) * 52;
          const target = findNearestEnemy(dx, dy, 480);
          if (target) {
            const ang = Math.atan2(target.y - dy, target.x - dx);
            spawnPlayerShot(ang, 790, 12 + getUpg('damage') * 3, dx, dy, '#5effb8', { fromDrone: true, pierce: 0, bounces: 0 });
            fired = true;
          }
        }
        if (fired) sfx.droneShoot();
        player.droneFireCd = 0.24;
      }
    }

    // ---- POCISKI GRACZA ----
    const critChance = 0.06 + getUpg('crit') * 0.14 + (player.overclockTimer > 0 ? 0.18 : 0);
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.px = b.x; b.py = b.y;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;

      // Rykoszet od ścian
      if (b.bounces > 0) {
        let bounced = false;
        if (b.x < 10 || b.x > WORLD_W - 10) { b.vx = -b.vx; b.x = Math.max(10, Math.min(WORLD_W - 10, b.x)); bounced = true; }
        if (b.y < 10 || b.y > WORLD_H - 10) { b.vy = -b.vy; b.y = Math.max(10, Math.min(WORLD_H - 10, b.y)); bounced = true; }
        if (bounced) { b.bounces -= 1; burstParticles(b.x, b.y, b.color, 3, 90); }
      }

      if (b.life <= 0 || b.x < -30 || b.x > WORLD_W + 30 || b.y < -30 || b.y > WORLD_H + 30) {
        bullets.splice(i, 1);
        continue;
      }

      let remove = false;
      for (let j = enemies.length - 1; j >= 0; j--) {
        const e = enemies[j];
        if (b.hitIds.has(e)) continue;
        if (Math.hypot(b.x - e.x, b.y - e.y) <= e.r + b.r) {
          b.hitIds.add(e);
          if (!b.fromDrone) state.shotsHit += 1;
          const isCrit = !b.fromDrone && Math.random() < critChance;
          burstParticles(b.x, b.y, isCrit ? '#ffe066' : b.color, b.nova ? 8 : 4, 130);
          damageEnemy(e, isCrit ? b.dmg * 2.2 : b.dmg, false, isCrit);
          if (b.pierce > 0) {
            b.pierce -= 1;
          } else {
            remove = true;
            break;
          }
        }
      }
      if (remove) bullets.splice(i, 1);
    }

    // ---- WROGOWIE ----
    const freezeFactor = state.freezeTimer > 0 ? 0.16 : 1;
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      e.hitFlash = Math.max(0, e.hitFlash - dt);
      e.atkCd = Math.max(0, e.atkCd - dt);
      e.revealTimer = Math.max(0, e.revealTimer - dt);
      e.phase += dt * 4 * freezeFactor;

      const toCoreX = CORE_X - e.x;
      const toCoreY = CORE_Y - e.y;
      const distCore = Math.hypot(toCoreX, toCoreY) || 1;
      const toPlX = player.x - e.x;
      const toPlY = player.y - e.y;
      const distPl = Math.hypot(toPlX, toPlY) || 1;

      let dirX = toCoreX / distCore;
      let dirY = toCoreY / distCore;

      if (e.type === 'ddos') {
        if (distPl < 155) { dirX = toPlX / distPl; dirY = toPlY / distPl; }
      } else if (e.type === 'worm' || e.type === 'miniworm') {
        const baseA = Math.atan2(distPl < 190 ? toPlY : toCoreY, distPl < 190 ? toPlX : toCoreX);
        const wiggle = Math.sin(e.phase * 1.6) * (e.type === 'worm' ? 0.52 : 0.38);
        dirX = Math.cos(baseA + wiggle); dirY = Math.sin(baseA + wiggle);
      } else if (e.type === 'trojan') {
        if (e.disguised && (distPl < 185 || distCore < 155)) revealTrojan(e);
        if (!e.disguised && distPl < 240) { dirX = toPlX / distPl; dirY = toPlY / distPl; }
      } else if (e.type === 'phishing') {
        const radial = Math.max(-0.85, Math.min(0.85, (distPl - 275) / 140));
        dirX = (toPlX / distPl) * radial + (-toPlY / distPl) * e.orbitDir * 0.85;
        dirY = (toPlY / distPl) * radial + (toPlX / distPl) * e.orbitDir * 0.85;
        const l = Math.hypot(dirX, dirY) || 1; dirX /= l; dirY /= l;
        e.fireCd -= dt * freezeFactor;
        if (e.fireCd <= 0) {
          const ang = Math.atan2(toPlY, toPlX);
          enemyBullets.push({ x: e.x, y: e.y, vx: Math.cos(ang) * 245, vy: Math.sin(ang) * 245, r: 6, dmg: 11, color: '#ffd147', label: '!', killer: 'phishing', life: 3.4 });
          e.fireCd = 2.1 + Math.random() * 0.8;
        }
      } else if (e.type === 'spyware') {
        const radial = Math.max(-0.9, Math.min(0.9, (distCore - 310) / 140));
        dirX = (toCoreX / distCore) * radial + (-toCoreY / distCore) * e.orbitDir * 0.9;
        dirY = (toCoreY / distCore) * radial + (toCoreX / distCore) * e.orbitDir * 0.9;
        const l = Math.hypot(dirX, dirY) || 1; dirX /= l; dirY /= l;
        e.fireCd -= dt * freezeFactor;
        if (e.fireCd <= 0) {
          const ang = Math.atan2(toPlY, toPlX);
          enemyBullets.push({ x: e.x, y: e.y, vx: Math.cos(ang) * 335, vy: Math.sin(ang) * 335, r: 5, dmg: 10, color: '#a38bff', label: '', killer: 'spyware', life: 2.8 });
          e.fireCd = 1.65 + Math.random() * 0.5;
        }
      } else if (e.type === 'ransomware') {
        e.fireCd -= dt * freezeFactor;
        if (e.fireCd <= 0 && distPl < 460) {
          const ang = Math.atan2(toPlY, toPlX);
          for (let s = -1; s <= 1; s += 2) {
            enemyBullets.push({ x: e.x, y: e.y, vx: Math.cos(ang + s * 0.18) * 215, vy: Math.sin(ang + s * 0.18) * 215, r: 7, dmg: 14, color: '#d95bff', label: '🔒', killer: 'ransomware', life: 3.4 });
          }
          e.fireCd = 2.6;
        }
      } else if (e.type === 'boss') {
        const rage = e.hp < e.maxHp * 0.5;
        const radial = Math.max(-0.7, Math.min(0.7, (distCore - (rage ? 210 : 265)) / 140));
        dirX = (toCoreX / distCore) * radial + (-toCoreY / distCore) * 0.72;
        dirY = (toCoreY / distCore) * radial + (toCoreX / distCore) * 0.72;
        const l = Math.hypot(dirX, dirY) || 1; dirX /= l; dirY /= l;

        e.fireCd -= dt * freezeFactor;
        e.summonCd -= dt * freezeFactor;
        if (e.fireCd <= 0) {
          e.bossPattern = (e.bossPattern + 1) % 2;
          if (e.bossPattern === 0) {
            const count = rage ? 14 : 10;
            for (let k = 0; k < count; k++) {
              const ang = e.phase * 0.7 + (k / count) * Math.PI * 2;
              enemyBullets.push({ x: e.x, y: e.y, vx: Math.cos(ang) * (rage ? 235 : 195), vy: Math.sin(ang) * (rage ? 235 : 195), r: 6, dmg: 13, color: rage ? '#ff295b' : '#ff6b90', label: '', killer: 'boss', life: 4.0 });
            }
            e.fireCd = rage ? 1.15 : 1.65;
          } else {
            const baseAng = Math.atan2(toPlY, toPlX);
            const spreadCount = rage ? 5 : 3;
            for (let k = 0; k < spreadCount; k++) {
              const offset = (k - (spreadCount - 1) / 2) * 0.16;
              enemyBullets.push({ x: e.x, y: e.y, vx: Math.cos(baseAng + offset) * 290, vy: Math.sin(baseAng + offset) * 290, r: 7, dmg: 14, color: '#bd63ff', label: '', killer: 'boss', life: 3.5 });
            }
            e.fireCd = rage ? 0.95 : 1.4;
          }
        }
        if (e.summonCd <= 0 && enemies.length < 18) {
          for (let s = 0; s < (rage ? 3 : 2); s++) {
            const ang = Math.random() * Math.PI * 2;
            queueEnemySpawn('ddos', { x: Math.max(46, Math.min(WORLD_W - 46, e.x + Math.cos(ang) * 70)), y: Math.max(46, Math.min(WORLD_H - 46, e.y + Math.sin(ang) * 70)) });
          }
          addFloatText(e.x, e.y - 54, 'ZRZUT BOTNETU!', '#ff6b35', 14);
          e.summonCd = rage ? 5.2 : 7.0;
        }
      }

      e.vx *= Math.pow(0.06, dt);
      e.vy *= Math.pow(0.06, dt);
      e.x += (dirX * e.speed * freezeFactor + e.vx) * dt;
      e.y += (dirY * e.speed * freezeFactor + e.vy) * dt;
      e.angle = Math.atan2(dirY, dirX);
      e.x = Math.max(e.r + 8, Math.min(WORLD_W - e.r - 8, e.x));
      e.y = Math.max(e.r + 8, Math.min(WORLD_H - e.r - 8, e.y));

      if (e.history.length > 0 && state.freezeTimer <= 0) {
        e.history.unshift({ x: e.x, y: e.y });
        const maxLen = e.type === 'worm' ? 22 : 12;
        if (e.history.length > maxLen) e.history.length = maxLen;
      }

      const cdx = e.x - CORE_X; const cdy = e.y - CORE_Y;
      const cdist = Math.hypot(cdx, cdy) || 1;
      const minC = CORE_R + e.r;
      if (cdist < minC) {
        e.x = CORE_X + (cdx / cdist) * minC;
        e.y = CORE_Y + (cdy / cdist) * minC;
        e.vx = (cdx / cdist) * 185; e.vy = (cdy / cdist) * 185;
        if (e.atkCd <= 0 && state.freezeTimer <= 0) { damageCore(e.dmgCore, e.type); e.atkCd = 1.1; }
      }

      const hdx = player.x - e.x; const hdy = player.y - e.y;
      const hdist = Math.hypot(hdx, hdy) || 1;
      if (hdist < player.r + e.r) {
        if (player.shieldTimer > 0) {
          e.vx -= (hdx / hdist) * 260; e.vy -= (hdy / hdist) * 260;
          damageEnemy(e, 18 * dt * 6, true);
        } else if (state.freezeTimer <= 0) {
          damagePlayer(e.dmgPlayer, e.type);
          e.vx -= (hdx / hdist) * 160; e.vy -= (hdy / hdist) * 160;
        }
      }
    }

    // ---- POCISKI WROGÓW ----
    const bFreeze = state.freezeTimer > 0 ? 0.35 : 1;
    for (let i = enemyBullets.length - 1; i >= 0; i--) {
      const b = enemyBullets[i];
      b.x += b.vx * dt * bFreeze;
      b.y += b.vy * dt * bFreeze;
      b.life -= dt;
      if (b.life <= 0 || b.x < -30 || b.x > WORLD_W + 30 || b.y < -30 || b.y > WORLD_H + 30) {
        enemyBullets.splice(i, 1); continue;
      }

      if (Math.hypot(b.x - player.x, b.y - player.y) <= (player.shieldTimer > 0 ? 31 : player.r) + b.r) {
        if (player.shieldTimer > 0) {
          spawnPlayerShot(Math.atan2(-b.vy, -b.vx), 700, 16, b.x, b.y, '#00f6ff', { fromDrone: true, pierce: 0, bounces: 0 });
          burstParticles(b.x, b.y, '#00e8ff', 6, 140);
          addFloatText(b.x, b.y - 12, 'ODBITE!', '#00e8ff', 11);
          sfx.hit();
        } else {
          damagePlayer(b.dmg, b.killer);
          burstParticles(b.x, b.y, b.color, 6, 120);
        }
        enemyBullets.splice(i, 1); continue;
      }

      if (Math.hypot(b.x - CORE_X, b.y - CORE_Y) <= (player.shieldTimer > 0 ? CORE_R + 22 : CORE_R) + b.r) {
        if (player.shieldTimer > 0) {
          burstParticles(b.x, b.y, '#00e8ff', 7, 150);
          addFloatText(b.x, b.y - 12, 'BLOK AES!', '#00e8ff', 11);
          sfx.hit();
        } else {
          damageCore(Math.max(4, Math.round(b.dmg * 0.55)), b.killer);
          burstParticles(b.x, b.y, b.color, 6, 120);
        }
        enemyBullets.splice(i, 1);
      }
    }

    // ---- KRYSZTAŁY XP ----
    const magnetRange = 135 * (1 + getUpg('magnet') * 0.55);
    for (let i = xpShards.length - 1; i >= 0; i--) {
      const s = xpShards[i];
      s.life -= dt;
      s.phase += dt * 7;
      s.vx *= Math.pow(0.08, dt);
      s.vy *= Math.pow(0.08, dt);
      const dx = player.x - s.x; const dy = player.y - s.y;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist < magnetRange) {
        const pull = 340 + (1 - dist / magnetRange) * 420;
        s.vx += (dx / dist) * pull * dt * 4;
        s.vy += (dy / dist) * pull * dt * 4;
      }
      s.x += s.vx * dt; s.y += s.vy * dt;
      if (dist < player.r + s.r + 6) {
        sfx.xp();
        state.score += 10;
        gainXP(s.val);
        xpShards.splice(i, 1);
        continue;
      }
      if (s.life <= 0) xpShards.splice(i, 1);
    }

    // ---- POWER-UPY ----
    for (let i = powerups.length - 1; i >= 0; i--) {
      const p = powerups[i];
      p.life -= dt; p.phase += dt * 4;
      const dx = player.x - p.x; const dy = player.y - p.y;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist < magnetRange) {
        p.x += (dx / dist) * 260 * dt;
        p.y += (dy / dist) * 260 * dt;
      }
      if (dist < player.r + p.r + 5) {
        collectPowerup(p);
        powerups.splice(i, 1);
        continue;
      }
      if (p.life <= 0) powerups.splice(i, 1);
    }

    updateHUD();
  }

  // =========================================================================
  // AKTUALIZACJA HUD
  // =========================================================================
  function updateHUD() {
    const hpPct = (player.hp / player.maxHp) * 100;
    const dbPct = (state.dbHp / state.dbMaxHp) * 100;
    const xpPct = Math.min(100, (state.xp / state.xpNext) * 100);

    ui.lvl.textContent = `LVL ${state.level}`;
    ui.hpBar.style.width = `${hpPct}%`;
    ui.hpText.textContent = `${Math.ceil(player.hp)}/${player.maxHp}`;
    ui.hpBar.style.background =
      hpPct > 50 ? 'linear-gradient(90deg, #0fa968, #38f29c)' :
      hpPct > 25 ? 'linear-gradient(90deg, #e08d00, #ffbe3b)' :
      'linear-gradient(90deg, #c9184a, #ff3e6c)';

    ui.xpBar.style.width = `${xpPct}%`;
    ui.xpText.textContent = `XP ${state.xp}/${state.xpNext}`;

    ui.dbBar.style.width = `${dbPct}%`;
    ui.dbText.textContent = `${Math.ceil(state.dbHp)}%`;
    ui.dbBar.style.background =
      dbPct > 55 ? 'linear-gradient(90deg, #0097d6, #00e8ff)' :
      dbPct > 28 ? 'linear-gradient(90deg, #e08d00, #ffbe3b)' :
      'linear-gradient(90deg, #c9184a, #ff3e6c)';

    ui.wave.textContent = String(state.wave);
    ui.score.textContent = state.score.toLocaleString('pl-PL');

    const multiplier = Math.min(8, 1 + Math.floor(state.combo / 4));
    if (multiplier >= 2 && state.comboTimer > 0) {
      ui.combo.textContent = `x${multiplier}`;
      ui.combo.classList.remove('hidden');
    } else {
      ui.combo.classList.add('hidden');
    }
    ui.overdrive.classList.toggle('hidden', !state.overdrive);

    const boss = enemies.find((e) => e.type === 'boss');
    if (boss) {
      ui.bossWrap.classList.remove('hidden');
      ui.bossName.textContent = boss.bossName || 'ZERO-DAY ROOTKIT';
      ui.bossBar.style.width = `${Math.max(0, (boss.hp / boss.maxHp) * 100)}%`;
    } else {
      ui.bossWrap.classList.add('hidden');
    }

    const dashPct = (player.dashCd / player.dashMaxCd) * 100;
    ui.abDash.querySelector('.ab-cd').style.height = `${dashPct}%`;
    ui.abDash.classList.toggle('cooling', player.dashCd > 0);
    const empPct = (player.empCd / player.empMaxCd) * 100;
    ui.abEmp.querySelector('.ab-cd').style.height = `${empPct}%`;
    ui.abEmp.classList.toggle('cooling', player.empCd > 0);

    const buffs = [];
    if (player.shieldTimer > 0) buffs.push(`<span class="buff-chip" style="color:#00e8ff">AES ${player.shieldTimer.toFixed(1)}s</span>`);
    if (player.rapidTimer > 0) buffs.push(`<span class="buff-chip" style="color:#ffbe3b">PRO ${player.rapidTimer.toFixed(1)}s</span>`);
    if (player.overclockTimer > 0) buffs.push(`<span class="buff-chip" style="color:#ff4fa3">OC ${player.overclockTimer.toFixed(1)}s</span>`);
    if (player.novaTimer > 0) buffs.push(`<span class="buff-chip" style="color:#ff9d3d">NOVA ${player.novaTimer.toFixed(1)}s</span>`);
    if (state.freezeTimer > 0) buffs.push(`<span class="buff-chip" style="color:#8be9ff">ICE ${state.freezeTimer.toFixed(1)}s</span>`);
    if (player.droneTimer > 0) buffs.push(`<span class="buff-chip" style="color:#5effb8">2FA ${player.droneTimer.toFixed(1)}s</span>`);
    ui.activeBuffs.innerHTML = buffs.join('');

    const upgChips = [];
    UPGRADE_POOL.forEach((u) => {
      const lv = getUpg(u.id);
      if (lv > 0) upgChips.push(`<span class="upg-mini" style="color:${u.color}">${u.icon}${lv}</span>`);
    });
    ui.activeUpgrades.innerHTML = upgChips.join('');
  }

  // =========================================================================
  // RENDEROWANIE WSPÓLNEJ POSTACI (GRA + PODGLĄD SKINA!)
  // =========================================================================
  function drawHex(c, x, y, r, rot = 0) {
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = rot + (i * Math.PI) / 3;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (i === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    c.closePath();
  }

  function renderDefender(c, x, y, angle, opts = {}) {
    const { alpha = 1, ghost = false, scale = 1, recoil = 0, muzzle = false, shield = false, overclock = false, hitFlash = false } = opts;
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    c.globalAlpha = alpha;

    // Cień
    if (!ghost) {
      c.fillStyle = 'rgba(0,0,0,0.38)';
      c.beginPath();
      c.ellipse(0, 12, 16, 8, 0, 0, Math.PI * 2);
      c.fill();
    }

    // Aura Overclock / Tarcza AES-256
    if (!ghost && overclock) {
      c.save();
      c.strokeStyle = `hsl(${(animTime * 360) % 360}, 95%, 64%)`;
      c.lineWidth = 3;
      c.globalAlpha = 0.72 + Math.sin(animTime * 16) * 0.2;
      drawHex(c, 0, 0, 29, -animTime * 3.4);
      c.stroke();
      c.restore();
    }
    if (!ghost && shield) {
      c.save();
      c.strokeStyle = '#00e8ff';
      c.lineWidth = 2.8;
      c.globalAlpha = 0.78 + Math.sin(animTime * 12) * 0.18;
      drawHex(c, 0, 0, 32, animTime * 2.2);
      c.stroke();
      c.restore();
    }

    c.rotate(angle);

    // ---- BROŃ / BLASTER ----
    const gunX = 8 - recoil;
    const gunGlow = overclock ? `hsl(${(animTime * 420) % 360}, 95%, 65%)` : skin.laser;
    c.fillStyle = ghost ? skin.visor : '#1b314d';
    c.strokeStyle = gunGlow;
    c.lineWidth = 2;

    if (skin.weapon === 'twin') {
      c.beginPath(); c.roundRect(gunX, -11, 18, 6, 2); c.fill(); c.stroke();
      c.beginPath(); c.roundRect(gunX, 5, 18, 6, 2); c.fill(); c.stroke();
      c.fillStyle = gunGlow;
      c.fillRect(gunX + 15, -9.5, 4, 3);
      c.fillRect(gunX + 15, 6.5, 4, 3);
      if (!ghost && muzzle) {
        c.fillStyle = '#ffffff';
        c.beginPath(); c.ellipse(gunX + 24, -8, 7, 3.5, 0, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.ellipse(gunX + 24, 8, 7, 3.5, 0, 0, Math.PI * 2); c.fill();
      }
    } else if (skin.weapon === 'cannon') {
      c.beginPath(); c.roundRect(gunX - 2, 1, 24, 12, 4); c.fill(); c.stroke();
      c.fillStyle = gunGlow;
      c.fillRect(gunX + 17, 3, 6, 8);
      if (!ghost && muzzle) {
        c.fillStyle = '#ffffff';
        c.beginPath(); c.ellipse(gunX + 29, 7, 11, 6.5, 0, 0, Math.PI * 2); c.fill();
      }
    } else if (skin.weapon === 'wand') {
      c.strokeStyle = '#cbd5e1'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(gunX, 8); c.lineTo(gunX + 21, 8); c.stroke();
      c.fillStyle = gunGlow;
      c.beginPath(); c.arc(gunX + 23, 8, 5.5, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ffffff';
      c.beginPath(); c.arc(gunX + 23, 8, 2.2, 0, Math.PI * 2); c.fill();
      if (!ghost && muzzle) {
        c.strokeStyle = gunGlow; c.lineWidth = 2;
        c.beginPath(); c.arc(gunX + 23, 8, 10, 0, Math.PI * 2); c.stroke();
      }
    } else {
      c.beginPath(); c.roundRect(gunX, 3, 20, 9, 3); c.fill(); c.stroke();
      c.fillStyle = gunGlow;
      c.fillRect(gunX + 17, 5, 5, 5);
      if (!ghost && muzzle) {
        c.fillStyle = '#ffffff';
        c.beginPath(); c.ellipse(gunX + 26, 7.5, 9, 5, 0, 0, Math.PI * 2); c.fill();
      }
    }

    // ---- BLUZA / ZBROJA ----
    c.fillStyle = ghost ? skin.visor : (hitFlash ? '#ff3e6c' : skin.suit);
    c.strokeStyle = skin.visor;
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(-2, 0, 14, 16, 0, 0, Math.PI * 2);
    c.fill();
    c.stroke();

    if (!ghost) {
      // Kaptur (od tyłu)
      if (skin.hat === 'hoodie') {
        c.fillStyle = skin.suit;
        c.strokeStyle = skin.visor;
        c.lineWidth = 1.6;
        c.beginPath();
        c.arc(-3.5, 0, 12.2, Math.PI * 0.45, Math.PI * 1.55);
        c.fill();
        c.stroke();
      }
      // Plakietka IT
      c.fillStyle = '#38f29c';
      c.fillRect(4, -9.5, 5, 4);
    }

    // ---- GŁOWA ----
    c.fillStyle = ghost ? skin.visor : (skin.hat === 'helmet' ? skin.suit : '#f2cfb6');
    c.beginPath();
    c.arc(0, 0, 9.6, 0, Math.PI * 2);
    c.fill();
    if (!ghost && skin.hat === 'helmet') {
      c.strokeStyle = skin.visor;
      c.lineWidth = 1.8;
      c.stroke();
    }

    if (!ghost) {
      // Nakrycia głowy
      if (skin.hat === 'classic') {
        c.fillStyle = '#182b47';
        c.beginPath(); c.arc(-2.5, 0, 9.3, Math.PI * 0.52, Math.PI * 1.48); c.fill();
        // Słuchawki
        c.fillStyle = skin.visor;
        c.fillRect(-2, -11.5, 4, 3);
        c.fillRect(-2, 8.5, 4, 3);
      } else if (skin.hat === 'cap') {
        c.fillStyle = skin.suit;
        c.strokeStyle = '#ffffff';
        c.lineWidth = 1;
        c.beginPath(); c.arc(-1, 0, 9.8, Math.PI * 0.4, Math.PI * 1.6); c.fill(); c.stroke();
        // Daszek
        c.beginPath(); c.roundRect(4, -7.5, 9, 15, 3); c.fill(); c.stroke();
      } else if (skin.hat === 'cat') {
        c.fillStyle = '#1d2940';
        c.strokeStyle = `hsl(${(animTime * 220) % 360}, 95%, 65%)`;
        c.lineWidth = 2;
        // Lewe ucho
        c.beginPath(); c.moveTo(-2, -8); c.lineTo(3, -16); c.lineTo(5, -7); c.closePath(); c.fill(); c.stroke();
        // Prawe ucho
        c.beginPath(); c.moveTo(-2, 8); c.lineTo(3, 16); c.lineTo(5, 7); c.closePath(); c.fill(); c.stroke();
      } else if (skin.hat === 'crown') {
        c.fillStyle = '#ffd633';
        c.strokeStyle = '#fff5a8';
        c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(-6, -9); c.lineTo(-10, -14); c.lineTo(-3, -11);
        c.lineTo(0, -16); c.lineTo(3, -11); c.lineTo(10, -14);
        c.lineTo(6, -9); c.closePath();
        c.fill(); c.stroke();
      }

      // Styl oczu / wizjera
      if (skin.eyes === 'goggles') {
        c.fillStyle = skin.visor;
        c.fillRect(4.5, -6, 4.5, 12);
        c.fillStyle = '#ffffff';
        c.fillRect(6, -4, 1.5, 3.5);
      } else if (skin.eyes === 'retro') {
        c.fillStyle = '#07111e';
        c.strokeStyle = skin.visor;
        c.lineWidth = 1.4;
        c.fillRect(4.5, -6.5, 4, 5.2); c.strokeRect(4.5, -6.5, 4, 5.2);
        c.fillRect(4.5, 1.3, 4, 5.2); c.strokeRect(4.5, 1.3, 4, 5.2);
      } else if (skin.eyes === 'laser') {
        c.fillStyle = skin.visor;
        c.shadowColor = skin.visor; c.shadowBlur = 10;
        c.beginPath(); c.arc(6, -3.5, 2.3, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.arc(6, 3.5, 2.3, 0, Math.PI * 2); c.fill();
        c.shadowBlur = 0;
      } else if (skin.eyes === 'glitch') {
        const j = Math.sin(animTime * 28) * 1.1;
        c.fillStyle = skin.visor;
        c.fillRect(4 + j, -6, 4.5, 3.5);
        c.fillStyle = '#ff4fa3';
        c.fillRect(4 - j, -1.5, 5, 3);
        c.fillStyle = '#38f29c';
        c.fillRect(4.5 + j * 0.6, 2.5, 4, 3.5);
      }
    }

    c.restore();
  }

  function renderSkinPreview(dt) {
    if (!pCtx || ui.screenSkin.classList.contains('hidden')) return;
    const w = previewCanvas.width;
    const h = previewCanvas.height;

    pCtx.clearRect(0, 0, w, h);
    pCtx.fillStyle = '#061224';
    pCtx.fillRect(0, 0, w, h);

    // Siatka
    pCtx.strokeStyle = 'rgba(0, 232, 255, 0.08)';
    pCtx.lineWidth = 1;
    for (let x = 0; x <= w; x += 26) { pCtx.beginPath(); pCtx.moveTo(x, 0); pCtx.lineTo(x, h); pCtx.stroke(); }
    for (let y = 0; y <= h; y += 26) { pCtx.beginPath(); pCtx.moveTo(0, y); pCtx.lineTo(w, y); pCtx.stroke(); }

    // Krąg holograficzny
    pCtx.strokeStyle = skin.visor + '55';
    pCtx.lineWidth = 2;
    drawHex(pCtx, w / 2, h / 2, 76, animTime * 0.6);
    pCtx.stroke();

    // Mini strzelanie "piu piu" w podglądzie!
    const angle = Math.sin(animTime * 0.9) * 0.45 - 0.15;
    previewFireTimer -= dt;
    if (previewFireTimer <= 0) {
      previewFireTimer = 0.42;
      previewBullets.push({
        x: w / 2 + Math.cos(angle) * 56,
        y: h / 2 + Math.sin(angle) * 56,
        vx: Math.cos(angle) * 260,
        vy: Math.sin(angle) * 260,
        life: 0.7
      });
    }
    for (let i = previewBullets.length - 1; i >= 0; i--) {
      const b = previewBullets[i];
      b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
      if (b.life <= 0) { previewBullets.splice(i, 1); continue; }
      pCtx.save();
      pCtx.translate(b.x, b.y);
      pCtx.rotate(Math.atan2(b.vy, b.vx));
      pCtx.fillStyle = skin.laser;
      pCtx.shadowColor = skin.laser; pCtx.shadowBlur = 10;
      pCtx.beginPath(); pCtx.roundRect(-9, -3, 18, 6, 3); pCtx.fill();
      pCtx.restore();
    }

    // Podgląd smugi za postacią
    if (skin.trail !== 'none') {
      for (let i = 1; i <= 4; i++) {
        pCtx.globalAlpha = 0.55 - i * 0.11;
        const col = skin.trail === 'rainbow' ? `hsl(${(animTime * 220 + i * 50) % 360}, 95%, 62%)`
          : skin.trail === 'matrix' ? '#38f29c' : skin.visor;
        pCtx.fillStyle = col;
        if (skin.trail === 'matrix' || skin.trail === 'bits') {
          pCtx.font = '800 13px Consolas, monospace';
          pCtx.fillText((i + Math.floor(animTime * 8)) % 2 ? '1' : '0', w / 2 - 42 - i * 14, h / 2 + Math.sin(animTime * 4 + i) * 14);
        } else {
          pCtx.beginPath();
          pCtx.arc(w / 2 - 44 - i * 14, h / 2 + Math.sin(animTime * 4 + i) * 14, 5 - i * 0.7, 0, Math.PI * 2);
          pCtx.fill();
        }
      }
      pCtx.globalAlpha = 1;
    }

    renderDefender(pCtx, w / 2, h / 2, angle, {
      scale: 2.35,
      muzzle: previewFireTimer > 0.34
    });
  }

  // =========================================================================
  // RENDEROWANIE ARENY
  // =========================================================================
  function renderPCBBackground() {
    ctx.fillStyle = '#06101f';
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);

    // Subtelna siatka
    ctx.strokeStyle = state.overdrive ? 'rgba(255, 79, 163, 0.08)' : 'rgba(0, 210, 255, 0.05)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= WORLD_W; x += 40) { ctx.moveTo(x, 0); ctx.lineTo(x, WORLD_H); }
    for (let y = 0; y <= WORLD_H; y += 40) { ctx.moveTo(0, y); ctx.lineTo(WORLD_W, y); }
    ctx.stroke();

    // Delikatny opad binarny
    ctx.font = '700 11px Consolas, monospace';
    ctx.textAlign = 'center';
    for (let i = 0; i < ambientBits.length; i++) {
      const b = ambientBits[i];
      ctx.fillStyle = state.overdrive ? '#ff4fa3' : '#00e8ff';
      ctx.globalAlpha = b.alpha;
      ctx.fillText(b.char, b.x, b.y);
    }
    ctx.globalAlpha = 1;

    // Ścieżki PCB
    ctx.strokeStyle = state.overdrive ? 'rgba(255, 190, 59, 0.16)' : 'rgba(0, 195, 255, 0.14)';
    ctx.lineWidth = 2;
    for (let i = 0; i < pcbTraces.length; i++) {
      const pts = pcbTraces[i];
      ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
      for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k].x, pts[k].y);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(0, 232, 255, 0.22)';
    for (let i = 0; i < pcbNodes.length; i++) {
      ctx.beginPath(); ctx.arc(pcbNodes[i].x, pcbNodes[i].y, 3, 0, Math.PI * 2); ctx.fill();
    }

    for (let i = 0; i < dataPackets.length; i++) {
      const pk = dataPackets[i];
      const pts = pcbTraces[pk.traceIndex];
      const f = pk.progress * (pts.length - 1);
      const segIdx = Math.min(pts.length - 2, Math.floor(f));
      const t = f - segIdx;
      const a = pts[segIdx]; const b = pts[segIdx + 1];
      ctx.fillStyle = pk.color; ctx.globalAlpha = 0.78;
      ctx.beginPath(); ctx.arc(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, 2.9, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Wypalenia / glitch ślady po wybuchach wirusów
    for (let i = 0; i < state.decals.length; i++) {
      const d = state.decals[i];
      ctx.globalAlpha = (d.life / d.maxLife) * 0.22;
      ctx.fillStyle = d.color;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
    }
    // Wylatujące mosiężne łuski po strzałach
    for (let i = 0; i < shellCasings.length; i++) {
      const c = shellCasings[i];
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.globalAlpha = Math.min(1, (c.life / c.maxLife) * 1.4);
      ctx.fillStyle = '#e6b43c';
      ctx.strokeStyle = '#735008';
      ctx.lineWidth = 0.8;
      ctx.fillRect(-3.6, -1.6, 7.2, 3.2);
      ctx.strokeRect(-3.6, -1.6, 7.2, 3.2);
      ctx.fillStyle = '#fff0a8';
      ctx.fillRect(-2.4, -0.9, 4.8, 1.0);
      ctx.restore();
    }
    ctx.globalAlpha = 1;

    // Ramka areny (pulsuje tęczowo w trybie Overdrive!)
    const borderCol = state.freezeTimer > 0 ? '#8be9ff'
      : state.overdrive ? `hsl(${(animTime * 220) % 360}, 95%, 62%)`
      : 'rgba(0, 232, 255, 0.45)';
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = state.overdrive ? 4 : 2.5;
    ctx.strokeRect(2, 2, WORLD_W - 4, WORLD_H - 4);

    const cLen = 30;
    ctx.strokeStyle = state.overdrive ? '#ffe066' : '#00e8ff';
    ctx.lineWidth = 4;
    for (const [cx, cy, sx, sy] of [[0, 0, 1, 1], [WORLD_W, 0, -1, 1], [0, WORLD_H, 1, -1], [WORLD_W, WORLD_H, -1, -1]]) {
      ctx.beginPath(); ctx.moveTo(cx + sx * cLen, cy); ctx.lineTo(cx, cy); ctx.lineTo(cx, cy + sy * cLen); ctx.stroke();
    }
  }

  function renderCore() {
    const dbRatio = state.dbHp / state.dbMaxHp;
    const coreColor = state.dbHitFlash > 0 ? '#ff3e6c' : dbRatio > 0.55 ? '#00e8ff' : dbRatio > 0.28 ? '#ffbe3b' : '#ff3e6c';

    const glow = ctx.createRadialGradient(CORE_X, CORE_Y, 8, CORE_X, CORE_Y, CORE_R + 54);
    glow.addColorStop(0, coreColor + '60');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(CORE_X, CORE_Y, CORE_R + 54, 0, Math.PI * 2); ctx.fill();

    ctx.save();
    ctx.strokeStyle = coreColor; ctx.lineWidth = 2.4; ctx.globalAlpha = 0.65;
    drawHex(ctx, CORE_X, CORE_Y, CORE_R + 12, animTime * 0.45); ctx.stroke();

    if (player.shieldTimer > 0) {
      ctx.strokeStyle = '#00e8ff'; ctx.lineWidth = 3.5;
      ctx.globalAlpha = 0.8 + Math.sin(animTime * 10) * 0.15;
      drawHex(ctx, CORE_X, CORE_Y, CORE_R + 24, -animTime * 1.4); ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = '#0b1c33'; ctx.strokeStyle = coreColor; ctx.lineWidth = 3;
    drawHex(ctx, CORE_X, CORE_Y, CORE_R, 0); ctx.fill(); ctx.stroke();

    ctx.strokeStyle = coreColor; ctx.fillStyle = coreColor + '33'; ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.ellipse(CORE_X, CORE_Y + i * 11, 20, 6.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    ctx.beginPath(); ctx.strokeStyle = coreColor; ctx.lineWidth = 4;
    ctx.arc(CORE_X, CORE_Y, CORE_R + 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * dbRatio);
    ctx.stroke();

    ctx.fillStyle = 'rgba(220, 245, 255, 0.72)';
    ctx.font = '700 10px Consolas, monospace'; ctx.textAlign = 'center';
    ctx.fillText('BAZA DANYCH', CORE_X, CORE_Y + CORE_R + 28);
  }

  function renderTelegraphs() {
    for (let i = 0; i < telegraphs.length; i++) {
      const tg = telegraphs[i];
      const p = 1 - tg.timer / tg.maxTimer;
      const r = tg.type === 'boss' ? 56 * (1 - p * 0.25) : 28 * (1 - p * 0.35);
      ctx.save();
      ctx.strokeStyle = tg.color; ctx.globalAlpha = 0.35 + p * 0.65;
      ctx.lineWidth = tg.type === 'boss' ? 4 : 2.5;
      ctx.setLineDash([7, 5]);
      ctx.beginPath(); ctx.arc(tg.x, tg.y, r, animTime * 4, animTime * 4 + Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = tg.color; ctx.font = '800 11px Consolas, monospace'; ctx.textAlign = 'center';
      ctx.fillText(tg.type === 'boss' ? 'ROOTKIT!' : '!', tg.x, tg.y + 4);
      ctx.restore();
    }
  }

  function renderEnemy(e) {
    ctx.save();
    const frozen = state.freezeTimer > 0;
    const flash = e.hitFlash > 0;

    if (e.type === 'ddos') {
      ctx.translate(e.x, e.y); ctx.rotate(e.angle);
      ctx.fillStyle = flash ? '#ffffff' : frozen ? '#7de8ff' : '#ff5f2e';
      ctx.strokeStyle = frozen ? '#e0faff' : '#ffd1a8'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-10, -9); ctx.lineTo(-5, 0); ctx.lineTo(-10, 9); ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else if (e.type === 'worm' || e.type === 'miniworm') {
      const step = e.type === 'worm' ? 4 : 3;
      for (let i = e.history.length - 1; i >= 0; i -= step) {
        const pt = e.history[i];
        const frac = 1 - i / Math.max(1, e.history.length);
        const segR = (e.type === 'worm' ? 12 : 7) * (0.55 + frac * 0.45);
        ctx.fillStyle = flash ? '#ffffff' : frozen ? '#8be9ff' : (i % 8 === 0 ? '#27b86a' : '#46f58f');
        ctx.strokeStyle = '#0b2e1b'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, segR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.translate(e.x, e.y); ctx.rotate(e.angle);
      ctx.fillStyle = flash ? '#ffffff' : frozen ? '#c8f6ff' : '#73ffae';
      ctx.beginPath(); ctx.arc(0, 0, e.r * 0.85, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0a1f14'; ctx.fillRect(3, -5, 4, 4); ctx.fillRect(3, 1, 4, 4);
    } else if (e.type === 'trojan') {
      ctx.translate(e.x, e.y);
      if (e.disguised) {
        const bob = Math.sin(e.phase) * 2;
        ctx.fillStyle = flash ? '#ffffff' : '#1b5f9e';
        ctx.strokeStyle = '#7ff4ff'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.roundRect(-16, -15 + bob, 32, 30, 5); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffda59';
        ctx.fillRect(-3, -15 + bob, 6, 30); ctx.fillRect(-16, -3 + bob, 32, 6);
        ctx.fillStyle = '#e8f9ff'; ctx.font = '800 8px Consolas, monospace'; ctx.textAlign = 'center';
        ctx.fillText('UPD.EXE', 0, 26 + bob);
      } else {
        ctx.rotate(Math.sin(e.phase * 2) * 0.08);
        ctx.fillStyle = flash ? '#ffffff' : frozen ? '#8be9ff' : '#ff2f5e';
        ctx.strokeStyle = '#ffb3c4'; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-14, -12); ctx.lineTo(-18, -24); ctx.lineTo(-5, -14); ctx.lineTo(5, -14);
        ctx.lineTo(18, -24); ctx.lineTo(14, -12); ctx.lineTo(18, 8); ctx.lineTo(0, 18); ctx.lineTo(-18, 8);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffe066';
        ctx.beginPath(); ctx.moveTo(-10, -4); ctx.lineTo(-3, 0); ctx.lineTo(-10, 4); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(10, -4); ctx.lineTo(3, 0); ctx.lineTo(10, 4); ctx.closePath(); ctx.fill();
      }
    } else if (e.type === 'phishing') {
      ctx.translate(e.x, e.y);
      const bob = Math.sin(e.phase) * 2.5;
      ctx.fillStyle = flash ? '#ffffff' : frozen ? '#8be9ff' : '#ffca3a';
      ctx.strokeStyle = '#5c4100'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-16, -11 + bob, 32, 22, 3); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-15, -10 + bob); ctx.lineTo(0, 2 + bob); ctx.lineTo(15, -10 + bob); ctx.stroke();
      ctx.strokeStyle = '#ff3e6c'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(0, -11 + bob); ctx.lineTo(0, -21 + bob); ctx.arc(4, -21 + bob, 4, Math.PI, 0, true); ctx.stroke();
    } else if (e.type === 'spyware') {
      ctx.translate(e.x, e.y);
      ctx.fillStyle = frozen ? 'rgba(139,233,255,0.28)' : 'rgba(163, 139, 255, 0.25)';
      ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = flash ? '#ffffff' : '#e7e0ff';
      ctx.strokeStyle = frozen ? '#8be9ff' : '#8b5cf6'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(0, 0, 17, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      const look = Math.atan2(player.y - e.y, player.x - e.x);
      ctx.fillStyle = '#5a23c8'; ctx.beginPath(); ctx.arc(Math.cos(look) * 4, Math.sin(look) * 2.5, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff3e6c'; ctx.beginPath(); ctx.arc(Math.cos(look) * 5, Math.sin(look) * 3, 2.5, 0, Math.PI * 2); ctx.fill();
    } else if (e.type === 'ransomware') {
      ctx.translate(e.x, e.y);
      ctx.strokeStyle = flash ? '#ffffff' : frozen ? '#b8f3ff' : '#e29eff'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, -11, 11, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = flash ? '#ffffff' : frozen ? '#5bcbe8' : '#9c27d6';
      ctx.strokeStyle = '#f0aaff'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.roundRect(-20, -10, 40, 32, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1d052b'; ctx.beginPath(); ctx.arc(0, 4, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(-2.5, 5, 5, 10);
      ctx.fillStyle = '#ffda59'; ctx.fillRect(-12, -3, 6, 4); ctx.fillRect(6, -3, 6, 4);
    } else if (e.type === 'boss') {
      const rage = e.hp < e.maxHp * 0.5;
      ctx.translate(e.x, e.y);
      const aura = ctx.createRadialGradient(0, 0, 14, 0, 0, 76);
      aura.addColorStop(0, rage ? 'rgba(255, 41, 91, 0.58)' : 'rgba(189, 99, 255, 0.48)');
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(0, 0, 76, 0, Math.PI * 2); ctx.fill();

      ctx.save();
      ctx.rotate(animTime * (rage ? 2.6 : 1.3));
      ctx.strokeStyle = frozen ? '#8be9ff' : rage ? '#ff295b' : '#d95bff';
      ctx.fillStyle = '#29081b'; ctx.lineWidth = 3;
      drawHex(ctx, 0, 0, 48, 0); ctx.fill(); ctx.stroke();
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3;
        ctx.fillStyle = rage ? '#ff7092' : '#ff3e6c';
        ctx.beginPath(); ctx.arc(Math.cos(a) * 48, Math.sin(a) * 48, 6.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      ctx.fillStyle = flash ? '#ffffff' : frozen ? '#4fb7db' : (rage ? '#ff1e56' : '#8b1fd6');
      ctx.strokeStyle = '#ffd6e0'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#120317'; ctx.fillRect(-15, -10, 10, 8); ctx.fillRect(5, -10, 10, 8);
      ctx.fillStyle = '#ffea00'; ctx.fillRect(-12, -8, 5, 4); ctx.fillRect(8, -8, 5, 4);
      ctx.fillStyle = '#120317'; ctx.fillRect(-16, 7, 32, 7);
      ctx.fillStyle = rage ? '#ffea00' : '#ff5b83';
      for (let z = -12; z <= 10; z += 6) ctx.fillRect(z, 8, 3, 5);
    }

    ctx.restore();

    if (e.type !== 'boss' && e.hp < e.maxHp && !e.disguised) {
      const w = e.r * 2;
      const pct = Math.max(0, e.hp / e.maxHp);
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
      ctx.fillRect(e.x - w / 2, e.y - e.r - 11, w, 4);
      ctx.fillStyle = (ENEMY_INFO[e.type] || ENEMY_INFO.worm).color;
      ctx.fillRect(e.x - w / 2, e.y - e.r - 11, w * pct, 4);
    }
  }

  function renderXpShards() {
    for (let i = 0; i < xpShards.length; i++) {
      const s = xpShards[i];
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.phase);
      ctx.fillStyle = s.color;
      ctx.shadowColor = s.color; ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(0, -s.r); ctx.lineTo(s.r * 0.72, 0); ctx.lineTo(0, s.r); ctx.lineTo(-s.r * 0.72, 0);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }

  function renderPowerups() {
    for (let i = 0; i < powerups.length; i++) {
      const p = powerups[i];
      if (p.life < 3 && Math.floor(animTime * 10) % 2 === 0) continue;
      const info = POWERUP_INFO[p.type];
      const bob = Math.sin(p.phase) * 3.5;
      ctx.save();
      ctx.translate(p.x, p.y + bob);
      ctx.fillStyle = info.color + '38';
      ctx.beginPath(); ctx.arc(0, 0, 24 + Math.sin(p.phase * 1.5) * 2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#071526'; ctx.strokeStyle = info.color; ctx.lineWidth = 2.6;
      drawHex(ctx, 0, 0, 16, animTime * 1.1); ctx.fill(); ctx.stroke();
      ctx.fillStyle = info.color; ctx.font = '900 15px Consolas, monospace';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(info.icon, 0, 1);
      ctx.restore();
    }
  }

  function renderCrosshair() {
    if (mode !== 'playing' || !mouse.active) return;
    const x = mouse.x; const y = mouse.y;
    const spread = 8 + player.recoil * 1.8;
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = state.overdrive ? '#ff4fa3' : skin.laser;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, spread, 0, Math.PI * 2);
    ctx.stroke();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      ctx.beginPath();
      ctx.moveTo(dx * (spread + 2), dy * (spread + 2));
      ctx.lineTo(dx * (spread + 8), dy * (spread + 8));
      ctx.stroke();
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(0, 0, 2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function renderScene() {
    ctx.save();
    ctx.fillStyle = state.overdrive ? '#0d0618' : '#040a14';
    ctx.fillRect(0, 0, cssW, cssH);

    const sx = state.shake > 0 ? (Math.random() - 0.5) * state.shake * 1.4 : 0;
    const sy = state.shake > 0 ? (Math.random() - 0.5) * state.shake * 1.4 : 0;
    ctx.translate(viewOffX + sx, viewOffY + sy);
    ctx.scale(viewScale, viewScale);

    renderPCBBackground();
    renderTelegraphs();

    // Fale uderzeniowe & EMP
    for (let i = 0; i < state.rings.length; i++) {
      const r = state.rings[i];
      ctx.save();
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = Math.max(0, r.life / r.maxLife);
      ctx.lineWidth = r.width * (r.life / r.maxLife) + 1;
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    for (let i = 0; i < state.empWaves.length; i++) {
      const w = state.empWaves[i];
      const a = Math.max(0, w.life / w.maxLife);
      ctx.save();
      ctx.strokeStyle = `rgba(99, 214, 255, ${a})`;
      ctx.lineWidth = 10 * a + 2;
      drawHex(ctx, w.x, w.y, w.r, animTime * 2); ctx.stroke();
      ctx.restore();
    }

    renderCore();
    renderXpShards();
    renderPowerups();

    for (let i = 0; i < ghostTrail.length; i++) {
      const g = ghostTrail[i];
      renderDefender(ctx, g.x, g.y, g.angle, { alpha: g.life * 2.2, ghost: true });
    }

    for (let i = 0; i < enemies.length; i++) renderEnemy(enemies[i]);

    if (mode === 'playing' && state.lockedTarget && enemies.includes(state.lockedTarget)) {
      const t = state.lockedTarget;
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 242, 156, 0.88)'; ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.arc(t.x, t.y, t.r + 10 + Math.sin(animTime * 12) * 2, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    if (mode !== 'menu') {
      const blink = player.invuln > 0 && Math.floor(animTime * 18) % 2 === 0;
      if (!blink) {
        renderDefender(ctx, player.x, player.y, player.angle, {
          recoil: player.recoil,
          muzzle: player.muzzleFlash > 0,
          shield: player.shieldTimer > 0,
          overclock: player.overclockTimer > 0,
          hitFlash: player.hitFlash > 0
        });
      }

      const totalDrones = getUpg('drone') + (player.droneTimer > 0 ? 1 : 0);
      for (let k = 0; k < totalDrones; k++) {
        const angOff = (k / totalDrones) * Math.PI * 2;
        const dx = player.x + Math.cos(player.droneAngle + angOff) * 52;
        const dy = player.y + Math.sin(player.droneAngle + angOff) * 52;
        ctx.save();
        ctx.translate(dx, dy);
        ctx.fillStyle = '#09241b'; ctx.strokeStyle = '#5effb8'; ctx.lineWidth = 2.2;
        drawHex(ctx, 0, 0, 10, animTime * 3 + k); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#5effb8'; ctx.beginPath(); ctx.arc(0, 0, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    } else {
      const idleAngle = animTime * 0.55;
      const px = CORE_X + Math.cos(idleAngle) * 145;
      const py = CORE_Y + Math.sin(idleAngle) * 110;
      renderDefender(ctx, px, py, idleAngle + Math.PI * 0.5, { alpha: 0.96, scale: 1.1 });
    }

    // Pociski gracza z smugami świetlnymi!
    for (let i = 0; i < bullets.length; i++) {
      const b = bullets[i];
      ctx.save();
      ctx.strokeStyle = b.color;
      ctx.lineWidth = b.nova ? 11 : b.r * 1.15;
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.42;
      ctx.beginPath();
      ctx.moveTo(b.px - b.vx * 0.015, b.py - b.vy * 0.015);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();

      ctx.globalAlpha = 1;
      ctx.translate(b.x, b.y);
      ctx.rotate(Math.atan2(b.vy, b.vx));
      ctx.fillStyle = b.color;
      ctx.shadowColor = b.color; ctx.shadowBlur = b.nova ? 18 : 11;
      ctx.beginPath();
      ctx.roundRect(b.nova ? -22 : -11, b.nova ? -5 : -3, b.nova ? 36 : 18, b.nova ? 10 : 6, 4);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(b.nova ? -8 : -2, -1.4, b.nova ? 14 : 6, 2.8);
      ctx.restore();
    }

    // Pociski wrogów
    for (let i = 0; i < enemyBullets.length; i++) {
      const b = enemyBullets[i];
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.fillStyle = state.freezeTimer > 0 ? '#8be9ff' : b.color;
      ctx.shadowColor = b.color; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.arc(0, 0, b.r, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
      if (b.label === '!') {
        ctx.fillStyle = '#1b0812'; ctx.font = '900 9px Consolas, monospace';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('!', 0, 0.5);
      } else if (b.label === '🔒') {
        ctx.strokeStyle = '#1b0812'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(0, -1.5, 2.2, Math.PI, 0); ctx.stroke();
        ctx.fillStyle = '#1b0812'; ctx.fillRect(-3, -1, 6, 4.5);
      } else {
        ctx.fillStyle = '#1b0812'; ctx.beginPath(); ctx.arc(0, 0, b.r * 0.42, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // Cząsteczki i znaki smugi
    for (let i = 0; i < particles.length; i++) {
      const pt = particles[i];
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      if (pt.char) {
        ctx.font = '800 11px Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(pt.char, pt.x, pt.y);
      } else {
        ctx.fillRect(pt.x - pt.size * 0.5, pt.y - pt.size * 0.5, pt.size, pt.size);
      }
    }
    ctx.globalAlpha = 1;

    // Pływające napisy
    ctx.textAlign = 'center';
    for (let i = 0; i < floatTexts.length; i++) {
      const ft = floatTexts[i];
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.font = `900 ${ft.size}px Consolas, monospace`;
      ctx.fillStyle = '#040a14';
      ctx.fillText(ft.text, ft.x + 1.5, ft.y + 1.5);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.globalAlpha = 1;

    if (state.freezeTimer > 0) {
      ctx.fillStyle = 'rgba(139, 233, 255, 0.08)';
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    }
    if (state.dbHitFlash > 0) {
      ctx.fillStyle = `rgba(255, 45, 95, ${state.dbHitFlash * 0.45})`;
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    }

    renderCrosshair();
    ctx.restore();
  }

  function loop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000));
    lastFrame = now;

    if (mode === 'playing') {
      updateGame(dt);
    } else {
      updateAmbient(dt * 0.65);
    }

    renderScene();
    renderSkinPreview(dt);
    requestAnimationFrame(loop);
  }

  // =========================================================================
  // STEROWANIE I EVENTY
  // =========================================================================
  function toggleAutoAim() {
    autoAim = !autoAim;
    ui.autoAimState.textContent = autoAim ? 'ON' : 'OFF';
    ui.btnAutoAim.classList.toggle('active', autoAim);
    if (mode === 'playing') {
      addFloatText(player.x, player.y - 28, autoAim ? 'AUTO-AIM: ON' : 'AUTO-AIM: OFF', autoAim ? '#38f29c' : '#8ea9c4', 12);
    }
  }

  function toggleMute() {
    const muted = sfx.toggleMute();
    ui.btnMute.classList.toggle('muted', muted);
    ui.btnMute.textContent = muted ? 'OFF' : 'SFX';
  }

  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }

    if (!e.repeat) {
      if (mode === 'levelup') {
        if (e.code === 'Digit1') chooseUpgrade(0);
        else if (e.code === 'Digit2') chooseUpgrade(1);
        else if (e.code === 'Digit3') chooseUpgrade(2);
        return;
      }

      if (e.code === 'KeyM') toggleMute();
      if (e.code === 'KeyQ') toggleAutoAim();

      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (!ui.screenSkin.classList.contains('hidden')) {
          closeSkinWorkshop();
          return;
        }
        if (!ui.screenBestiary.classList.contains('hidden')) {
          setOverlay(returnFromOverlay === 'pause' ? 'pause' : 'menu');
          return;
        }
        if (mode === 'playing') pauseGame();
        else if (mode === 'paused') resumeGame();
        return;
      }

      if (mode === 'playing') {
        if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') triggerDash();
        if (e.code === 'KeyE') triggerEMP(false);
      } else if (mode === 'gameover' && e.code === 'KeyR') {
        startGame();
      } else if (mode === 'menu' && e.code === 'Enter') {
        startGame();
      }
    }

    keys.add(e.code);
  });

  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('blur', () => { keys.clear(); mouse.down = false; });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { keys.clear(); mouse.down = false; }
  });

  canvas.addEventListener('mousemove', (e) => {
    const pt = clientToWorld(e.clientX, e.clientY);
    mouse.x = pt.x; mouse.y = pt.y;
    mouse.active = true; mouse.lastMoveAt = performance.now();
  });
  canvas.addEventListener('mousedown', (e) => {
    if (mode !== 'playing') return;
    sfx.unlock();
    const pt = clientToWorld(e.clientX, e.clientY);
    mouse.x = pt.x; mouse.y = pt.y;
    mouse.active = true; mouse.lastMoveAt = performance.now();
    if (e.button === 0) mouse.down = true;
    if (e.button === 2) triggerEMP(false);
  });
  window.addEventListener('mouseup', (e) => { if (e.button === 0) mouse.down = false; });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  // Przyciski
  ui.btnStart.addEventListener('click', startGame);
  ui.btnRetry.addEventListener('click', startGame);
  ui.btnRestartPause.addEventListener('click', startGame);
  ui.btnResume.addEventListener('click', resumeGame);
  ui.btnPause.addEventListener('click', () => {
    if (mode === 'playing') pauseGame();
    else if (mode === 'paused') resumeGame();
  });
  ui.btnMute.addEventListener('click', toggleMute);
  ui.btnAutoAim.addEventListener('click', toggleAutoAim);
  ui.btnMenuPause.addEventListener('click', goToMenu);
  ui.btnMenuGo.addEventListener('click', goToMenu);

  // Warsztat skina
  ui.btnSkin.addEventListener('click', openSkinWorkshop);
  ui.btnHudSkin.addEventListener('click', openSkinWorkshop);
  ui.btnPauseSkin.addEventListener('click', openSkinWorkshop);
  ui.btnGoSkin.addEventListener('click', openSkinWorkshop);
  ui.btnCloseSkin.addEventListener('click', closeSkinWorkshop);
  ui.btnSkinRandom.addEventListener('click', randomizeSkin);
  ui.btnSkinSave.addEventListener('click', () => {
    saveSkin();
    if (modeBeforeSkin === 'menu' || modeBeforeSkin === 'gameover') {
      startGame();
    } else {
      mode = 'playing';
      lastFrame = performance.now();
      setOverlay(null);
      updateCursorClass();
    }
  });

  // Baza zagrożeń
  ui.btnBestiary.addEventListener('click', () => { returnFromOverlay = 'menu'; setOverlay('bestiary'); });
  ui.btnPauseBestiary.addEventListener('click', () => { returnFromOverlay = 'pause'; setOverlay('bestiary'); });
  ui.btnCloseBestiary.addEventListener('click', () => { setOverlay(returnFromOverlay === 'pause' ? 'pause' : 'menu'); });

  updateCursorClass();
  requestAnimationFrame(loop);
})();
