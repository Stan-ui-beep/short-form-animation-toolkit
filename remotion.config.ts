// Render defaults for every video: H.264 + AAC in MP4, broadly compatible pixel format.
// See https://www.remotion.dev/docs/config
import { Config } from '@remotion/cli/config';
import { existsSync } from 'node:fs';

Config.setVideoImageFormat('jpeg');
Config.setCodec('h264');
Config.setPixelFormat('yuv420p');
// Standard TV-range BT.709 output (otherwise the JPEG frames encode as full-range yuvj420p).
Config.setColorSpace('bt709');
Config.setAudioCodec('aac');
// Always write an audio track, so even a silent preview has AAC audio for the platforms.
Config.setEnforceAudioTrack(true);
Config.setOverwriteOutput(true);

// Cloud sessions ship a Chrome headless shell; use it instead of downloading another
// (~100 MB). Anywhere else, Remotion falls back to its own browser download.
const PREINSTALLED_CHROME =
  '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
if (existsSync(PREINSTALLED_CHROME)) {
  Config.setBrowserExecutable(PREINSTALLED_CHROME);
}
