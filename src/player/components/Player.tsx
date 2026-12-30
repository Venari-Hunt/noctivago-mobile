import * as Battery from 'expo-battery';
import { useEffect, useRef, useState } from 'react';
import { Alert, BackHandler, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { LibrarySound } from '../../library/domain/library';
import { fadeLabel } from '../../settings/domain/settings';
import { getSettings, setSettings, useSettings } from '../../settings/store';
import { ActionMenu, type Action } from '../../ui/ActionMenu';
import { BottomSheet } from '../../ui/BottomSheet';
import { Choice } from '../../ui/Choice';
import { TextPrompt } from '../../ui/TextPrompt';
import { logError } from '../../errorLog';
import { clockReport, type ClockSample } from '../domain/clockCheck';
import { lowerAllVolumes } from '../domain/levels';
import { afterInterruption, minutesUntilClock } from '../domain/sleepTimer';
import { addGroup, groupChangeNote, groupOfSound, groupsOf, sectionsOf, setMember } from '../domain/groupEdit';
import { decodedMb, HEAVY_MIX_MB, holdsSound, playedVolume, soundIndexByName, renameSoundAt, setSoundOn, soloGain, soundFile, uniqueName } from '../domain/mixEdit';
import type { PlayerEngine } from '../engine';
import { addLibrarySounds, copySoundToMix, duplicateSound, listPresets, removeSound, savePreset, type SavedPreset } from '../storage';
import { AddSoundsSheet } from './AddSoundsSheet';
import { GroupChips } from './GroupChips';
import { LevelStrip } from './LevelStrip';
import { SoundMeter } from './SoundMeter';
import { Troubleshooting } from './Troubleshooting';
import { GroupSheet } from './GroupSheet';
import { ShotSheet } from './ShotSheet';
import { PresetMenu } from './PresetMenu';
import { SleepTimerRow } from './SleepTimerRow';
import { SoundCard } from './SoundCard';
import { DEFAULT_VOLUME } from '../../shared/volumeScale.js';
import { TransportBar } from './TransportBar';
import { colors, shared } from './theme';

type Props = {
  engine: PlayerEngine;
  initial: SavedPreset;
  onPlayingChange: (playing: boolean) => void;
  onBack: () => void;
};

type Run = { samples: ClockSample[]; batteryStart: number; batteryNow: number };

const MODE_NOTE = { loop: undefined, scatter: 'Random Interval', scheduled: 'Scheduled' } as const;

// One mix, like the desktop Mixer: play it, set volumes, add your own
// sounds, turn sounds off or remove them, put them in Sound Groups. Every
// change is saved right away. The sounds scroll; Play, the sleep timer,
// master volume and Add sounds stay in a bar at the bottom.
export function Player({ engine, initial, onPlayingChange, onBack }: Props) {
  const [preset, showPreset] = useState(initial);
  /** The mix as it is now, for work that ends long after it began. */
  const latest = useRef(initial);
  const setPreset = (next: SavedPreset) => {
    latest.current = next;
    showPreset(next);
  };
  const [loading, setLoading] = useState<string | null>('Loading sounds…');
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  /** The sound whose "Mixes" list is open. */
  const [mixesFor, setMixesFor] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [run, setRun] = useState<Run | null>(null);
  const [sleepEndsAt, setSleepEndsAt] = useState<number | null>(null);
  const [sleepMinutes, setSleepMinutes] = useState<number | null>(null);
  const [picking, setPicking] = useState(false);
  const [adding, setAdding] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const [timerSheet, setTimerSheet] = useState(false);
  /** The "stop at a time" dialog is open. */
  const [timerAt, setTimerAt] = useState(false);
  const { showPlaybackCheck, groupBySoundGroup: groupBy, soundMeters } = useSettings();
  const [soundMenu, setSoundMenu] = useState<number | null>(null);
  const [groupSheet, setGroupSheet] = useState<number | null>(null);
  /** The sound whose play mode sheet is open. */
  const [modeSheet, setModeSheet] = useState<number | null>(null);
  /** The soloed sound: only it plays, until Stop solo. Not saved in the mix. */
  const [solo, setSolo] = useState<number | null>(null);
  /** A just-made group opens with its sound list already showing. */
  const [pickFirst, setPickFirst] = useState(false);
  /** The sound being renamed (its name dialog is open). */
  const [renaming, setRenaming] = useState<number | null>(null);
  /** The "New group" name dialog; soundIndex joins the new group. */
  const [naming, setNaming] = useState<{ soundIndex?: number } | null>(null);
  const playingRef = useRef(false);
  /** When the sleep timer ends, readable from the engine's callbacks. */
  const sleepEndsRef = useRef<number | null>(null);
  /** A call paused the mix; when the timer it had would end (null: none). */
  const interrupted = useRef<{ endsAt: number | null } | null>(null);
  const setSleepEnd = (at: number | null) => {
    sleepEndsRef.current = at;
    setSleepEndsAt(at);
  };

  const setPlayingBoth = (on: boolean) => {
    playingRef.current = on;
    setPlaying(on);
    onPlayingChange(on);
  };

  // Play starts the timer from Settings ("Start a timer on Play") unless
  // one was just picked.
  const play = async (autoTimer = true) => {
    interrupted.current = null;
    await engine.play();
    setPlayingBoth(true);
    const auto = getSettings().sleepAutoMinutes;
    if (autoTimer && auto > 0) startSleep(auto);
    const battery = await Battery.getBatteryLevelAsync();
    setRun({ samples: [{ wallMs: Date.now(), audioSec: engine.currentTime }], batteryStart: battery, batteryNow: battery });
  };
  const pause = async () => {
    await engine.pause();
    setPlayingBoth(false);
    setSleepEnd(null); // pausing turns the timer off
  };
  const startSleep = (minutes: number) => {
    engine.setSleepTimer(minutes * 60, getSettings().sleepFadeSeconds);
    setSleepEnd(Date.now() + minutes * 60000);
    setSleepMinutes(minutes);
  };
  const pickSleep = async (minutes: number) => {
    if (!playingRef.current) await play(false);
    startSleep(minutes);
  };
  // A call pauses the mix; when it is over the mix goes on with the sleep
  // timer it had. Without this it came back with no timer and played all night.
  const interrupt = async () => {
    const endsAt = sleepEndsRef.current;
    interrupted.current = { endsAt };
    await pause();
  };
  const resumeAfterInterrupt = async () => {
    const held = interrupted.current;
    if (!held) return; // paused by hand before or during the call
    interrupted.current = null;
    const { play: goOn, timerSeconds } = afterInterruption(held.endsAt, Date.now());
    if (!goOn) return;
    await play(false);
    if (timerSeconds === null) return;
    engine.setSleepTimer(timerSeconds, getSettings().sleepFadeSeconds);
    setSleepEnd(held.endsAt);
  };
  const sleepOff = () => {
    engine.cancelSleepTimer(true);
    setSleepEnd(null);
  };

  useEffect(() => {
    engine.onRemote = (cmd) => {
      if (cmd === 'play' && !playingRef.current) play().catch(() => {});
      if (cmd === 'pause' && playingRef.current) pause().catch(() => {});
      if (cmd === 'interrupt' && playingRef.current) interrupt().catch(() => {});
      if (cmd === 'resume' && !playingRef.current) resumeAfterInterrupt().catch(() => {});
    };
    engine.onSleepEnd = () => {
      pause().catch(() => {});
    };
    engine
      .load(initial, (done, total) => setLoading(`Loading sounds… ${done} of ${total}`))
      .then(() => setLoading(null))
      .catch((e) => {
        logError('load preset', e);
        setError(`Couldn't load this preset: ${e instanceof Error ? e.message : String(e)}`);
      });
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      onBack();
      return true;
    });
    return () => {
      back.remove();
      engine.onRemote = () => {};
      engine.onSleepEnd = () => {};
      engine.unload().catch(() => {});
      onPlayingChange(false);
    };
  }, []);

  // Audio clock vs wall clock and battery drain, from the spike: the quick
  // check that playback survived the screen being off.
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(async () => {
      const sample = { wallMs: Date.now(), audioSec: engine.currentTime };
      const batteryNow = await Battery.getBatteryLevelAsync();
      setRun((r) => (r ? { ...r, samples: [...r.samples, sample], batteryNow } : r));
    }, 10000);
    return () => clearInterval(id);
  }, [playing]);

  const update = (next: SavedPreset) => setPreset(next);
  const save = (next: SavedPreset) => {
    setPreset(next);
    savePreset(next);
  };
  const withMaster = (v: number) => ({ ...preset, master: v });
  const withSound = (i: number, v: number) => ({
    ...preset,
    sounds: preset.sounds.map((s, j) => (j === i ? { ...s, volume: v } : s)),
  });
  const fail = (e: unknown, where = 'player') => {
    logError(where, e);
    setError(e instanceof Error ? e.message : String(e));
  };

  // Loads a sound of the mix into the engine. It can be changed or removed
  // while its clip decodes, so the engine gets what the mix says afterwards.
  const loadSound = async (key: string) => {
    const find = () => latest.current.sounds.findIndex((s, i) => soundFile(s, i) === key);
    const at = find();
    if (at < 0) return;
    const volume = playedVolume(latest.current.sounds[at]);
    await engine.addSound(latest.current, at);
    const now = find();
    if (now < 0) engine.removeSound(key);
    else if (playedVolume(latest.current.sounds[now]) !== volume) engine.setSoundVolume(key, playedVolume(latest.current.sounds[now]));
  };
  // Copied into the mix, then playing right away (fading in) if the mix is.
  const addSounds = async (sounds: LibrarySound[]) => {
    setPicking(false);
    stopSolo();
    setAdding('Adding sounds…');
    try {
      const next = await addLibrarySounds(preset, sounds, () => latest.current);
      setPreset(next);
      const keys = next.sounds.map(soundFile).slice(-sounds.length);
      for (const [n, key] of keys.entries()) {
        setAdding(`Loading sounds… ${n + 1} of ${keys.length}`);
        await loadSound(key);
      }
    } catch (e) {
      fail(e);
    } finally {
      setAdding(null);
    }
  };

  // A copy with the same settings and its own audio file, added at the end.
  const duplicate = async (i: number) => {
    if (adding) return; // a second tap while one copy is still loading
    stopSolo();
    setAdding('Duplicating…');
    try {
      const next = await duplicateSound(preset, i, () => latest.current);
      setPreset(next);
      await loadSound(soundFile(next.sounds[next.sounds.length - 1], next.sounds.length - 1));
      setNote(`Added "${next.sounds[next.sounds.length - 1].name}".`);
    } catch (e) {
      fail(e, 'duplicate');
    } finally {
      setAdding(null);
    }
  };

  // A copy of the sound, with its settings, in another mix.
  const addToMix = async (i: number, target: SavedPreset) => {
    if (adding) return;
    setAdding(`Adding to "${target.name}"…`);
    try {
      await copySoundToMix(preset, i, target);
      setNote(`Added "${preset.sounds[i].name}" to "${target.name}".`);
    } catch (e) {
      fail(e, 'add to mix');
    } finally {
      setAdding(null);
    }
  };

  // Takes the sound (matched by name) out of another mix, after a confirm.
  const confirmRemoveFromMix = (i: number, target: SavedPreset) => {
    const name = preset.sounds[i].name;
    Alert.alert(`Remove "${name}" from "${target.name}"?`, 'This mix keeps its copy.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => {
          try {
            const at = soundIndexByName(target, name);
            if (at >= 0) removeSound(target, at);
            setNote(`Removed "${name}" from "${target.name}".`);
          } catch (e) {
            fail(e, 'remove from mix');
          }
        },
      },
    ]);
  };

  // A new play mode or shot setting: saved, and the sound rebuilt with it
  // (a shot sound reads its settings when it is built).
  const reshape = async (next: SavedPreset, i: number) => {
    save(next);
    try {
      engine.removeSound(soundFile(next.sounds[i], i));
      await engine.addSound(next, i);
    } catch (e) {
      fail(e, 'play mode');
    }
  };

  // Sound Group edits play right away (engine.regroup) and are saved.
  const regroup = (next: SavedPreset) => {
    const said = groupChangeNote(preset, next);
    if (said) setNote(said);
    engine.regroup(next);
    save(next);
  };

  const newGroup = (name: string) => {
    const soundIndex = naming?.soundIndex;
    setNaming(null);
    const next = addGroup(preset, name, soundIndex);
    regroup(next);
    // A group made from the Groups list opens to pick its sounds, list ready.
    if (soundIndex === undefined) {
      setPickFirst(true);
      setGroupSheet(groupsOf(next).length - 1);
    }
  };

  const toggleSound = (i: number) => {
    const next = setSoundOn(preset, i, !!preset.sounds[i].off);
    engine.setSoundVolume(soundFile(next.sounds[i], i), soloGain(next.sounds[i], i, solo));
    save(next);
  };

  // The level strip's one-tap fix: every sound lower by the same amount.
  const lowerAll = (db: number) => {
    const next = lowerAllVolumes(preset, db);
    next.sounds.forEach((s, j) => engine.setSoundVolume(soundFile(s, j), soloGain(s, j, solo)));
    save(next);
    setNote(`Lowered every sound by ${db} dB.`);
  };

  // Solo: every other sound goes silent, then comes back as it was.
  const soundsAt = (on: number | null) =>
    preset.sounds.forEach((s, j) => engine.setSoundVolume(soundFile(s, j), soloGain(s, j, on)));
  const startSolo = (i: number) => {
    setSolo(i);
    soundsAt(i);
    setNote(`Solo: ${preset.sounds[i].name}. Everything else is silent until you stop solo.`);
  };
  const stopSolo = () => {
    if (solo === null) return;
    setSolo(null);
    soundsAt(null);
    setNote(null);
  };

  const resetVolume = (i: number) => {
    const next = withSound(i, DEFAULT_VOLUME);
    if (!next.sounds[i].off || solo === i) engine.setSoundVolume(soundFile(next.sounds[i], i), soloGain(next.sounds[i], i, solo));
    save(next);
  };

  const confirmRemove = (i: number) => {
    const sound = preset.sounds[i];
    Alert.alert(
      `Remove "${sound.name}" from this mix?`,
      'A sound from your library can be added again. One that came in an imported preset is gone until you import the preset again.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            engine.removeSound(soundFile(sound, i));
            setPreset(removeSound(preset, i));
          },
        },
      ],
    );
  };

  const report = run && clockReport(run.samples);
  const drain = report && report.wallMinutes > 5 ? ((run.batteryStart - run.batteryNow) * 6000) / report.wallMinutes : null;
  const empty = preset.sounds.length === 0;
  const heavyMb = decodedMb(preset.sounds);
  const menuSound = soundMenu === null ? null : preset.sounds[soundMenu];
  const groups = groupsOf(preset);
  const groupMenu = (i: number): Action[] => {
    const at = groupOfSound(preset, i);
    return [
      ...groups.map((g, gi) => ({
        label: gi === at ? `Leave "${g.name}"` : `Add to "${g.name}"`,
        onPress: () => regroup(setMember(preset, gi, i, gi !== at)),
      })),
      { label: 'New group with this sound…', onPress: () => setNaming({ soundIndex: i }) },
    ];
  };

  // One sound's card, wherever the list puts it.
  const renderCard = (i: number) => {
    const s = preset.sounds[i];
    return (
      <SoundCard
        key={soundFile(s, i)}
        label={s.name}
        value={s.volume}
        off={s.off}
        note={soundNote(solo !== null ? (solo === i ? 'Solo' : 'Silent (solo)') : s.off ? 'Off' : MODE_NOTE[s.playMode] ?? `${Math.round(s.volume * 100)}%`, groups[groupOfSound(preset, i)]?.name)}
        onToggle={() => toggleSound(i)}
        onChange={(v) => {
          if (!s.off || solo === i) engine.setSoundVolume(soundFile(s, i), soloGain({ ...s, volume: v }, i, solo));
          update(withSound(i, v));
        }}
        onDone={(v) => save(withSound(i, v))}
        onLongPress={() => setSoundMenu(i)}
        meter={soundMeters && !loading ? <SoundMeter engine={engine} soundKey={soundFile(s, i)} playing={playing} /> : undefined}
        onTest={
          s.playMode !== 'loop' && !loading
            ? () => engine.testShot(soundFile(s, i), s.volume, !s.off).catch(fail)
            : undefined
        }
      />
    );
  };

  const blocked = !!loading || !!error || empty;
  const onCount = preset.sounds.filter((s) => !s.off).length;

  return (
    <View style={styles.screen}>
      <View style={styles.top}>
        <View style={styles.head}>
          <Pressable onPress={onBack} hitSlop={12}>
            <Text style={styles.link}>‹ Mixes</Text>
          </Pressable>
          <Pressable onPress={() => setMenu(true)} hitSlop={12} accessibilityLabel="Mix options">
            <Text style={styles.dots}>⋯</Text>
          </Pressable>
        </View>
        <Text style={shared.title} numberOfLines={2}>{preset.name}</Text>
        {!empty && (
          <Text style={shared.small}>
            {onCount === preset.sounds.length ? `${onCount} sound${onCount === 1 ? '' : 's'}` : `${onCount} of ${preset.sounds.length} sounds on`}
            {playing ? ' · playing' : ''}
          </Text>
        )}
        {error && <Text style={shared.error}>{error}</Text>}
        {note && <Text style={styles.note}>{note}</Text>}
      </View>
      <LevelStrip engine={engine} playing={playing} groupNames={groups.map((g) => g.name)} onLower={lowerAll} />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.sounds}>
        {empty ? (
          <Text style={shared.help}>
            No sounds yet. Tap + Sounds below to pick some from your library. The round button on a sound turns it on or
            off; tap its ⋮ (or hold its name) to group it or remove it. Random Interval and Scheduled sounds get a small play button
            that plays one shot right away, to try their settings.
          </Text>
        ) : (
          <>
            <Troubleshooting />
            <GroupChips groups={groups} onOpen={setGroupSheet} onNew={() => setNaming({})} />
            {groups.length > 0 && (
              <Choice
                options={[
                  { value: 'list', label: 'List' },
                  { value: 'groups', label: 'By group' },
                ]}
                value={groupBy ? 'groups' : 'list'}
                onChange={(v) => setSettings({ groupBySoundGroup: v === 'groups' })}
              />
            )}
          </>
        )}
        {groupBy
          ? sectionsOf(preset).map((sec) => (
              <View key={sec.key} style={styles.section}>
                <Text style={styles.sectionTitle}>{sec.title} · {sec.soundIndexes.length}</Text>
                {sec.soundIndexes.map((i) => renderCard(i))}
              </View>
            ))
          : preset.sounds.map((_, i) => renderCard(i))}
        {heavyMb > HEAVY_MIX_MB && (
          <Text style={styles.note}>Heavy mix: about {Math.round(heavyMb)} MB of memory while playing. Long sounds take the most.</Text>
        )}
        {showPlaybackCheck && report && (
          <Text style={shared.small}>
            Audio kept running {(report.ratio * 100).toFixed(0)}% of {report.wallMinutes.toFixed(0)} min · battery{' '}
            {drain === null ? 'measuring…' : `${drain.toFixed(1)}% per hour`}
          </Text>
        )}
      </ScrollView>
      <TransportBar
        playing={playing}
        status={loading ?? adding}
        disabled={blocked}
        onPlayPause={() => (playing ? pause() : play()).catch((e) => fail(e, 'play/pause'))}
        master={preset.master}
        onMaster={(v) => {
          engine.setMasterVolume(v, playingRef.current);
          update(withMaster(v));
        }}
        onMasterDone={(v) => save(withMaster(v))}
        sleepEndsAt={sleepEndsAt}
        onTimer={() => setTimerSheet(true)}
        adding={!!loading || !!adding}
        onAdd={() => setPicking(true)}
      />
      <BottomSheet title="Sleep timer" visible={timerSheet} onClose={() => setTimerSheet(false)}>
        <SleepTimerRow
          endsAt={sleepEndsAt}
          minutes={sleepMinutes}
          disabled={blocked}
          onPick={(m) => {
            setTimerSheet(false);
            pickSleep(m).catch((e) => fail(e, 'sleep timer'));
          }}
          onAtTime={() => {
            setTimerSheet(false);
            setTimerAt(true);
          }}
          onOff={() => {
            setTimerSheet(false);
            sleepOff();
          }}
        />
        <Text style={shared.small}>Fades out over {fadeLabel(getSettings().sleepFadeSeconds)} at the end. Change it in Settings.</Text>
      </BottomSheet>
      <TextPrompt
        title={timerAt ? 'Stop playing at (24 h, like 06:30)' : null}
        initial=""
        placeholder="HH:MM"
        okLabel="Start"
        onOk={(text) => {
          setTimerAt(false);
          const minutes = minutesUntilClock(text);
          if (minutes === null) Alert.alert('Not a time', 'Use 24-hour time, like 06:30 or 23:15.');
          else pickSleep(minutes).catch((e) => fail(e, 'sleep timer'));
        }}
        onCancel={() => setTimerAt(false)}
      />
      <AddSoundsSheet visible={picking} onAdd={(sounds) => addSounds(sounds)} onClose={() => setPicking(false)} />
      <ActionMenu
        title={menuSound?.name ?? null}
        actions={
          soundMenu === null || !menuSound
            ? []
            : [
                { label: solo === soundMenu ? 'Stop solo' : 'Solo', onPress: () => (solo === soundMenu ? stopSolo() : startSolo(soundMenu)) },
                { label: menuSound.off ? 'Turn on' : 'Turn off', onPress: () => toggleSound(soundMenu) },
                ...(menuSound.volume === DEFAULT_VOLUME
                  ? []
                  : [{ label: 'Reset volume', onPress: () => resetVolume(soundMenu) }]),
                { label: 'Sound settings…', onPress: () => setModeSheet(soundMenu) },
                { label: 'Rename…', onPress: () => setRenaming(soundMenu) },
                { label: 'Duplicate', onPress: () => duplicate(soundMenu) },
                { label: 'Mixes…', onPress: () => setMixesFor(soundMenu) },
                ...groupMenu(soundMenu),
                { label: 'Remove from mix', destructive: true, onPress: () => confirmRemove(soundMenu) },
              ]
        }
        onClose={() => setSoundMenu(null)}
      />
      <ActionMenu
        title={mixesFor === null ? null : 'In which mixes? Tap to add or remove'}
        actions={
          mixesFor === null
            ? []
            : listPresets()
                .filter((p) => p.id !== preset.id)
                .map((p) => {
                  const has = holdsSound(p, preset.sounds[mixesFor].name);
                  return {
                    label: has ? `✓ ${p.name}` : p.name,
                    destructive: has,
                    onPress: () => (has ? confirmRemoveFromMix(mixesFor, p) : addToMix(mixesFor, p)),
                  };
                })
        }
        onClose={() => setMixesFor(null)}
      />
      <TextPrompt
        title={renaming === null ? null : 'Rename sound'}
        initial={renaming === null ? '' : preset.sounds[renaming]?.name ?? ''}
        okLabel="Save"
        onOk={(name) => {
          const i = renaming;
          setRenaming(null);
          if (i !== null) save(renameSoundAt(preset, i, name));
        }}
        onCancel={() => setRenaming(null)}
      />
      <ShotSheet preset={preset} index={modeSheet} onChange={reshape} onClose={() => setModeSheet(null)} />
      <GroupSheet
        preset={preset}
        index={groupSheet}
        startWithSounds={pickFirst}
        onChange={regroup}
        onClose={() => {
          setGroupSheet(null);
          setPickFirst(false);
        }}
      />
      <TextPrompt
        title={naming ? 'New Sound Group' : null}
        initial={uniqueName('Group', groups.map((g) => g.name))}
        okLabel="Create"
        onOk={newGroup}
        onCancel={() => setNaming(null)}
      />
      <PresetMenu
        preset={menu ? preset : null}
        onClose={() => setMenu(false)}
        onRenamed={(next) => {
          setPreset(next);
          engine.setTitle(next.name);
        }}
        onCopied={(copy) => setNote(`Saved a copy: "${copy.name}", in Mixes.`)}
        onDeleted={onBack}
        onError={setError}
      />
    </View>
  );
}

// What a sound row shows on the right, with its group in front.
function soundNote(base: string, group: string | undefined): string {
  return group ? `${group} · ${base}` : base;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.page },
  top: { paddingHorizontal: 24, paddingTop: 64, paddingBottom: 12, gap: 6 },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  link: { color: colors.accent, fontSize: 16 },
  dots: { color: colors.accent, fontSize: 24, paddingHorizontal: 6 },
  note: { color: colors.dim, fontSize: 14 },
  section: { gap: 12 },
  sectionTitle: { color: colors.dim, fontSize: 13, fontWeight: '700', letterSpacing: 0.6, textTransform: 'uppercase', marginTop: 8 },
  scroll: { flex: 1 },
  sounds: { gap: 10, paddingHorizontal: 16, paddingBottom: 24 },
});
