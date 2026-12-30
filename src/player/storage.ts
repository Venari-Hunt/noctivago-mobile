import { Directory, File, Paths } from 'expo-file-system';
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';
import { extensionOf, type LibrarySound } from '../library/domain/library';
import { addFromMix, soundAudioUri } from '../library/storage';
import {
  appendSound,
  audioFileName,
  copySoundInto,
  duplicateSoundAt,
  emptyManifest,
  importPlan,
  removeSoundAt,
  renamed,
  shareManifest,
  soundFile,
  uniqueName,
  withFiles,
} from './domain/mixEdit';
import { isPhoneManifest, phoneLayer } from '../community/domain/community';
import { MANIFEST_NAME, presetFolderName, readPhonePreset, zipNameAsUtf8, type PhonePreset } from './domain/presetFile';
import { getSettings } from '../settings/store';

// Mixes (imported or made on the phone) live in the app's own storage, one
// folder each:
//   presets/<folder>/saved.json     SavedPreset (below)
//   presets/<folder>/audio/<file>   each sound's audio (mixEdit.soundFile)
// The original zip is not kept; its audio is all the phone needs. A sound
// added from the library is copied in, so deleting it from the library
// leaves the mix whole. An imported mix's sounds also join the library
// (`addMixToLibrary`).

export type SavedPreset = PhonePreset & {
  id: string;
  master: number;
  importedAt: number;
};

const SAVED_NAME = 'saved.json';

function root() {
  const dir = new Directory(Paths.document, 'presets');
  if (!dir.exists) dir.create({ intermediates: true });
  return dir;
}

function audioDir(preset: SavedPreset) {
  return new Directory(root(), preset.id, 'audio');
}

export function audioUri(preset: SavedPreset, index: number) {
  return new File(audioDir(preset), soundFile(preset.sounds[index], index)).uri;
}

export function listPresets(): SavedPreset[] {
  const out: SavedPreset[] = [];
  for (const item of root().list()) {
    if (!(item instanceof Directory)) continue;
    const file = new File(item, SAVED_NAME);
    if (!file.exists) continue;
    try {
      out.push(JSON.parse(file.textSync()));
    } catch {
      // A half-written import (app killed mid-write): not listed.
    }
  }
  return out.sort((a, b) => b.importedAt - a.importedAt);
}

export function savePreset(preset: SavedPreset) {
  new File(root(), preset.id, SAVED_NAME).writeSync(JSON.stringify(preset));
}

export function deletePreset(preset: SavedPreset) {
  const dir = new Directory(root(), preset.id);
  if (dir.exists) dir.delete();
}

// An empty mix, saved right away so it shows in Mixes.
export function createPreset(): SavedPreset {
  const now = Date.now();
  const name = uniqueName('New mix', listPresets().map((p) => p.name));
  const preset: SavedPreset = { name, sounds: [], manifest: emptyManifest(name), id: presetFolderName(name, now), master: 0.8, importedAt: now };
  audioDir(preset).create({ intermediates: true });
  savePreset(preset);
  return preset;
}

export function renamePreset(preset: SavedPreset, name: string): SavedPreset {
  const next = renamed(preset, name);
  savePreset(next);
  return next;
}

// "Save a copy": a new folder with its own copy of the audio.
export async function copyPreset(preset: SavedPreset, name: string): Promise<SavedPreset> {
  const now = Date.now();
  const copy: SavedPreset = { ...renamed(withFiles(preset), name), id: presetFolderName(name, now), importedAt: now };
  const dir = audioDir(copy);
  dir.create({ intermediates: true });
  try {
    for (const [i, s] of preset.sounds.entries()) {
      await new File(audioDir(preset), soundFile(s, i)).copy(new File(dir, soundFile(s, i)));
    }
    savePreset(copy);
    return copy;
  } catch (e) {
    new Directory(root(), copy.id).delete();
    throw e;
  }
}

