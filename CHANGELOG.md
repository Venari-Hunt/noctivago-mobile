# Changelog

## 0.19.20 — not released

- **The sleep timer survives a phone call.** A call paused the mix and turned the timer off, so the mix came back and played all night. Now the timer goes on; if it ran out during the call, the mix stays silent.
## 0.19.19 — 2026-12-30

- **Removing a sound while others are being added no longer breaks the mix.** The mix came back with the removed sound, whose audio was gone, and never loaded again. Changes made while sounds are being added or duplicated are now kept.
- **A recording that can't be saved is kept.** With no space left, Save threw the recording away. Now it stays, so you can free some space and tap Save again.
- Arrives over the air.

## 0.19.18 — 2026-12-30

- **Importing a mix never deletes one you made.** A file or Community mix with the same name as a mix made on the phone, or one you added or removed sounds in, took its place without asking. Now yours stays and the new one is called "Name 2". Importing the same file again still replaces the earlier import.
- Arrives over the air.

## 0.19.17 — 2026-11-13

- **Sound Group pan.** A group the desktop placed left or right now plays there on the phone, with its pan drift wandering around that spot.
- Arrives over the air.

## 0.19.16 — 2026-10-25

- **Sound menu: "Mixes…" adds and removes.** The old "Add to a mix…" is now "Mixes…": mixes that hold the sound show a check mark. Tap one without it to add a copy, tap one with it to remove it from that mix (asks first; the mix you are playing is not listed).
- Arrives over the air.

## 0.19.15 — 2026-10-24

- **Try again button when offline.** Browse Sounds and Community now show a Try again button under a failed search or list, instead of telling you to tap search on the keyboard.
- Arrives over the air.

## 0.19.14 — 2026-10-24

- **Back up and restore settings.** Settings has a Back up section: save your settings to a small file and share it anywhere, or load one saved earlier (for example from another phone). Mixes and sounds are not included.
- Arrives over the air.

## 0.19.13 — 2026-10-24

- **A welcome on the first launch.** A fresh install (no mixes yet) opens a short welcome: add sounds, mix and play, fall asleep. One tap on Get started and it never shows again. Anyone who already has a mix does not see it.
- Arrives over the air.

## 0.19.12 — 2026-10-24

- **About shows the version and credits.** The About section now says which version you run, who made it, and which open-source libraries it is built with (all MIT).
- Arrives over the air.

## 0.19.11 — 2026-10-24

- **Add a sound to another mix.** The sound menu has "Add to a mix…": pick a mix and the sound goes in as a copy with its volume, mode and shot settings, ungrouped. Mixes that already hold a sound with that name say so.
- Arrives over the air.

## 0.19.10 — 2026-10-24

- **Settings: the whole timer row is visible.** The row for the timer started on every Play slid sideways with no hint that it did, so 1 h 30 and 2 h sat out of sight. It now wraps like the other pill rows.
- Arrives over the air.

## 0.19.9 — 2026-10-24

- Pill rows (sort order, modes, timers) wrap onto a second line when they are too long for the screen.
- Arrives over the air.

## 0.19.8 — 2026-10-24

- **Troubleshooting stays folded.** The panel above the sound list now always opens closed (its title says "· on" when a tool is running), so the sounds are not pushed down the screen. Its switches use the app colors, and the sound level bars blend into the card while nothing plays.
- Arrives over the air.

## 0.19.7 — 2026-10-24

- **Easier to see.** The app now uses dark gray surfaces instead of pure black, with lighter gray for raised parts. Small gray text, outlines, slider tracks and the empty part of the level bars all pass the 4.5:1 text and 3:1 control contrast rules (before: small text 4.3:1, level bar track 1.1:1, outlines 2.8:1).
- Arrives over the air.

## 0.19.6 — 2026-10-23

- **Troubleshooting panel and per-sound level meters.** A folded **Troubleshooting** row sits above the sound list in a mix. Open it to switch on a **level bar under every sound's name** (red when its peak nears the limiter) and the **Playback check** line (also in Settings). Both are remembered. Each sound now passes through a level reader on the way to its group; it only reads while the switch is on.
- Arrives over the air. The bars glide on the native thread from one shared read, so they stay smooth.

