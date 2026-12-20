# chip-3

A lo-fi music player for studying. Pick an animated landscape, start a focus
timer and let the light, weather and water move with the music.

**Four original instrumentals** · **15 scenes** · **Synced lyrics** · **Three pixel pets**

## Quick start

Open `index.html` in a modern browser for offline listening. Press **Space**
or click **Play** if the browser blocks autoplay.

For the local music folder and streaming panels, run the following command
from the project directory with Python 3 installed.

```sh
python3 serve.py
```

On macOS, double-clicking **Start FM.command** does the same thing. The
launcher opens a browser tab and listens on the loopback interface. It
prefers port 8765 and picks a free port if that one is busy. Keep the
terminal open while listening. Press **Control+C** to stop the server.

## Make it yours

| Feature | How to use it |
| --- | --- |
| Scenes | Click the scene name or press **S**. Switch between a snowy cabin, study rooms, sunny landscapes and cinematic skies. |
| Music effects | Press **V** to toggle audio-reactive lighting and particles. Press **A** for ASCII art. The system reduced motion setting takes priority. |
| Study with me | Press **D**, name your task and choose 25/5, 50/10, 90/15 or custom focus and break lengths. A completed round starts a break. Start the next round when ready. |
| Companions | Press **B** to choose Mochi, Sora or Bean. Drag your pet, click for hearts or double-click the scenery to toss a treat. |
| Sleep timer | Press **T** to stop the music after a set interval. This timer runs independently of your study session. |

## Music and playlists

Every visit starts with **Deserve You** by Justin Bieber selected. The player
tries to play on page load. The hosted site uses MP3 first and falls back
to M4A if needed. If your browser blocks autoplay, tap the scene, press
**Space** or select **Play Deserve You**. In Brave, open the site controls
beside the address bar and choose **Site settings → Autoplay → Allow**
for the hosted site, then reload. **Retry audio** means the file failed
to load or play. The four instrumentals follow in order — Midnight Cocoa, Last
Train Home, Still Water and Paper Lanterns.

- **Add files** — Drop audio files onto the page or choose **+ Add music →
  Choose audio files**. Manage browser copies under **Saved audio**. Supported
  formats depend on the browser.
- **Create a playlist** — Choose **+ Add music → + Add playlist**. Name it and
  select files, choose tracks from the library or paste a supported playlist
  link. Select the saved name to play it. **Return to all songs** restores the
  full queue.
- **Play a stream** — Paste a Monochrome, Spotify or YouTube Music link into
  **+ Add music** and select **Open inside chip-3**. Availability, sign-in and
  previews depend on the provider. Embedded players use their own controls.
  The chip-3 visualizer and lyrics follow audio played by the local player.
- **Use Monochrome** — Drag the panel by its top bar or resize it from an edge
  or corner. Double-click empty space on the bar to reset the window.
  Minimizing leaves the player loaded. Popup-based sign-in may be unavailable.
- **Scan a local folder** — With the Python server running, put audio files
  directly in `music/Monochrome/` and select **Refresh playlist** in the music
  folder menu. Use `Artist - Title.flac` for separate artist and title labels.
  Reload after removing files.

## Lyrics

Press **L** to read lyrics over the current scene. The panel follows the
player theme, even when you switch scenes mid-song. Select a timed line to
seek to it. Scrolling temporarily pauses automatic centering. Press
**Escape** to close the lyrics.

Use **Import .lrc** with a local file containing `[mm:ss.xx]` timestamps.
**Find lyrics** searches [LRCLIB](https://lrclib.net/) with the song title
and available artist name. Matching and timing depend on the recording.
Instrumentals display an instrumental indicator.

## Keyboard shortcuts

| Key | Action | Key | Action |
| --- | --- | --- | --- |
| Space | Play or pause | ← / → | Previous or next track |
| + | Add music | P | Current queue |
| M | Mute | L | Lyrics |
| S | Next scene | H | Theme gallery |
| A | ASCII view | V | Music effects |
| D | Study timer | T | Sleep timer |
| B | Pet controls | F | Full screen |
| ? | All shortcuts | Escape | Close a menu or lyrics |

## Privacy and storage

- Imported audio and playlists use IndexedDB. Preferences, the current study
  task, focus totals, imported lyrics and the last explicitly opened
  Monochrome link use browser storage. Other pages sharing the same origin
  can access that storage. Avoid saving sensitive tasks or private links.
- Storage belongs to the browser profile and site origin. A different port,
  device or domain has separate data. Private browsing, clearing site data
  or storage limits can make saved items unavailable. Keep original files.
- The player reads imported audio locally. Streaming connects your browser
  to the chosen service. Lyric lookup sends search metadata to LRCLIB.
  Opening lyrics for Deserve You triggers a lookup. Local playback and imported LRC files work offline.
- The Git ignore rules exclude personal music under `music/` except the two encodings of the opener
  and four numbered MP3s. Review staged files before publishing. Do not place private
  material in tracked files or use personal recordings to replace those MP3s.

## GitHub Pages

The repository root contains a static website. No build step is required.

1. Push the project to a GitHub repository.
2. Open **Settings → Pages** and choose **Deploy from a branch**.
3. Select **main** and **/ (root)**, save and use the site URL shown by GitHub.

GitHub Pages serves all five bundled tracks. Browser imports and saved
playlists work on the hosted site. The Python folder scanner runs locally. See the
[GitHub Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Source guide

| Files | Purpose |
| --- | --- |
| `index.html`, `style.css`, `studio.css` | Layout, artwork and responsive controls |
| `scenery.js`, `rooms.js`, `themes.js` | Canvas landscapes and animation |
| `player.js`, `library.js`, `sound.js`, `lyrics.js` | Playback, playlists, audio analysis and lyrics |
| `focus.js`, `pet.js` | Focus sessions and roaming companions |
| `serve.py` | Optional local server with audio seeking and folder scanning |
| `studio/` | Original scores, synthesizer and offline analysis tools |

To regenerate the four instrumentals, run `sh studio/render.sh` with
Clang++, FFmpeg and Python 3 installed. This overwrites the four numbered
MP3s. Run `python3 studio/levels.py` to regenerate just the offline
audio levels used for synchronized effects when opening the HTML directly.
