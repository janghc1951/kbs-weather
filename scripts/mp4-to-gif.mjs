import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ffmpegPath from "ffmpeg-static";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const input = path.join(ROOT, "out", "weather.mp4");
const output = path.join(ROOT, "docs", "preview.gif");

if (!ffmpegPath) {
  console.error("ffmpeg-static not found");
  process.exit(1);
}

const filter =
  "fps=10,scale=640:-1:flags=lanczos,split[s0][s1];[s0]palettegen=stats_mode=diff[p];[s1][p]paletteuse=dither=bayer";

const result = spawnSync(
  ffmpegPath,
  ["-y", "-i", input, "-vf", filter, "-loop", "0", output],
  { stdio: "inherit", cwd: ROOT }
);

if (result.status !== 0) process.exit(result.status ?? 1);
console.log("Created:", output);