## 0.19.5 — 2026-10-23

- **Group by Sound Group.** In a mix that has groups, a **List / By group** switch sits under the group chips. By group lists the sounds under their group's name, with sounds in no group first, like the PC's Group by: Sound Group. Your choice is remembered.
- Arrives over the air.

## 0.19.4 — 2026-10-23

- **Feedback and error log in Settings → About.** **Send feedback or ideas** opens the project's GitHub Discussions; **Share the error log** shares the phone's small error log (error messages only) through the share sheet, so a problem can be diagnosed without a cable.
- Arrives over the air.

## 0.19.3 — 2026-10-23

- **Easier to see.** The on/off switches in Settings are now clear in both states (grey track with a light thumb when off, yellow track with a white thumb when on; the on thumb used to be black on black). The empty part of every slider and the round on/off button on a sound when it is off are lighter too.
- Arrives over the air.

## 0.19.2 — 2026-10-23

- **Soft limiter switch.** Settings → Sound → Soft limiter (on by default). The phone has no compressor, so its stand-in bends any peak past -1 dB, which distorts and squashes the mix under loud sounds like thunder. Turn it off to hear the mix as is and watch the level strip; applies the next time you open a mix. With it off, anything past 0 dB clips at the phone's output, so lower sounds if the strip goes red.
- Arrives over the air.

## 0.19.1 — 2026-10-23

- **Fix: the level meter in 0.19.0 silenced the whole mix.** It hung off the limiter on a side branch ending in a silent gain; the audio library lets that branch zero the main signal. The meter now sits inside the chain (an analyser passes audio through). Measured on the phone with a recording of the app's own output: 0.16.4 -41.5 dB, the broken 0.19.0 -91 dB (silence), this build -41.0 dB. The level strip shows the mix level (a tick marks -1 dB), a clip notice, and **Lower all sounds N dB**.
- Arrives over the air.

## 0.19.0 — 2026-10-23

