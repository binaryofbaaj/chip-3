# chip-3

A browser-based lo-fi player with animated landscapes, a focus timer, pixel
companions, synchronized lyrics and locally saved playlists.

## GitHub Pages

The repository root is a static site. Push the main branch, then in GitHub
open **Settings → Pages → Build and deployment**. Select **Deploy from a
branch**, choose **main** and **/ (root)** and save. Use the URL shown by
GitHub after deployment. No build step or Python runtime is required.

The public player starts with Midnight Cocoa. It includes four original
instrumentals and plays uploaded files in the visitor's browser. The local
music folder scanner and personal opening track are excluded. Browser
playlists and settings are specific to the site address and do not transfer
from localhost. Third-party players and lyrics require internet access.
The repository ignores personal files inside music/. Keep that rule when
adding recordings you do not intend to distribute.

## Start on macOS

Double-click **Start FM.command**, or run the following commands in Terminal.

```sh
cd ~/Desktop/SnowfallFM  # or the path to your clone
python3 serve.py
```

If an older server is running, stop it with Control+C before restarting.
The original Mac installation uses a private opening track when
music/opening.js and music/deserve-you.m4a are present. Fresh clones start
with the four included tracks. If your
browser blocks audible autoplay, click Play. When the song finishes, the
four original instrumentals follow. Streaming links do not change startup.

The launcher uses Python 3 to open the site in your browser on a local address.
Keep Terminal open while listening. Press Control+C in Terminal when finished.
The built-in songs, artwork and imported audio work without internet access.

You can also double-click index.html for offline listening. In that mode the
bundled recordings use bass, midrange and treble measured ahead of time
at 25 samples per second and synchronized to playback. Imported files still
use live analysis where supported. Start the local server for streaming links
and live Web Audio analysis on all local tracks.

## Saved playlists

Choose **+ Add music → + Add playlist** and enter a name.

- Under Songs, choose audio files, select tracks from the library, or do both.
- Under Playlist link, paste a Monochrome, Spotify or YouTube Music playlist URL.
- Select Save playlist, then click its name to play. Saved playlists are in
  the Add music menu. The playlist icon shows the current queue.
- Local playlists repeat until you select Return to all songs. Streaming
  playlists use their own player. Back to chip-3 closes the stream.

Names, links and copies of chosen files are saved in this browser at the
current site address. Built-in songs and music folder tracks are referenced
by their local paths. Clearing site data or ending a private window can erase
saved playlists. Deleting a playlist never removes original files from disk.

## Add music

- Use **+ Add music → Choose audio files** or drop one or more audio files onto the page. These files stay
  in this browser on the same site address. They return in the local queue
  on each visit. Manage them in **Add music → Saved audio**. If browser
  storage is unavailable or full, imports only last for the current tab.
  The first imported song starts immediately. Browser codec support varies.
- Click **+ Add music** and paste an open.spotify.com track, album or playlist link, a
  YouTube Music song or playlist link, or a YouTube video link. Select
  **Open inside chip-3** and press play in the service's embedded player.
  Spotify may provide a preview. YouTube Music links use the YouTube player.
  Use Change link to switch sources. Some items are unavailable for embedding. Streaming requires internet access
  and connects your browser to the selected service.
- Streaming uses separate playback controls and ambient scenery. The service
  players do not provide the audio samples needed by the visualizer.
  **Back to chip-3** closes the stream and restores your local playlist.

## Lyrics

Select **Lyrics** or press L during local playback. Press Escape to return.
The sunset illustration frames the lyrics. The current line brightens and grows as the song plays. Select a line to jump there, or scroll to browse.
Automatic scrolling resumes after a short pause.

For Deserve You, opening Lyrics searches LRCLIB. For other local recordings,
choose Find lyrics to send the title and available artist name to LRCLIB.
Name imported files in the form Artist - Title.mp3 for better matches.
Only metadata goes to the search service. Online results depend on availability.
An instrumental or plain text result has no timing. You can also use Load .lrc
to attach a local file with [mm:ss.xx] time stamps to the current song.
Local lyrics are saved in browser storage. Embedded services use their own
players and do not expose the timing needed for the chip-3 lyric view.

