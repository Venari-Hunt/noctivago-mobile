import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';

// The real storage code on a file system kept in memory: the phone's modules
// are replaced by the few pieces it uses.
const FAKES = {
  'expo-file-system': `
    export const files = new Map(); // uri -> text or bytes
    export const dirs = new Set();
    export const hooks = { copy: async () => {} };
    const join = (parts) => parts.map((p) => (typeof p === 'string' ? p : p.uri)).join('/');
    export class Directory {
      constructor(...p) { this.uri = join(p); }
      get exists() { return dirs.has(this.uri); }
      create() { this.uri.split('/').forEach((_, i, all) => dirs.add(all.slice(0, i + 1).join('/'))); }
      delete() { dirs.delete(this.uri); for (const k of [...files.keys()]) if (k.startsWith(this.uri + '/')) files.delete(k); }
      list() { return [...dirs].filter((d) => d.startsWith(this.uri + '/') && !d.slice(this.uri.length + 1).includes('/')).map((d) => new Directory(d)); }
    }
    export class File {
      constructor(...p) { this.uri = join(p); }
      get exists() { return files.has(this.uri); }
      create() { files.set(this.uri, ''); }
      writeSync(v) { files.set(this.uri, v); }
      textSync() { return files.get(this.uri); }
      delete() { files.delete(this.uri); }
      async copy(to) { if (!this.exists) throw new Error('no file ' + this.uri); const v = files.get(this.uri); await hooks.copy(this, to); files.set(to.uri, v); }
    }
    export const Paths = { document: 'doc', cache: 'cache' };`,
  'expo-constants': 'export default {};',
  'expo-document-picker': 'export {};',
  'react-native-audio-api': 'export const decodeAudioData = async () => ({ duration: 1 });',
};
registerHooks({
  resolve(specifier, context, next) {
    if (FAKES[specifier]) return { url: `fake:${specifier}`, shortCircuit: true };
    if (specifier.startsWith('.') && !/\.\w+$/.test(specifier)) {
      const url = new URL(`${specifier}.ts`, context.parentURL);
      if (existsSync(fileURLToPath(url))) return next(url.href, context);
    }
    return next(specifier, context);
  },
  load: (url, context, next) => (url.startsWith('fake:') ? { format: 'module', source: FAKES[url.slice(5)], shortCircuit: true } : next(url, context)),
});
const { files, dirs, hooks } = await import('expo-file-system');
const storage = await import('../src/player/storage.ts');

const librarySound = (name) => {
  files.set(`doc/library/${name}/audio.ogg`, name);
  return { id: name, name, fileName: `${name}.ogg`, ext: 'ogg', tags: [], durationSeconds: 1, addedAt: 1 };
};
const missingAudio = (mix) => mix.sounds.map((_, i) => storage.audioUri(mix, i)).filter((uri) => !files.has(uri));
const saved = (id) => storage.listPresets().find((p) => p.id === id);
const fresh = async () => {
  files.clear();
  dirs.clear();
  hooks.copy = async () => {};
  return storage.addLibrarySounds(storage.createPreset(), [librarySound('Rain'), librarySound('Owl')]);
};

test('a sound removed while others are copied in stays removed, and every sound has its audio', async () => {
  let now = await fresh();
  let once = true;
  hooks.copy = async () => {
    if (once) now = storage.removeSound(now, 0);
    once = false;
  };
  await storage.addLibrarySounds(now, [librarySound('Wind')], () => now);
  assert.deepEqual(saved(now.id).sounds.map((s) => s.name), ['Owl', 'Wind']);
  assert.deepEqual(missingAudio(saved(now.id)), []);
});

test('two library sounds with one name get a file each', async () => {
  const mix = await fresh();
  const wind = librarySound('Wind');
  const next = await storage.addLibrarySounds(mix, [wind, wind]);
  assert.equal(new Set(next.sounds.map((s) => s.file)).size, 4);
  assert.deepEqual(missingAudio(next), []);
});

test('a copy lands on the mix as it is now; one of a sound that is gone leaves nothing behind', async () => {
  let now = await fresh();
  hooks.copy = async () => { now = storage.removeSound(now, 0); };
  await storage.duplicateSound(now, 1, () => now);
  assert.deepEqual(saved(now.id).sounds.map((s) => s.name), ['Owl', 'Owl copy']);
  now = await fresh();
  hooks.copy = async () => { now = storage.removeSound(now, 0); };
  await assert.rejects(storage.duplicateSound(now, 0, () => now), /was removed/);
  assert.deepEqual(saved(now.id).sounds.map((s) => s.name), ['Owl']);
  assert.equal([...files.keys()].filter((f) => f.includes('copy')).length, 0);
});

test('an import never takes the place of a mix made on the phone', async () => {
  const mine = await fresh();
  const entries = {
    'preset.json': new TextEncoder().encode(JSON.stringify({ format: 'noctivago-preset', phone: { version: 1 }, name: 'New mix', sounds: [{ name: 'Sea', bundleName: 'sea.ogg' }] })),
    'audio/sea.ogg': new Uint8Array([1]),
  };
  const first = await storage.importEntries(entries);
  assert.equal(first.name, 'New mix 2');
  await new Promise((r) => setTimeout(r, 5)); // folders are named by the millisecond
  await storage.importEntries(entries);
  assert.deepEqual(storage.listPresets().map((p) => p.name).sort(), ['New mix', 'New mix 2']);
  assert.deepEqual(missingAudio(saved(mine.id)), []);
});