// Copies library sounds into the mix, at the end, as plain loops.
// `latest`: the mix as it is once the copying is done. The player's cards stay
// live meanwhile, and saving the mix as it was before would bring back a sound
// removed in between, whose audio is gone: the mix would never load again.
export async function addLibrarySounds(preset: SavedPreset, sounds: LibrarySound[], latest = () => preset): Promise<SavedPreset> {
  const dir = audioDir(preset);
  if (!dir.exists) dir.create({ intermediates: true });
  const taken = preset.sounds.map(soundFile);
  const files: string[] = [];
  for (const sound of sounds) {
    const file = audioFileName(sound.name, sound.ext, [...taken, ...files]);
    await new File(soundAudioUri(sound)).copy(new File(dir, file));
    files.push(file);
  }
  let next = withFiles(latest());
  sounds.forEach((sound, i) => {
    next = appendSound(next, sound, files[i], getSettings().newSoundVolume);
  });
  savePreset(next);
  return next;
}

/** Adds a copy of sound `index` (its own audio file) at the end of the mix.
 * `latest`: see `addLibrarySounds`. */
export async function duplicateSound(preset: SavedPreset, index: number, latest = () => preset): Promise<SavedPreset> {
  const pinned = withFiles(preset);
  const from = pinned.sounds[index];
  const dir = audioDir(pinned);
  const source = soundFile(from, index);
  const ext = source.includes('.') ? source.slice(source.lastIndexOf('.') + 1) : 'ogg';
  const file = audioFileName(`${from.name} copy`, ext, pinned.sounds.map((s, i) => soundFile(s, i)));
  const copy = new File(dir, file);
  await new File(dir, source).copy(copy);
  const now = withFiles(latest());
  const at = now.sounds.findIndex((s, i) => soundFile(s, i) === source);
  if (at < 0) {
    copy.delete();
    throw new Error(`"${from.name}" was removed before its copy was ready.`);
  }
  const next = duplicateSoundAt(now, at, file);
  savePreset(next);
  return next;
}

/** Puts a copy of sound `index` of `from` (own audio file) into another mix. */
export async function copySoundToMix(from: SavedPreset, index: number, target: SavedPreset): Promise<SavedPreset> {
  const src = withFiles(from);
  const pinned = withFiles(target);
  const source = soundFile(src.sounds[index], index);
  const ext = source.includes('.') ? source.slice(source.lastIndexOf('.') + 1) : 'ogg';
  const dir = audioDir(pinned);
  if (!dir.exists) dir.create({ intermediates: true });
  const file = audioFileName(src.sounds[index].name, ext, pinned.sounds.map((s, i) => soundFile(s, i)));
  await new File(audioDir(src), source).copy(new File(dir, file));
  const next = copySoundInto(pinned, src, index, file);
  savePreset(next);
  return next;
}

export function removeSound(preset: SavedPreset, index: number): SavedPreset {
  const audio = new File(audioDir(preset), soundFile(preset.sounds[index], index));
  const next = removeSoundAt(preset, index);
  savePreset(next);
  if (audio.exists) audio.delete();
  return next;
}

// Writes the mix as a .ncvpreset in the cache, ready for the share sheet.
// Same format as the desktop's "For phone" export, so it imports on the
// phone and on the PC.
export async function writeShareFile(preset: SavedPreset): Promise<string> {
  const { manifest, audio } = shareManifest(preset, new Date().toISOString());
  const entries: Record<string, Uint8Array> = { [MANIFEST_NAME]: strToU8(JSON.stringify(manifest, null, 2)) };
  for (const a of audio) entries[a.zipName] = await new File(audioDir(preset), a.file).bytes();
  // Audio is already compressed: stored, not deflated.
  const zip = zipSync(entries, { level: 0 });
  const file = new File(Paths.cache, `${preset.name.replace(/[\\/:*?"<>|]/g, ' ').trim() || 'Mix'}.ncvpreset`);
  if (file.exists) file.delete();
  file.create();
  file.writeSync(zip);
  return file.uri;
}

// Opens the system file picker and imports the chosen phone preset.
// Returns the saved preset, null when cancelled, or throws a readable Error.
export async function importFromPicker(): Promise<SavedPreset | null> {
  const picked = await File.pickFileAsync({ mimeTypes: '*/*' });
  if (picked.canceled) return null;
  return importBytes(await picked.result.bytes());
}

// A file another app handed over ("Open with" or Share): a content:// or
// file:// URI, readable right away.
export async function importFromUri(uri: string): Promise<SavedPreset> {
  let bytes: Uint8Array;
  try {
    bytes = await new File(uri).bytes();
  } catch {
    throw new Error("Couldn't read that file. Save it to the phone first, then use Import preset.");
  }
  return importBytes(bytes);
}

