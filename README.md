# Pen to Paper

Teach a concept visually, then give the learner an exam question they can solve on paper. Pen to Paper is a study video skill for coding agents. It pairs narration with animated diagrams, handwritten calculations, and pauses for the learner to predict the next step.

## Use the skill

Clone the repository into your skills directory. For Codex, use the following command if the destination is empty.

```sh
git clone https://github.com/Engmelli/pen-to-paper.git ~/.codex/skills/pen-to-paper
```

Start a new session, attach your course materials, and ask `$pen-to-paper` for a lesson. Specify the topic, language, and type of practice you want.

For another agent, point it to [SKILL.md](SKILL.md). The [teaching guide](references/teaching.md) covers pacing and visual cues.

## Render a lesson

Use Python 3, Node.js, Playwright, Chromium, FFmpeg, and ffprobe. Follow the [rendering guide](references/production.md) to prepare your lesson folder, then run these commands from the repository root.

```sh
npm install --no-save --no-package-lock playwright
npx playwright install chromium
python3 scripts/build.py /path/to/lesson /path/to/output
```

Choose an empty output directory. Open `watch.html` for interactive practice or play `lesson.mp4` directly. Keep both files together when sharing the player.