## Study with me

Press D or select Study with me beneath the clock. Add a task, choose 25/5,
50/10 or 90/15 minutes, or enter your own focus and break durations. Pause
and resume with the small button beside the task. Click the task to end the
session, take an early break or skip a break. A finished focus round starts
the break automatically. Start each new focus round when you are ready.
Only completed rounds count toward today's total. Keep the tab open for
the chime. The music sleep timer works independently.

Press H for a preview gallery of the original themed settings. Cloud post and
Lantern line use anime-inspired landscapes. Distant orbit, Red static and
Owl tower take inspiration from science fiction, supernatural mysteries and
fantasy films. Select Snowfall to return to the classic palette.

Press B to choose Mochi the cat, Sora the fox or Bean the bunny. Try Follow
me, Give treat or Take a nap. Drag to reposition your companion. Double-click
the scenery to throw a treat. Select Hide companion for a quiet screen.
The same browser and local address can restore the companion choice, current
study task, timer and daily totals from local storage. End the session to
clear its saved task. The server prefers port 8765 and falls back to another
port if it is in use.

## Scenes and controls

Click the scene name to select Snowfall, Rainy city, Fireflies, Aurora, Sea
breeze, Sakura, Wind farm, Sunny study, Night study Library or any of the five themes. The clock uses
device time. Music effects respond to bass, midrange and high frequencies.
System reduced motion settings take priority over animation.

| Key | Action |
| --- | --- |
| Space | Play or pause |
| Left and right | Change track |
| S | Next scene |
| A | Toggle ASCII |
| V | Toggle music effects |
| + | Add music |
| P | Playlist |
| M | Mute |
| T | Sleep timer |
| F | Full screen where supported |
| ? | All shortcuts |
| Escape | Close a menu |

## Source

The four original MP3s are in music/. The scores and synthesizer live in
studio/session.cpp. Running sh studio/render.sh with clang++, FFmpeg and
Python 3 installed overwrites all four MP3s and regenerates levels.js.
Run python3 studio/levels.py to refresh just the offline audio envelopes.

The scene code is in scenery.js and rooms.js. Player controls, music sources
and audio analysis live in player.js, library.js and sound.js respectively.

## Monochrome and Brave

Open **Start FM.command** after stopping any older server. Choose **+ Add music → Open Monochrome** to try the official website in a
panel. Paste a Monochrome link in Add music and select Open inside chip-3.
Saving a named Monochrome playlist opens it immediately in the same panel.
Use the house icon to return to Monochrome home. Minimize keeps playback
loaded. The panel blocks popups and navigation of the parent page. Actions
that require a separate window, including some sign-in flows, may be unavailable. It remembers the last link explicitly opened in
chip-3, without tracking navigation inside the frame. You can save a playlist
link by name through Add playlist.

Drag any edge or corner to resize the Monochrome panel with a mouse or
trackpad. Drag empty space in the top bar to move it. The circular arrow
resets size and position. Double-clicking the empty title bar also resets it.
The browser remembers your last size and position. The other icons open Monochrome home,
minimize or expand, change the link, and close the player.
Hover over an icon for its label.

If you run the [official local Monochrome app](https://github.com/monochrome-music/monochrome#self-hosting),
paste http://localhost:3000 into Add music and click
Open inside chip-3. Only use this address if you have started Monochrome there.
Monochrome documents that accounts are unavailable on self-hosted instances.


For audio files you have permission to use, save them directly inside
`SnowfallFM/music/Monochrome`. Click **Refresh playlist** to add new files,
or reload the page to rebuild the list after moving or deleting files.
Use `Artist - Title.flac` for separate artist and title labels. The server
also recognizes MP3, M4A, WAV, OGG, Opus and AAC. Playback depends on browser
codec support. The folder remains on your Mac and is read each time you start
the site. The player does not sync your Monochrome account or download its
catalog. Deserve You remains the first song.

In Brave, open the site controls next to the address and choose Site settings.
Allow Autoplay and Sound for the local site, then reload. You can also open
brave://settings/content/autoplay to review the permission.
