# Local character speech checkpoint

These are pre-rendered original neural speech performances, not recordings of professional actors. No browser text-to-speech, downloaded film/TV character voices, music, or impersonations. The offline engine is Kokoro-82M v1.0, distributed under Apache 2.0, with stock styles and selected blends. See the [original model card](https://huggingface.co/hexgrad/Kokoro-82M) and [ONNX implementation](https://github.com/thewh1teagle/kokoro-onnx). The upstream model card reports permissive/noncopyrighted training audio and supports production deployments. The model weights are not included in this game pack; only new speech assets are. Character content remains the existing game dialogue adapted from the owner's comic files.

The manifest lists only individually rendered OGG files, with exact character and dialogue keys. Missing lines remain unvoiced, retaining subtitles. Black Bolt has no generated speech. Assets are 24 kHz mono Vorbis recordings compatible with the existing recording-only playback director. Generation is resumable offline using `scripts/render-voices256.py`, the downloaded licensed weights, and Python dependencies `kokoro-onnx`, `onnxruntime`, `numpy`, `soundfile` and FFmpeg.

## Provenance

- ONNX conversion: official `thewh1teagle/kokoro-onnx` release `model-files-v1.1`, `kokoro-v1.0.onnx` SHA-256 `beb0d1848dee9a49da392cc3df26958d46cfa35d321edf434f52949153f0df3a`.
- Bundled stock style vectors `voices-v1.0.bin` SHA-256 `bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d`.
- Runtime: kokoro-onnx 0.6.1, ONNX Runtime 1.32.0, local CPU. No external speech generation service was used.
- A local independent Whisper Tiny recognizer recovered the three full original cast-audition sentences (Sharon, Johnny, Ben). It misrecognized some unusual names or colloquial sounds in short game cues, so this is not proof of perfect pronunciation or professional voice acting. Full subjective listening is not available from the assistant's browser-control tools.

## First checkpoint coverage

54 actual game clips, 36 speaking identities: 27 Annual 17 story lines distributed among all 15 adapted speakers, eight walk-by pedestrian lines, five named speaking Inhumans, 13 exact resident clues and one Mayor line. This is 202.46 seconds of speech; 1,295,631 bytes of OGG audio. The remaining 167 Annual 17 story cues and additional dialogue are not yet voiced. Every selected file passed local format, finite signal, level and duration checks; no clipping. All 54 exact keys matched the existing cue inventory or actual game source. Black Bolt remains silent.

## Build 2.57 integration

Both the main game and Sharon story import the updated manifest with a new cache key. Voices default to on (and can be disabled in the menu), independent of captions. Free-roam dialogue selects available exact recorded lines; the Inhuman meeting and Medusa's wedding now call the existing recording director. Opening panel and telephone caption holds respect the audio file duration.

Actual rendered main-game browser QA opened King County free roam and confirmed an OGG pedestrian voice reached the media playing event with no browser speech synthesis calls or page errors. The separate Sharon story smoke test timed out loading the 3D page; complete story playback and physical iPhone/controller checks are not claimed. The independent director tests exercise mapped playback and browser decoding for the full voice pack.

## Build 2.61 complete Annual 17 voice coverage

All 194 existing Annual 17 story cues plus 35 existing resident, pedestrian and named royal cues are now present: 229 mapped OGG clips, 36 speaking identities, 1123.13 seconds and 7,061,643 bytes. Waveform verification passed all clips (mono 24 kHz, finite, no clipping or silence, matching duration). Real Chromium playback and decode succeeded for all 229; missing cues remain silent with subtitles. Black Bolt remains silent. These are original offline neural speech performances, not human voice actors. Annual 18 is not fully voiced. Neither browser TTS nor protected actor clips are used.
