# Web page and demo video

The project's page, <https://cypiswhywhy.github.io/llm-gtd/>, and the video in it and in the README. The page exists so search engines can find the project.

## Change the page

Edit `docs/index.html`. GitHub Pages serves the `docs/` folder of `main`, so **a push to `main` is live at once**.

- Keep "Getting Things Done" spelled out in the title, the description and the `h1`.
- Keep the `google-site-verification` tag. Removing it ends the verification with Google.
- The install commands and steps repeat [the install page](../usage/install.md). Change them together.
- Keep fonts and images in `docs/assets/`, so the page needs no other site.

`docs/assets/social.png` is the link preview, a 1200×630 screenshot of the page. `docs/.nojekyll` makes Pages serve the files as they are.

## Render the demo video

You need `google-chrome`, `ffmpeg` and Node 22.

```sh
node demo/render.mjs                # writes docs/assets/demo.mp4 and demo.gif
node demo/render.mjs --stills 5,30  # previews single frames and prints where they are
```

`demo/demo.html` is a scripted animation that imitates Obsidian and Claude Code. It is not a recording. The script takes a screenshot of each frame in headless Chrome, and `ffmpeg` joins them.

The dialogue paraphrases what the skills do, so render it again when a skill's visible steps change.

**Known gap:** the video still shows the old install prompt and `/gtd-triage` names ([issue #6](https://github.com/cypiswhywhy/llm-gtd/issues/6)).