- **Level strip.** While playing, a bar under the title shows the mix level going into the limiter (a tick marks -1 dB). The mix passes a soft limiter that bends anything past -1 dB and squashes the whole mix under each loud sound (thunder), which sounds like other sounds ducking. When a peak goes past it, a red notice stays until you dismiss it: the worst peak, the loudest Sound Groups, and a one-tap **Lower all sounds N dB** (the PC's "lower every sound equally").
- Arrives over the air.

## 0.18.0 — 2026-10-23

- **Filters per sound.** The sound menu's **Play mode & trim…** is now **Sound settings…** and has a **Filters** section: high-pass, low-pass, gain and echo for that sound alone, live, with the same ranges as the PC's Remix and Sound Groups. Sounds baked by the PC already carry their filters in the audio, so those start with everything off.
- Arrives over the air.

## 0.17.0 — 2026-10-23

- **Trim a sound.** ⋮ on a sound → **Play mode & trim…** has a new **Trim** section: set where the clip starts and ends (tenths of a second). The sound restarts with the cut; the original file is untouched. Same fields as the PC's Remix (`loopStart` / `loopEnd`), so a shared mix keeps the trim on the PC. Clips baked by the PC play whole, as before.
- Arrives over the air.

## 0.16.4 — 2026-10-23

- **Privacy text in Settings.** Says what stays on the phone and the only times the app goes online (Freesound search, Community, a link you type, update checks). No accounts, ads or tracking.
- Arrives over the air.

## 0.16.3 — 2026-10-23

- **Solo.** ⋮ on a sound → **Solo**: only that sound plays (even if it was off) and every other card says "Silent (solo)". **Stop solo** in the same menu brings everything back as it was. Solo is not saved in the mix and ends when you leave it or add a sound.
- Arrives over the air.

## 0.16.2 — 2026-10-23

- **Sleep timer: stop at a time.** The Timer sheet has an **At a time…** chip: type 24 h time like 06:30 and playback fades out then (a time that already passed means tomorrow).
- Arrives over the air.

## 0.16.1 — 2026-10-23

- **Each play, on the phone.** In Play mode… (⋮ on a Random or Scheduled sound), a new **Each play** section sets how every play varies: volume, pitch, pan and speed (lowest to highest, or fully random) and fade in/out. Same fields and ranges as the PC's Remix.
- Arrives over the air.

## 0.16.0 — 2026-10-23

- **Play mode on the phone.** Tap ⋮ on a sound → **Play mode…** and pick Loop, Random or Scheduled. Random: the shortest and longest wait between plays (1 second to 1 hour), or fully random. Scheduled: plays at clock times you add (24 h, like 18:30) or every so many minutes. Edits apply right away. Same fields as the PC's Remix, so a shared mix keeps them.
- Not yet on the phone: per-play pitch, volume, pan, speed and fades for these sounds (the PC settings still apply if the mix came from the PC).
- Arrives over the air.

## 0.15.11 — 2026-10-23

- **Fix: sound names broke into one letter per line in 0.15.10.** Sound cards now use the desktop's layout: the name on its own line across the whole card (wrapping if long), then a line with the group and volume or mode, then the on/off button and slider.
- Arrives over the air.

## 0.15.10 — 2026-10-23

- **Full sound names.** A long name wraps to a second line instead of being cut off with "…"; the volume or mode text moves under it when there is no room.
- Arrives over the air.

## 0.15.9 — 2026-10-23

- **Fix: Duplicate showed "Invalid file" and could leave a broken copy.** It tried to play the copy before the file finished copying. It now waits, and a second tap while one is loading is ignored. If you already made copies, remove the ones that don't play.
- **An error log Claude can read.** Errors the app shows, and crashes, are saved on the phone and printed to the Android log at the time and at every start (`adb logcat | grep errorlog`).
- Arrives over the air.

## 0.15.8 — 2026-10-23

- **Duplicate a sound.** Tap ⋮ on a sound and pick Duplicate: a copy with the same settings and its own audio file lands at the end of the mix, like the PC. Removing one keeps the other.
- Arrives over the air.

## 0.15.7 — 2026-10-23

- **Sound Groups tell you what happened.** A short message shows when a group is created or deleted, and when a sound joins or leaves one.
- **A new group opens with its sound list ready**, so making a group and filling it is two steps, not four.
- Arrives over the air.

## 0.15.6 — 2026-10-22

- **Rename a sound in a mix.** Tap ⋮ (or hold the name) on a sound and pick Rename… The new name applies to this mix only; the sound in your library keeps its name.
- Arrives over the air.

## 0.15.5 — 2026-10-22

- **A ⋮ button on every sound** opens the same menu as holding its name (turn on or off, group, remove), so options no longer hide behind a long-press. The menu also gets **Reset volume**, like the PC's, shown when the sound isn't at its default.
- Arrives over the air.

## 0.15.4 — 2026-10-22

- **The Sound Group screen is calmer.** Group volume is one slider at the top. The group's sounds are a short list with Remove, and "+ Add sounds" opens the rest of the mix to pick from (a sound in another group says "moves from X"). Filters and Drift are folded cards that say what is on ("2 on", "All off") and open one at a time. Gain moved out of Filters and became the group volume.
- Arrives over the air.

## 0.15.3 — 2026-10-20

- **Sounds from imported and Community mixes show up in Sounds.** Importing a mix (a file, Open with, Share, or a Community download) also adds its sounds to your library, so you can put them in other mixes. A sound already in the library (same name and size) is not added twice. Mixes already on the phone get their sounds added once, the first time the app opens after this update.
- Arrives over the air.

## 0.15.2 — 2026-10-20

- **Sound sliders work like the PC's.** The middle is 100% (the sound at its own level). Drag right to boost up to 200%; drag left to go quieter, with finer control near silence: the left half steps evenly in loudness down to silence instead of spending most of its travel on the loud end. Master volume is unchanged.
- Arrives over the air.

## 0.15.1 — 2026-10-20

- **Sounds can go up to 200%**, like the PC's volume sliders. A mix boosted on the PC (Rain Inside: Rain on the River at 104%, Raven at 145%) now plays as loud on the phone instead of stopping at 100%. Each sound's slider reaches 200%; master volume still stops at 100%.
- Arrives over the air.

## 0.15.0 — 2026-10-19

- **New look.** The Mixes, Sounds and Community tabs sit along the bottom. Each mix card lists its first few sounds and has a **⋯** button for its options (holding it still works). The version number is in Settings.
- **The player keeps its controls at the bottom:** master volume, **Timer**, a round **Play / Pause** and **+ Sounds**. The Timer button counts down while a timer runs; tap it to pick 15m to 2h, or Off.
- **Each sound is a card** with a round button that turns it on or off. Sound Groups are one row of chips above the sounds; tap one to edit it, or **+ Group** to make one.
- **Try a Random Interval or Scheduled sound right away**, like the desktop's play button on those sounds: tap the small play button on its card. While the mix plays, the sound skips its wait and plays now, then carries on as usual. While paused, or for a sound that's off, it plays one shot by itself.
- The "Audio kept running… · battery" line is off unless you turn on **Settings > Player > Show playback check** (for overnight tests).
- Arrives over the air.

## 0.14.0 — 2026-10-19

- **Settings** (phone Mixer, phase 11): tap **Settings** at the top of the home screen.
- **Updates:** Check for updates now, and **Install updates automatically** (on by default). Off, a downloaded update waits and Settings shows **Restart to update**.
- **Sleep timer:** pick how long it fades out (10 s, 30 s, 1 min or 5 min), and optionally start a timer every time you press Play.
- **New sounds:** the volume a sound gets when you add it to a mix (70% until you change it).
- **Plugins:** on/off switches for the phone versions of the PC plugins, **Browse Sounds** (Freesound) and **Community**, like the PC's core plugin switches. Off hides the button or tab.
- **About:** What's new and the source code and license, as links.
- Arrives over the air.

## 0.13.0 — 2026-10-19

- **Record a sound with the microphone** (phone Mixer, phase 10). In **Sounds**, tap **Record**, then **Start**. A red dot and a clock show it's recording; tap **Stop**, type a name (or leave it empty to name it by the date) and tap **Save**. **Record again** throws the take away and starts over. It lands in your sounds like any added file and can go in a mix.
- The first time, Android asks to allow the microphone. If you said no, the sheet says where to turn it back on.
- Recordings are mono M4A (128 kbps) and stop by themselves after an hour. Keep the screen on while recording.
- **Needs the new 0.13.0 APK** (the microphone permission is native); it does not arrive over the air.

## 0.12.1 — 2026-10-19

- **Community downloads are much smaller**: the phone now fetches only the preset's phone copy, not the PC's files too (Beach: about 7 MB instead of 46 MB). This needs the updated community server; until it's live, the phone downloads the whole file as before.
- JavaScript only: arrives over the air on 0.6.0.

## 0.12.0 — 2026-10-19

- **Community tab** (phone Mixer, phase 10). Browse the presets people shared from the PC app: search, Newest or Popular, Load more. Each shows its author, sound count, size and downloads. Tap one, confirm, and it downloads into **Mixes** and opens in the player.
- It plays the preset exactly as the PC does: since PC version 0.1.270, a shared preset carries a ready-to-play phone copy with every effect applied. Presets shared before that say to ask the author to share again.
- The whole file downloads (the PC's copy too, Beach is about 46 MB), but only the phone copy is kept.
- Opening a community file from another app ("Open with") works the same way.
- JavaScript only: arrives over the air on 0.6.0.

## 0.11.0 — 2026-10-19

- **Browse Freesound** (phone Mixer, phase 10). In **Sounds**, tap **Browse Freesound**, type what you want (rain, birds, fireplace…) and search. Each result shows its length, author and license. Tap one to listen, tap **Add** to keep it in your sounds; **Load more** brings the next 15. Hold a result to open its page on freesound.org.
- Added sounds are Freesound's 128 kbps MP3 preview, the same file the PC app uses, and get the sound's first five tags. Their row says who made them, and a shared mix keeps the author and license, so the PC credits them too.
- JavaScript only: arrives over the air on 0.6.0.

## 0.10.1 — 2026-10-19

- **From a link** now works with sites that refuse unnamed downloaders, like Wikimedia Commons (they answered 403): downloads say they come from Noctívago.
- JavaScript only: arrives over the air on 0.6.0.

## 0.10.0 — 2026-10-19

- **Add a sound from a link** (phone Mixer, phase 10). In **Sounds**, tap **From a link** and paste a direct link to an audio file (MP3, WAV, FLAC, OGG, Opus, M4A). The file downloads into your library like a picked one; its name comes from the server or the link. "https://" can be left out.
- Links from YouTube, SoundCloud, Bandcamp and other video or music sites say to use the PC app: the PC fetches those with yt-dlp, which doesn't run on a phone. Files over 200 MB are refused.
- JavaScript only: arrives over the air on 0.6.0.

## 0.9.0 — 2026-10-19

- **Sound Groups** (phone Mixer, phase 9). In a mix, under **Sound Groups**, tap **+ New group**, name it, and tap the sounds to put in it. Or hold a sound's name: **Add to "<group>"**, **Leave "<group>"**, or **New group with this sound…**. A sound is in one group at a time, like on the PC; its row shows the group's name.
- Tap a group to edit what its sounds share: **High-pass**, **Low-pass**, **Gain**, **Echo delay** and **Echo decay** (the PC's Remix ranges; the frequency sliders move evenly per octave), and **Volume**, **Pan** and **Pitch drift**, each Off, **Together** (the whole group moves as one) or **Each sound** (every sound wanders on its own in that range), with its lowest and highest point. **Rename** and **Delete** are at the top; deleting a group leaves its sounds in the mix.
- Changes play right away, also while the mix plays: only the group you changed is rebuilt, and its sounds dip out for a moment (about 0.1 s) instead of clicking. The other sounds don't move.
- Groups from a PC preset can be edited the same way. Their EQ stays as the PC set it.
- A shared mix keeps its groups on the PC. Empty groups stay in the phone mix (so you can fill them later) and are left out when sharing, as the PC's export does.
- JavaScript only: arrives over the air on 0.6.0.

## 0.8.0 — 2026-10-19

- **Seamless loops for your own sounds** (phone Mixer, phase 8). A sound added on the phone no longer jumps or clicks where it wraps around: like the desktop's "Prepare seamless looping", the end is blended into the start with a 0.2 s equal-power crossfade, and the loop starts mid-clip so the wrap itself is continuous. The loop gets 0.2 s shorter.
- Applies to every phone-added sound in a mix and to the Sounds tab preview. It happens when the mix loads (no new files, no conversion). Presets exported from the PC are already seamless and play as before.
- A shared mix sounds the same on the PC: the PC gives these sounds the same 0.2 s crossfade on import.
- JavaScript only: arrives over the air on 0.6.0.

## 0.7.0 — 2026-10-18

- **Build your own mixes** (phone Mixer, phase 7). In Mixes, **New mix** starts an empty mix and opens it. In a mix, **Add sounds** picks sounds from your library (search, several at once), or **From files on this phone** adds new ones to the library and picks them in one go. A sound added while the mix plays fades in; no reload.
- Each sound in a mix plays on a loop, with its own volume slider. Hold a sound's name to **turn it off** (it stays in the mix, silent, and keeps its volume) or **remove** it.
- Hold a mix in Mixes, or tap **⋯** in the mix: **Rename**, **Save a copy**, **Share**, **Delete**. Every change is saved as you make it.
- **Share** sends the mix as a `.ncvpreset` (WhatsApp, Drive, email…). It imports on another phone and on the PC (Presets → **Import preset…**), with your volumes. Sounds in AAC, AIFF or MP4 audio share, but the PC skips their audio (it imports MP3, WAV, OGG, FLAC, M4A and Opus).
- Sounds added to a mix are copied into it, so deleting a sound from the library leaves your mixes whole. Imported presets can be edited the same way (add, turn off, remove).
- A mix whose sounds would take over ~300 MB of memory while playing says so.
- A phone-added sound loops plainly (no crossfade at the seam yet; that is phase 8).
- JavaScript only: arrives over the air on 0.6.0.

## 0.6.0 — 2026-10-18

- **Your own sounds** (phone Mixer, phase 6): the home screen has two tabs, **Mixes** (your presets) and **Sounds** (your library). **Add sounds** opens the file picker and takes several files at once (MP3, WAV, FLAC, OGG, Opus, M4A, AAC, AIFF). You can also share audio files to Noctívago from another app, or pick it in "Open with"; one file or several. Each file is copied into the app, so moving or deleting the original doesn't break it.
- Sounds are named after their file (accents kept). When Android hands over only an internal id ("Open with" from the media store), the sound is called "Sound"; hold it to rename.
- Library: tap a sound to hear it on a loop, tap again to stop. Hold it to rename, edit tags or delete. Search finds names and tags (ignores case and accents); sort by newest, name or length. Sounds over 10 minutes are marked, since they use a lot of memory while playing.
- Building a mix from your sounds comes next (phase 7).
- Native change (Android share and "Open with" for audio): needs the new APK, not an over-the-air update.
- Tested on the owner's phone: picker with several files, Share, "Open with" (sounds and presets), preview, rename, tags, search, sort, delete, and the library surviving an app restart.
- CI on GitHub: typecheck and tests on every pull request, with the desktop repo checked out alongside so the shared-rules check runs too.

## 0.5.0 — 2026-10-18

- **First public release** on GitHub Releases (preview APK). README, and the license is now Apache-2.0 like the desktop app (it was Expo's template file).
- **A/B against the desktop** (Beach, 5 minutes, phone audio recorded from the app's own stream): integrated loudness −35.0 vs −35.3 LUFS, loudness range 7.4 vs 7.5 LU, bass/mid/treble and left/right levels within 0.7 dB, no gaps or clicks. Each loop's level inside the phone recording matches its preset volume times its drift, as on the desktop. Tools and steps for the next one: `scripts/ab/`, `docs/ab-test.md`.

- **Less memory:** the audio library copied each decoded clip whenever a player started it, so every loop sound sat in memory twice and every Random Interval / Scheduled shot made a fresh full copy. The phone now shares one copy. Shots with pitch correction still get a short-lived copy (the library needs a silent tail on those).
- Measured on the owner's phone (Beach, all 18 sounds): 367 MB loaded and paused (the export's ~244 MB of audio plus the app itself), ~446 MB playing (peaks 483 MB, falls back as pitched-shot copies are freed; no growth over 5 minutes), 100% audio uptime. Before: 514 MB with only its loop sounds decoded.
- Native change (patch in `patches/react-native-audio-api+0.13.6.patch`): needs the new APK, not an over-the-air update.

## 0.4.3 — 2026-10-18

- **Night log** for unattended overnight tests: every 10 minutes of playback (and on load, play, pause and sleep timer end) the app saves one line to its storage: time, audio clock, battery, charging, JavaScript memory, and per Random Interval / Scheduled sound the shots played and safety re-books. On start the app prints the saved log to Android's log, so it can be read back without anyone watching. Steps: `docs/night-test.md`.
- PC tools (not in the app): `scripts/night-fetch.mjs` reads it all back in the morning, the night log plus Android's own records (memory history, the app's CPU time and process age, why the app last stopped, battery accounting), so nothing has to run on the PC overnight; `scripts/night-report.mjs` summarizes them.
- The 10-minute `[shots]` log line from 0.4.2 is replaced by the night log entry.
- JavaScript only: arrives over the air on 0.2.0.

## 0.4.2 — 2026-10-18

- **Safety check for Random Interval and Scheduled sounds:** each shot books the next one when it ends, so one lost "shot ended" event used to silence that sound for the rest of the night. Once a minute (timed on the audio clock, so it runs with the screen off) the player checks that every shot sound has its next shot booked, and re-books any that dropped. A shot counts as lost 5 seconds after its planned end.
- For the overnight test: every 10 minutes the app writes `[shots] t=… shots/rebooks` to Android's log (per sound: shots played, safety re-books); a re-book also logs `[shots] re-booked sound N`.
- JavaScript only: arrives over the air on 0.2.0.

## 0.4.1 — 2026-10-18

- Fix: a preset whose sound file names had an accent or a special character (é, ç, a wide "｜" bar) failed to import with "missing the audio for…". Desktop exports before v0.1.269 wrote those names without the zip's UTF-8 flag, so they were read as Latin-1; the phone now reads them back as UTF-8. Desktop v0.1.269 writes the flag.
- JavaScript only: arrives over the air on 0.2.0.

## 0.4.0 — 2026-10-18

- **Fluctuation plays** (phase 4, second part): a looping sound's slow volume, pitch and pan drift, with the desktop's own random walk (`src/shared/modulator.js`). The walk's targets are booked a minute ahead on the audio clock and topped up every 30 seconds, so drift keeps moving with the screen off.
- **Sound Groups and the whole mix:** their highpass, lowpass, EQ (steep slopes included), gain and echo play live, plus a group's shared volume and pan drift and the whole mix's volume drift and fade-in. A group's "each sound on its own" drift goes to its members, as on the desktop (`src/shared/groupDrift.js`). Groups and filters that change nothing build no audio nodes.
- The whole mix and every active group end in a soft ceiling standing in for the desktop's limiter (the phone's audio library has no compressor): untouched below -1 dBFS, never above 0.95.
- Echo plays as fixed repeats (each one delay later, at decay^k, until 60 dB down, at most 16): the audio library can't run the desktop's feedback loop.
- Pan drift uses Android's stereo panner plus a loudness correction, so the level at each pan matches the desktop's pan law; the left/right balance of a wide stereo sound differs slightly.
- JavaScript only: arrives over the air on 0.2.0.

## 0.3.0 — 2026-10-18

- **Random Interval and Scheduled sounds play** (phase 4, first part). Each shot gets the desktop's own random pitch, speed, volume, pan and fades; Random Interval waits its random gap after each shot and fires right away on Play, Scheduled plays at its clock times. "Sync it up with" groups fire together.
- Shots are timed on the audio clock, planned one ahead, so they keep firing with the screen off (JavaScript timers stall then).
- Pitch keeps the shot's length like the desktop, using the audio library's built-in time-stretch, only on shots that are actually pitched. Speed is tape-style (pitch rides along), as on the desktop.
- Per-shot pan uses Android's standard stereo panner, so a hard-panned shot is a little louder than on the desktop (up to +3 dB for a mono sound).
- The shot rules are the desktop's own `src/shared/shotRules.js` and `modulator.js`, copied into `src/shared/` by `node scripts/sync-shared.mjs`; `npm test` fails if the copies drift.
- JavaScript only: arrives over the air on 0.2.0.

## 0.2.0 — 2026-10-18

- **Open with / Share:** tap a `.ncvpreset` file in WhatsApp, Gmail, Drive or a file manager and choose Noctívago, or use Share → Noctívago. The preset is imported and opens straight in the player. Android matches these files by type (`application/octet-stream`, zip) since `.ncvpreset` has no registered type, so Noctívago also appears for other unknown files; picking one shows "That file isn't a Noctívago preset."
- Importing a preset with the same name as a saved one replaces it (re-sending an updated export, or tapping the file twice, no longer makes a copy).
- Receiving shares uses `expo-sharing` (Expo marks it experimental); "Open with" uses Android intent filters in `app.json`. New native config, so this version needs a new APK.

## 0.1.2 — 2026-10-18

- Fix: pausing with the screen off (lock-screen button, sleep timer ending) left the audio thread running, silent, at ~10% of one core until the screen came back on. The suspend after the fade used a JavaScript timer, which stalls while the screen is off; it now runs on the audio clock like the sleep timer.
- The chosen sleep timer chip lights up while it runs.
- Measured on the owner's phone (Beach, 18 sounds): the 15-minute timer paused within a few seconds of on time with the screen off; screen-off playback ~10% of one core, 0 missing frames; 514 MB of memory with only its loop sounds decoded (about twice the desktop export's estimate; follow-up).

## 0.1.1 — 2026-10-18

- Sleep timer on the player: Off, 15m, 30m, 45m, 1h, 1h 30m, 2h (the desktop's choices), with a countdown. The sound fades out over the last 30 seconds, then playback pauses. Picking a time while paused starts playing; pausing turns the timer off.
- The fade and the stop are timed on the audio clock, not a JavaScript timer, because JavaScript timers stall while the screen is off.
- JavaScript only: arrives over the air on 0.1.0 (same native fingerprint).

## 0.1.0 — 2026-10-17

- The player (phase 3, first part) replaces the spike screen.
  - **Import preset** opens the phone's file picker; pick a file saved by the PC's Export → "For phone". A regular desktop preset gets a message saying how to make the phone one. Imported presets stay on the phone; hold one to remove it.
  - **Player:** Play/Pause with a short fade, master volume, a volume slider per sound. Volumes are saved when you lift your finger.
  - **Lock screen / notification:** Play and Pause buttons work there; a phone call pauses, and playback resumes after it when Android allows.
  - Loop sounds play now. Random Interval and Scheduled sounds are listed but greyed out until phase 4, along with Fluctuation and Sound Group / whole-mix filters.
  - Pausing suspends the audio thread, so a paused preset costs no battery.
  - A small line under the player shows whether audio kept running and the battery drain per hour (from the spike).
- New native modules (`expo-file-system`, `@react-native-community/slider`), so this version needs a new APK.

## 0.0.4 — 2026-10-17

- Fix the screen-off gaps for real: measured over Wi-Fi debugging, 0.0.3 still lost ~32% of audio frames with the screen off (Android's track underrun counter), and 0 with Reverb Off. Cause: the reverb (ConvolverNode) handed each channel to a 4-thread pool and waited on it every 128 frames; Android throttles those normal-priority threads when the screen is off. The reverb now runs inline on the audio thread (added to `patches/react-native-audio-api+0.13.6.patch`).

## 0.0.3 — 2026-10-17

- Auto-update (EAS Update, channel `spike`): new JavaScript arrives over the air. The app checks on launch and whenever it comes back to the front, then restarts into the new version, but only while nothing is playing. Native changes (audio library patches, new native packages) still need a new APK; the `fingerprint` runtime version keeps an update from reaching an app whose native code does not match it.
- Version line on screen: version plus "built-in code" or the date of the update it is running.

## 0.0.2 — 2026-10-17

- Fix the clicks that started when the screen turned off: the Android audio output now uses the power-saving deep buffer (shared, media/music, full buffer capacity) instead of the low-latency exclusive path, which missed its 2.7 ms deadlines once the CPU slowed. Saved as `patches/react-native-audio-api+0.13.6.patch`, applied on every install by `patch-package`; the library is pinned to 0.13.6 so the patch always fits.
- Reverb On/Off button: cuts the convolver out of the graph, to tell whether any remaining clicks come from its CPU cost.
- `npm test` works on Node 24 again (test files passed as a glob).

## 0.0.1 — 2026-10-17

- Phase 0 spike: two looped Opus buffers (rain through a lowpass, a tonal pad that loops on an exact cycle so seam clicks are audible) into a convolver reverb, with Android's media foreground service via the playback notification.
- On screen: audio clock vs wall clock (did audio keep running while locked?), worst stall, battery drain per hour, interruption log.
- Test sounds: `rain.ogg` (20 s pink noise, lowpass 6 kHz), `pad.ogg` (8 s, 110/164.875/220/329.75 Hz), `room.wav` (2.5 s decaying noise impulse response), made with Noctívago's bundled ffmpeg.
