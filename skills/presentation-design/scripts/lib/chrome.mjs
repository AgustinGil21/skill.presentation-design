// Drives the installed Chrome, Chromium or Edge from the command line; adds no dependencies.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { cropHeight } from './png.mjs';

export function findChrome(env = process.env, platform = process.platform) {
  if (env.CHROME_PATH) return existsSync(env.CHROME_PATH) ? env.CHROME_PATH : null;
  const candidates = {
    darwin: ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'],
    linux: ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge'],
    win32: [`${env.PROGRAMFILES || 'C:\\Program Files'}\\Google\\Chrome\\Application\\chrome.exe`, `${env['PROGRAMFILES(X86)'] || 'C:\\Program Files (x86)'}\\Microsoft\\Edge\\Application\\msedge.exe`, `${env.LOCALAPPDATA || ''}\\Google\\Chrome\\Application\\chrome.exe`],
  };
  return (candidates[platform] ?? []).find((p) => existsSync(p)) ?? null;
}

// Runs until `done` gives a result: headless Chrome does not always close by itself.
function run(chrome, args, done, timeoutMs) {
  return new Promise((ok, fail) => {
    const child = spawn(chrome, args, { stdio: ['ignore', 'pipe', 'ignore'], detached: process.platform !== 'win32' });
    let out = '';
    const finish = (result, error) => {
      clearInterval(timer);
      try {
        if (process.platform === 'win32') child.kill();
        else process.kill(-child.pid, 'SIGKILL');
      } catch {
        // already closed
      }
      if (error) fail(error);
      else ok(result);
    };
    const started = Date.now();
    const timer = setInterval(() => {
      const result = done(out);
      if (result) finish(result);
      else if (Date.now() - started > timeoutMs) finish(null, new Error('Chrome took too long'));
    }, 150);
    child.stdout.on('data', (d) => (out += d));
    child.on('error', (e) => finish(null, e));
  });
}

export async function withChrome(work) {
  const chrome = findChrome();
  if (!chrome) throw new Error('No Chrome, Chromium or Edge found (set CHROME_PATH).');
  const folder = mkdtempSync(join(tmpdir(), 'deck-chrome-'));
  let count = 0;
  const base = () => ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', '--allow-file-access-from-files', '--virtual-time-budget=5000', `--user-data-dir=${join(folder, `p${count++}`)}`];
  const file = (target) => {
    rmSync(target, { force: true });
    let last = -1;
    return () => {
      const size = existsSync(target) ? statSync(target).size : 0;
      const stable = size > 0 && size === last;
      last = size;
      return stable;
    };
  };
  try {
    return await work({
      dom: (page, [w, h], ready) => run(chrome, [...base(), `--window-size=${w},${h}`, '--dump-dom', pathToFileURL(page).href], (text) => ready(text), 40_000),
      // The page is a little shorter than the window, and what is left below comes out unpainted: a taller window, cut.
      image: async (page, target, [w, h], scale = 1) => {
        await run(chrome, [...base(), `--window-size=${w},${h + 200}`, `--force-device-scale-factor=${scale}`, `--screenshot=${target}`, pathToFileURL(page).href], file(target), 40_000);
        writeFileSync(target, cropHeight(readFileSync(target), Math.round(h * scale)));
      },
      pdf: (page, target) => run(chrome, [...base(), '--no-pdf-header-footer', `--print-to-pdf=${target}`, pathToFileURL(page).href], file(target), 90_000),
    });
  } finally {
    rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}
