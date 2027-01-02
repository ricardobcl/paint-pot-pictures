// A muted headless Chrome that never outlives the tool that opened it. Every tool here opens its browser with this.
//
//   const { target, quit } = await startChrome(dir);   target is its first page, as DevTools lists it
//   await quit();                                      closes it and deletes its profile, which is kept in dir
//
// A headless Chrome left behind has no window, but macOS still takes it for the Chrome that's open: clicking Chrome in
// the Dock goes to it, and nothing shows. So each one gets a guard, a small shell that waits for this process to end,
// however it ends (an error, Ctrl-C, a time limit, kill -9), and then closes that Chrome and deletes its profile.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// The guard reads from a pipe nobody writes to, so the read ends when this process does. $1 is Chrome, $2 its profile.
const GUARD = `cat > /dev/null
kill "$1" 2> /dev/null
for i in 1 2 3 4 5 6 7 8 9 10; do kill -0 "$1" 2> /dev/null || break; sleep 0.3; done
kill -9 "$1" 2> /dev/null
sleep 0.5
rm -rf "$2"`;

export async function startChrome(dir, flags = []) {
  const profile = fs.mkdtempSync(path.join(dir, 'chrome-'));
  const proc = spawn(CHROME, ['--headless=new', '--mute-audio', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', ...flags, 'about:blank'], { stdio: 'ignore' });
  let over = false;
  const ended = new Promise((r) => { for (const e of ['exit', 'error']) proc.once(e, () => { over = true; r(); }); });
  // detached, so that what stops this process and everything it started doesn't stop the guard too
  const guard = proc.pid && spawn('/bin/sh', ['-c', GUARD, 'guard', proc.pid, profile], { stdio: ['pipe', 'ignore', 'ignore'], detached: true });
  if (guard) { guard.unref(); guard.stdin.unref(); guard.stdin.on('error', () => {}); }
  const quit = async () => {
    if (!over) { proc.kill(); await Promise.race([ended, sleep(3000)]); }
    if (!over) { proc.kill('SIGKILL'); await Promise.race([ended, sleep(1000)]); }
    if (over) guard?.kill('SIGKILL');  // its Chrome is gone, and the number it knows it by can be given to another program
    fs.rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  };
  let port, target;
  for (let i = 0; i < 100 && !port && !over; i++) { try { port = fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch { await sleep(100); } }
  for (let i = 0; port && i < 50 && !target && !over; i++) { try { target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page'); } catch { await sleep(100); } }
  if (!target) { await quit(); throw new Error(`Chrome didn't start: ${CHROME}`); }
  return { target, quit };
}
