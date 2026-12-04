# EMVORI — Stop 04 · Laat hem vrij

Calvin approved this direction. Narevima and Tyvu sit on the right, with the hawk still perched on Tyvu’s right hand. A near rock crosses from right to left. The release happens during the full occlusion. The reveal follows the hawk directly from above, with valley mist and faster-moving clouds below it.

## Start here

1. Watch `EMVORI_Stop_04_Approved_Preview.mp4` (720 × 1200, 30 fps). This is the visual target.
2. Read `CLAUDE_PROMPT.txt` and `Sequence_Manifest.json`.
3. Use the PNGs in `assets/`. The terrace is a finished panoramic plate. The rock, dorsal hawk and cloud wisps have alpha. The overhead terrain, mist, closer clouds and hawk are placed independently.

The portrait reference pans gently right during the dialogue. At 2.83 s the rock begins entering. The scene changes under its opaque center at 3.85 s, and the rock is completely gone at 4.87 s. The hawk is already gliding overhead on the reveal. The opening cover and overhead cloud motion are part of the composed sequence. The MP4 is a review reference.

## Optional offline render

Run `python3 render_preview.py` from any working directory with Python 3, Pillow, FFmpeg with libx264 and DejaVu Sans/Serif fonts installed. To use different font locations, pass `--serif` and `--sans`. Use `--output` to choose a destination. The renderer reads the included files and writes a local MP4. The integration uses the existing intro engine.

The package covers Stop 04. Read the repo's handoff for 01–03 when wiring the previous moment. The reference starts at Narevima's answer. Retain the preceding question in the game flow and sync the cover to actual narration. See `QA_Report.json` for render checks and the remaining browser and device tests.
