# Setup guide

This app has no backend — all progress is stored locally in the browser on
each device, so there's nothing to configure. You just need to put the files
somewhere both your PC and iPhone can reach.

## Try it locally first

Open [index.html](index.html) directly in a browser to try it out. (The
offline/install features need it served over http(s), not opened as a
`file://` path — see deployment below for that.)

## Put it online (GitHub Pages)

```bash
git init
git add .
git commit -m "Kana and kanji flashcards app"
```

Create a new empty repo on github.com (don't initialize it with a README),
then push:

```bash
git remote add origin https://github.com/YOUR_USERNAME/kana-flashcards.git
git branch -M main
git push -u origin main
```

In the repo on GitHub: **Settings > Pages > Source > Deploy from a branch**,
pick `main` / `root`, save. After a minute it's live at
`https://YOUR_USERNAME.github.io/kana-flashcards/`.

## Install on iPhone

1. Open the URL above in **Safari**.
2. Tap the **Share** icon > **Add to Home Screen**.
3. Launch it from the home screen icon — it runs full-screen like a native
   app and works offline after the first load.

## Use on PC

Just open the URL in any browser. Chrome/Edge will offer to "install" it
as an app (icon in the address bar) if you want it in its own window.

## What's included

- All 46 basic hiragana + 25 dakuten/handakuten (が, ぱ, etc.) — 71 total
- Same set for katakana — 71 total
- Top 50 most common kanji with meaning, on'yomi, and kun'yomi
- **Study mode**: flip cards, mark "Still learning" / "Got it"
- **Quiz mode**: multiple choice, auto-generates from whichever categories
  are selected
- Progress is tracked per character (a simple spaced-repetition weighting)
  so cards you struggle with show up more often