// Opus and Ogg clips are stored as "<i>.ogg" (as before 0.7.0); any other
// audio a phone-made mix carries (MP3, FLAC…) keeps its extension.
function storedName(entry: string, index: number): string {
  const ext = /\.([a-z0-9]{1,5})$/i.exec(entry)?.[1].toLowerCase() ?? 'ogg';
  return `${index}.${ext === 'opus' ? 'ogg' : ext}`;
}

// Importing a preset with the same name as an imported one replaces it, so
// re-sending an updated export (or tapping the file twice) never duplicates.
// A mix made or changed on the phone is kept, and the new one is called
// "Name 2" (`mixEdit.importPlan`).
// A community file carries a phone copy under phone/ (`community/domain`):
// that copy is what gets imported. (The Community tab downloads only that
// part: `community/domain/partial.ts`.)
export async function importBytes(bytes: Uint8Array): Promise<SavedPreset> {
  let entries: Record<string, Uint8Array>;
  try {
    entries = Object.fromEntries(Object.entries(unzipSync(bytes)).map(([name, data]) => [zipNameAsUtf8(name), data]));
  } catch {
    throw new Error("That file isn't a Noctívago preset.");
  }
  const layer = phoneLayer(entries, isPhoneManifest, strFromU8);
  if (layer) entries = layer;
  return importEntries(entries);
}

// Saves a phone preset from its unpacked files (preset.json + audio/), names
// already fixed with `zipNameAsUtf8`.
export async function importEntries(entries: Record<string, Uint8Array>): Promise<SavedPreset> {
  const manifestEntry = entries[MANIFEST_NAME] ?? entries[`./${MANIFEST_NAME}`];
  if (!manifestEntry) throw new Error("That file isn't a Noctívago preset.");
  const read = readPhonePreset(strFromU8(manifestEntry), Object.keys(entries));
  if (!read.ok) throw new Error(read.error);

  const now = Date.now();
  const plan = importPlan(read.preset.name, listPresets());
  const id = presetFolderName(plan.name, now);
  const dir = new Directory(root(), id);
  const audio = new Directory(dir, 'audio');
  audio.create({ intermediates: true });
  let saved: SavedPreset;
  try {
    const files = read.audioEntries.map(storedName);
    read.audioEntries.forEach((entry, i) => {
      const file = new File(audio, files[i]);
      file.create();
      file.writeSync(entries[entry]);
    });
    const sounds = read.preset.sounds.map((s, i) => ({ ...s, file: files[i] }));
    saved = { ...renamed(read.preset, plan.name), sounds, id, master: 0.8, importedAt: now };
    savePreset(saved);
    for (const old of plan.replaces) deletePreset(old);
  } catch (e) {
    dir.delete();
    throw e;
  }
  try {
    await addMixToLibrary(saved);
  } catch {
    // The mix is saved; the library copy is a bonus.
  }
  return saved;
}

// The mix's sounds the library lacks, copied in (with their Freesound
// credit, when the mix carries one).
export async function addMixToLibrary(preset: SavedPreset): Promise<number> {
  const raw = Array.isArray(preset.manifest.sounds) ? (preset.manifest.sounds as Record<string, unknown>[]) : [];
  return addFromMix(
    withFiles(preset).sounds.map((s, i) => {
      const file = soundFile(s, i);
      const source = raw[i]?.source;
      return {
        audio: new File(audioDir(preset), file),
        name: s.name,
        ext: extensionOf(file) || 'ogg',
        durationSeconds: s.durationSeconds,
        source: source && typeof source === 'object' && (source as { type?: unknown }).type === 'freesound' ? (source as LibrarySound['source']) : null,
      };
    }),
  );
}

// Once, for mixes imported before 0.15.3: their sounds join the library.
// A marker file in the presets folder keeps it from running again (so a
// sound you later delete from Sounds stays deleted).
export async function addOldMixesToLibrary(): Promise<number> {
  const marker = new File(root(), '.library-synced');
  if (marker.exists) return 0;
  let added = 0;
  for (const preset of listPresets()) {
    try {
      added += await addMixToLibrary(preset);
    } catch {}
  }
  marker.create();
  return added;
}
