# Rebuild the receipt film

The two themes share one 14-second, 24 fps HyperFrames composition and GSAP timeline. The reduced-motion layout is a separate full-story illustration. The authoring SVG inside the composition is drawn into the delivered WebP, PNG and MP4 files.

## Local build

1. Install Node 22.19+ and an FFmpeg build with libwebp animation and libx264. Put FFmpeg and FFprobe on PATH. The verified build used Windows, Node 24.18.0, Chrome Headless Shell 158.0.8127.88, Georgia, Arial and Arial Narrow. Other system fonts can change line metrics.
2. From this folder, run `npm ci --ignore-scripts --no-audit --no-fund`, then `npx --no-install hyperframes browser ensure`. Both rendering packages are pinned. For a private working cache, set `HYPERFRAMES_CACHE_DIR` and `HYPERFRAMES_CONFIG_DIR` to local folders first. A compatible installed browser can be named with `HYPERFRAMES_BROWSER_PATH` and `PRODUCER_HEADLESS_SHELL_PATH`.
3. Run `npm run build`. It renders one composition at a time with one capture worker, stores the PNG masters under ignored `.work/` and writes five media files beside the other README images in `assets/`. To make one output group, use `node build.cjs light`, `dark`, `light-still`, or `dark-still`. The light group produces the post MP4 as well. `FFMPEG` overrides the encoder executable.

The one-play lossless WebPs hold the settled proof. The reduced-motion PNGs include the printed order, the person's actual words, the detachable suggestion, the two real excerpts, scores and qualification. The README chooses its stills with `prefers-reduced-motion` before selecting an animated theme.

## Sources and credits

The film's original code and drawings follow this repository's MIT licence. The two runtime dependencies are installed separately. Build intermediates contain a local copy of the GSAP browser runtime. Release files contain rendered media. System fonts are rendered locally.

| Source | Discovery | Licence and contribution |
|---|---|---|
| [HeyGen HyperFrames](https://github.com/heygen-com/hyperframes/tree/9292cfb86624269835ee4ed1ebcb9e64dbcfda1c) | [Telegram 1406](https://t.me/hackernewsgithubprojects/1406), search `hyperframes`. Also linked by [FrankX, post 15242](https://t.me/hackernewsgithubprojects/15242) from `Remotion`. | Apache-2.0. Local CLI 0.10.4 rendered the registered GSAP timeline into PNG masters. |
| [GreenSock GSAP](https://github.com/greensock/GSAP) and [official timeline skill](https://github.com/greensock/gsap-skills/tree/aed9cfd3277740755f6bfc1155c7aa645403b760) | [Telegram 3329](https://t.me/hackernewsgithubprojects/3329), searches `GSAP` and `tween`. | GSAP 3.15.1 uses the [no-charge Standard License](https://gsap.com/community/standard-license/). The guide is MIT. Its overlapping timeline technique coordinates feed, grip, tear and release. |
| [Sunwood AI Labs Motion Reel](https://github.com/sunwood-ai-labs/hyperframes-motion-reel-skill/tree/be78681a88a70f1f66c82275299fe569a9a9fcaa) | [Telegram 12044](https://t.me/hackernewsgithubprojects/12044), `HyperFrames`. | MIT. Its masked reveals, overshoot and SVG stroke-draw techniques informed the slot mask, paper settle, string draw and perforation tear. |
| [Charlie Hills, Motion Graphics Skills](https://github.com/charlie947/motion-graphics-skills/tree/229022ebca76972e119e36ada23a1648d51665ab) | [Telegram 10847](https://t.me/hackernewsgithubprojects/10847), `product launch film` via [11633](https://t.me/hackernewsgithubprojects/11633), also `after effects`. | MIT. Its loop-cover workflow starts on an already composed, legible image. Here the full question and ticket are readable on frame one, and the film holds its evidence on the last frame. |
| [FFmpeg](https://ffmpeg.org/legal.html) | Local encoding dependency of the rendering workflow, also described in [Every Frame Is Code, post 15650](https://t.me/hackernewsgithubprojects/15650), `motion graphics`. | The local executable reports GPLv3 or later. It creates lossless WebP and H.264 from PNGs. No FFmpeg binary or third-party skill text is distributed in the candidate. |

The illustrated Redis vignette is fictional. The plain instruction, brief excerpts, and Room scores come from [Evidence, section 1](../../../docs/evidence.md#1-a-real-request). The finished-work qualification refers to [section 6](../../../docs/evidence.md#6-finished-work). The tear is the person's choice.
