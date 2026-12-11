// Where product and homepage videos live on the server.
// On Hostinger this is a "videos" folder outside the app (set VIDEOS_DIR in
// Environment variables) so redeploys never delete the videos.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BACKEND = path.resolve(__dirname, "..");

// VIDEOS_DIR wins when it points at a real folder. Otherwise look for a
// "videos" folder in every folder above the app, up to the top of the disk
// (on Hostinger: domains/<your-site>/videos, next to "hbuilds").
function findVideosDir() {
  const fromEnv = process.env.VIDEOS_DIR?.trim();
  if (fromEnv) {
    if (fs.existsSync(fromEnv)) return fromEnv;
    console.warn(`VIDEOS_DIR "${fromEnv}" doesn't exist - looking for a "videos" folder above the app instead.`);
  }

  let dir = path.resolve(BACKEND, "..");
  for (;;) {
    const candidate = path.join(dir, "videos");
    if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) return candidate;
    const parent = path.dirname(dir);
    if (parent === dir) return "";
    dir = parent;
  }
}

export const videosDir = findVideosDir();

// Addresses of videos stored here look like "/videos/<file name>".
export const LOCAL_VIDEO_PATTERN = /^\/videos\/[A-Za-z0-9._-]+$/;
