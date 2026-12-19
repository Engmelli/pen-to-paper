# Rendering a lesson

## Setup

Set `SKILL` to the directory containing `SKILL.md` and `WORK` to your project directory. Use Python 3, Node.js with Playwright and Chromium, FFmpeg with libx264, AAC and mov_text, and ffprobe.

Playwright may be installed in the project or accessible through Node's module lookup. For a new local project without these browser dependencies, install Playwright in that project and its Chromium runtime with the user's usual package manager. CHROMIUM_PATH can point at a compatible existing executable. Render only trusted scene code. The browser loads the drawing code locally and blocks page network requests.

## Prepare the lesson

Create a directory at `$WORK/lesson` with three inputs.

- **lesson.json** holds the narration, timing, chapters, and optional quiz.
- **scene.js** defines `window.draw` using the drawing contract below.
- **audio/** holds one WAV file per beat, named after its ID. Use mono signed 16-bit PCM at 24 kHz.

### Lesson data

The top-level JSON object needs a `title`, a `lang` code (`eng` or `ara`), and an ordered array named `beats`. For English speech generation, `voice` and `speed` are optional.

| Beat field | Requirement |
|---|---|
| `id` | Unique string of letters A–Z or a–z, digits, underscores, or hyphens. Use the same ID for the corresponding WAV filename. |
| `text` | Caption text. The optional `spoken` field overrides pronunciation for speech generation. |
| `chapter` | Required on the first beat and at each new chapter. |
| `hold` | Optional pause in seconds after the narration. Defaults to 0.5. |
| `question` | Optional object with `prompt`, an array of `choices`, a zero-based `answer` index, `hint`, and `why`. Set `hold` to at least one second and put the solution in the next beat. |

### Speech

For English, the optional local helper uses kokoro-onnx and NumPy in an existing compatible Python environment. It expects kokoro-v1.0.onnx and voices-v1.0.bin under ~/.cache/kokoro or a directory supplied with --model-dir.

    python3 "$SKILL/scripts/narrate.py" "$WORK/lesson"

The helper skips existing audio. Use new IDs or a new take directory for revisions. Use the optional spoken field for a pronunciation override while keeping the caption exact. Listen to A, I, E, B, V, English acronyms, minus signs, decimal points and all computed numbers.

For Arabic use natural Saudi phrasing. For example, use Hamsa Saly when available and authorized. Supply authorized takes or generate them through a voice provider authorized for the current project. Keep credentials outside the project. Language-specific UI labels in assets/player.html can be localized in a project copy.

For longer takes, mark the actual word onsets in a separate cue list or use timing data returned by the voice system. For a translation retain the same sequence of decisions. Map each corresponding spoken phrase to its original action. Interpolate only between these anchors. Check the new recording by ear. Check the timing in `scene.js` whenever the voice changes.

### Drawing contract

The canvas is 1600 × 900 at 20 fps. The renderer calls window.draw with the beat fields, zero-based index, local t, elapsed total, voice duration, duration including hold, and progress through the voice from 0 to 1. timeline.beats includes start frame and length. Derive every pose from time so seeking or sampling frames preserves the state.

Reuse assets/pen.js and assets/nib.js. They provide the drawing context g, local, line, rect, circle, txt, ar, handwritten, scrawl, penTip, oval, swish, ease, cl and mix. Text can use a readable system sans-serif. Stroke glyphs cover common math and selected Latin characters. For new symbols and Arabic use properly shaped text or extend the paths. Use an active pen, a soft crop, and visibly carried numbers when helpful. Avoid maintaining a row of repeating summary text that competes with the action.

| Element | Reference treatment |
|---|---|
| Concept and Pen | Ivory dotted paper #fffdf6, navy #122d50, blue working ink #1354c6 |
| Active evidence | Yellow #ffdf60 under a value or along the active path |
| Confirm or reject | Green #017859 for confirmed work, red #b5342a for the rejected mark. Reinforce color with a check or strike. |
| Exam | Paper sheet on pale lilac, ruled rows, dark headings and purple #5031a3 entries |
| Movement | Travel from source to target, pause at the destination, keep prior marks readable |

## Render and verify

Run the builder with a new or empty output directory.

```sh
python3 "$SKILL/scripts/build.py" "$WORK/lesson" "$WORK/out"
```

The output includes `lesson.mp4`, `watch.html`, captions, chapter times, a timing manifest, and previews in `proof/`. Keep the player and video together. Exit fullscreen to use the quiz.

The builder checks frame count, chapters, stream durations, and decoding. Verify the solution independently, listen for pronunciation issues, and inspect frames around each key decision. Test both correct and incorrect answers for each quiz question.
