/**
 * Authored voice playback for Fantastic Four: Legacy.
 * No browser text-to-speech is used here. Add individually recorded .mp3 files
 * to audio/voices/ using the names below; a missing take leaves subtitle text
 * visible instead of substituting a synthetic voice.
 */
const voiceAliases = {
  "mr fantastic": "reed",
  "reed richards": "reed",
  "the thing": "ben",
  "ben grimm": "ben",
  "human torch": "johnny",
  "johnny storm": "johnny",
  "invisible woman": "sue",
  "sue storm": "sue",
  "sharon": "sharon",
  "mayor": "mayor",
  "resident": "civilian",
};

const voiceBarks = {
  ben: { default: "ben-clobber.mp3", clobber: "ben-clobber.mp3" },
  reed: { default: "reed-briefing.mp3" },
  johnny: { default: "johnny-ready.mp3" },
  sue: { default: "sue-ready.mp3" },
  sharon: { default: "sharon-warning.mp3" },
  mayor: { default: "mayor-address.mp3" },
  martha: { default: "martha-greeting.mp3" },
  eli: { default: "eli-greeting.mp3" },
  ruth: { default: "ruth-greeting.mp3" },
  frank: { default: "frank-greeting.mp3" },
  nora: { default: "nora-greeting.mp3" },
  cal: { default: "cal-greeting.mp3" },
  civilian: { default: "civilian-greeting.mp3" },
  guest: { default: "guest-greeting.mp3" },
};

export class VoiceDirector {
  constructor({ baseUrl = "./audio/voices/" } = {}) {
    this.baseUrl = baseUrl;
    this.current = null;
    this.enabled = true;
    this.recent = new Map();
  }

  stop() {
    if (!this.current) return;
    this.current.pause();
    this.current.currentTime = 0;
    this.current = null;
  }

  resolveSpeaker(name = "") {
    const normalized = name.trim().toLowerCase();
    return voiceAliases[normalized] || normalized.replace(/[^a-z]/g, "") || "civilian";
  }

  chooseTake(speaker, text = "") {
    const set = voiceBarks[speaker] || voiceBarks.civilian;
    return /clobberin/i.test(text) && set.clobber ? set.clobber : set.default;
  }

  play(name, text, { volume = 0.92 } = {}) {
    if (!this.enabled || !text) return false;
    const speaker = this.resolveSpeaker(name);
    const take = this.chooseTake(speaker, text);
    const key = speaker + ":" + take;
    const now = performance.now();
    if (now - (this.recent.get(key) || 0) < 4000) return false;
    this.recent.set(key, now);

    this.stop();
    const audio = new Audio(this.baseUrl + take);
    audio.preload = "auto";
    audio.volume = Math.max(0, Math.min(1, volume));
    audio.onended = () => { if (this.current === audio) this.current = null; };
    audio.onerror = () => { if (this.current === audio) this.current = null; };
    this.current = audio;
    audio.play().catch(() => { if (this.current === audio) this.current = null; });
    return true;
  }
}
