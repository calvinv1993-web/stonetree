# EMVORI — continuous panorama, stops 01–02

This is the original Claude handoff archive, stored in five numbered parts to fit the upload limit. It includes the artwork, interactive HTML reference, MP4, manifest, QA report and integration brief.

From the repository root, join and verify the archive in a temporary directory.

```sh
work_dir="$(mktemp -d)"
archive="$work_dir/EMVORI_Continuous_01_02_Claude.zip"
cat docs/emvori/continuous-01-02/EMVORI_Continuous_01_02_Claude.zip.part-0[1-5] > "$archive"
printf '%s  %s\n' '5660b432c913669d3b1e9dd532e956909431149aaa4fb946716d9949c3917233' "$archive" | sha256sum -c - &&
  unzip -q "$archive" -d "$work_dir/reference"
```

Read `AGENTS.md` and `docs/emvori/APPROVED_VISUAL_AND_NARRATIVE_DIRECTION.md`. In the unpacked reference, start with `CLAUDE_PROMPT.txt`, `README.md`, `Sequence_Manifest.json` and `QA_Report.json`. Review the HTML and MP4 together. The original prototype has harness results. Browser rendering and physical iPhone/PWA testing remain open.
