import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

// Render complete, static beats. Neither the browser's animation clock nor
// the time it takes to capture a screen becomes part of the movie's timing.
export function exportWorkshop({ browser, ffmpeg, out, render, width, height, transitions, duration }) {
  const work = mkdtempSync(join(tmpdir(), 'kitestring-workshop-'));
  const scale = Math.max(1, Math.ceil(960 / width));
  const w = 2 * Math.round(width * scale / 2);
  const h = 2 * Math.round(height * scale / 2);
  const pngs = [];
  try {
    for (const beat of ffmpeg ? [0, 1, 2] : [2]) {
      const name = `beat-${beat}`;
      const page = join(work, `${name}.html`);
      const png = join(work, `${name}.png`);
      writeFileSync(join(work, `${name}.svg`), render(beat));
      writeFileSync(page, `<!doctype html><meta charset="utf-8"><style>
        html,body { margin:0; background:white } img { display:block; width:${w}px; height:${h}px }
        </style><img src="${name}.svg" alt="">`);
      execFileSync(browser, [
        '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
        '--force-device-scale-factor=1', `--user-data-dir=${join(work, 'profile')}`,
        `--window-size=${w},${h}`, `--screenshot=${png}`, pathToFileURL(page).href,
      ], { stdio: 'pipe', windowsHide: true });
      const data = readFileSync(png);
      if (data.readUInt32BE(16) !== w || data.readUInt32BE(20) !== h) {
        throw new Error(`Unexpected image dimensions for workshop beat ${beat} (expected ${w} × ${h}).`);
      }
      pngs[beat] = png;
    }

    if (!ffmpeg) {
      copyFileSync(pngs[2], join(out, 'workshop-still.png'));
      return;
    }
    const video = join(work, 'workshop.mp4');
    const fps = 25;
    const [first, second] = transitions;
    const fade = ({ at, fade }) => `xfade=transition=fade:duration=${fade}:offset=${at}`;
    const filters = [
      ...pngs.map((_, i) => `[${i}:v]format=gbrp[b${i}]`),
      `[b0][b1]${fade(first)}[first]`,
      `[first][b2]${fade(second)},scale=out_color_matrix=bt709,format=yuv420p[out]`,
    ].join(';');
    execFileSync(ffmpeg, [
      '-hide_banner', '-loglevel', 'error', '-nostdin', '-filter_complex_threads', '1',
      ...pngs.flatMap((png) => ['-loop', '1', '-framerate', String(fps), '-i', png]),
      '-filter_complex', filters, '-map', '[out]', '-t', String(duration), '-an',
      '-c:v', 'libx264', '-threads', '2', '-preset', 'veryfast', '-crf', '17',
      '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
      '-movflags', '+faststart', video,
    ], { stdio: 'pipe', windowsHide: true });

    copyFileSync(video, join(out, 'workshop.mp4'));
    copyFileSync(pngs[2], join(out, 'workshop-still.png'));
  } finally {
    rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}
