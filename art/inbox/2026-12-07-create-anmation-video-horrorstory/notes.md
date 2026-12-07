# Notes: horror story video (preview v1)

What's here:
- `preview-v1.mp4`: the 20-second preview, as asked ("make it 20 seconds only as preview").
- `thumbnail-v1.png` and `preview-v1-frames.png`: a thumbnail, and six frames from the preview.
- `script.md`: the preview, shot by shot, and the plan for the whole film (19 scenes, about 4 minutes).
- `source/`: how it's made. Every picture is drawn in code on a canvas and every sound is synthesized: no stock footage, music or samples, so there's nothing to license. `PREVIEW=1 node audio.js build && PREVIEW=1 node render.js build/picture.mp4 && node mux.js build build/preview.mp4 && PREVIEW=1 node check.js build build/preview.mp4` (needs Node, ffmpeg, Playwright, `@fontsource/bangers` and `@fontsource/comic-neue`).

## The acceptance criterion: "the sound effects are perfect"

Made checkable in `source/check.js`, which passes on this preview:
- **In sync**: every effect starts within 0.1 s of what you see (thunder 2 ms, creak 25 ms, rumble 3 ms, crash 2 ms), and each has a picture at that same moment: a sound word, the lightning, the door moving, the wave rising.
- **Never covered**: the music ducks 10 dB under every effect; each effect is 7 to 17 dB above it.
- **Loudness**: −14.5 LUFS (what YouTube plays at), true peak −3.7 dBTP, so nothing clips on any speaker.
- One timeline drives picture and sound, so a change in timing moves both.

What a check can't tell: whether it *sounds* right. Listen with headphones and say which sound is off.

## Facts and legend

True (Northern Lighthouse Board records, the 1901 report by Robert Muirhead):
- The relief ship *Hesperus* arrived on 26 December 1900. Relief keeper Joseph Moore found the gate and the door shut, the beds unmade, the clock stopped, and no one there.
- The keepers were James Ducat, Thomas Marshall and Donald MacArthur. Two oilskin coats were gone; one was still on its hook.
- The west landing was badly damaged by the sea; the official explanation is that the three were swept away by a huge wave.

Legend (only told as legend in the film, never as fact):
- The dramatic log-book entries ("Storm ended, sea calm. God is over all.") come from a 1912 poem and later retellings; no such entries are in the records.
- Sea serpents, a ghost ship, kidnapping: stories, nothing more.

In the preview, the wave is shown as the official explanation, not as a certainty: the full film ends on "why" and the legends, marked as such.

## Choices
- The door: in the record the relief keeper opens it; in the preview it swings open as he arrives, to make it eerie. Say if it should stay closer to the record.
- The keepers aren't shown as real likenesses: small figures in oilskins, no faces.
