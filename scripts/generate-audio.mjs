import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const apiKey = process.env.ELEVENLABS_API_KEY;
let voiceId;
const outputFormat = "mp3_44100_128";
const ttsModel = "eleven_multilingual_v2";
const musicModel = "music_v2_5";
const tts = [
  ["elias-records.mp3", "The card will open the maintenance records room. I left a schematic there. Find it."],
  ["elias-map.mp3", "That's the old schematic. The archive terminal is our way out, but it has no power. Find the auxiliary control room."],
  ["elias-power.mp3", "Check the schematic. Don't activate everything. Restore only the circuit connected to the archive."],
  ["elias-restored.mp3", "That's it. The archive is awake again. Go there. Everything we need should still be inside."],
  ["elias-incident.mp3", "I remember the alarms. Everyone evacuated. I stayed behind to repair the directory. I told them I'd follow. But I never did."],
  ["elias-revelation.mp3", "Please, don't be afraid. I know what I look like. I wasn't trying to hurt you. I was trying to show you the way. My record is still here, unresolved. Maybe you can finish what I started."],
  ["elias-farewell.mp3", "All these years, I thought I was waiting for someone to find their way out. I think I was waiting for someone to find me. Thank you."],
  ["elias-final.mp3", "You can go home now. So can I."],
];
const music = [
  ["sublevel-theme.mp3", 60_000, "Original cinematic psychological horror game soundtrack. Deep industrial ambient drones, distant metallic resonance, low analog synthesizer, subtle dissonant textures, sparse melancholic notes, underground facility atmosphere, slow-building suspense, minimal rhythm, restrained bass. Mysterious and emotionally haunting rather than aggressive. No vocals, no lyrics, no sudden loud impacts. Designed for unobtrusive looping under dialogue."],
  ["sublevel-resolution.mp3", 35_000, "Original emotional cinematic game ending soundtrack. Begin with a melancholic ambient texture reminiscent of an abandoned industrial facility, gradually resolve into soft piano, warm atmospheric strings and peaceful harmonic tones. Convey relief, gratitude, release and bittersweet hope. Restrained and intimate. No vocals, no lyrics, no dramatic percussion."],
];

function isPlayableMp3(bytes) {
  if (bytes.length < 256) return false;
  if (bytes.subarray(0, 3).toString("ascii") === "ID3") return true;
  for (let i = 0; i < Math.min(bytes.length - 1, 4096); i++) {
    if (bytes[i] === 0xff && (bytes[i + 1] & 0xe0) === 0xe0) return true;
  }
  return false;
}

async function validExisting(file) {
  try { return isPlayableMp3(await readFile(file)); } catch { return false; }
}

function failIfApiError(status, body, task) {
  if (status >= 200 && status < 300) return;
  const message = Buffer.from(body).toString("utf8").replaceAll(apiKey, "[redacted]").slice(0, 1200);
  throw new Error(`${task} failed (${status}): ${message || "empty response"}`);
}

async function request(url, options, task) {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(180_000) });
  const bytes = Buffer.from(await response.arrayBuffer());
  failIfApiError(response.status, bytes, task);
  return { bytes, contentType: response.headers.get("content-type") ?? "" };
}

async function saveAudio(dir, filename, bytes, contentType) {
  if (!/audio\/(mpeg|mp3)|application\/octet-stream/i.test(contentType) || !isPlayableMp3(bytes)) {
    const preview = bytes.subarray(0, 120).toString("utf8").replaceAll(apiKey, "[redacted]");
    throw new Error(`${filename} response was not playable MP3 (${contentType}; ${preview})`);
  }
  const file = path.join(dir, filename);
  const partial = `${file}.partial`;
  await writeFile(partial, bytes, { flag: "wx" });
  await rename(partial, file);
  console.log(`generated ${path.relative(root, file)} (${bytes.length} bytes)`);
}

if (!apiKey) throw new Error("Set ELEVENLABS_API_KEY in the local .env file.");
const headers = { "xi-api-key": apiKey };
try {
  const response = await request("https://api.elevenlabs.io/v2/voices?category=premade&page_size=100", { headers }, "Built-in voice discovery");
  const voices = JSON.parse(response.bytes.toString("utf8")).voices ?? [];
  const candidates = voices.filter(v => v.category === "premade" && v.labels?.gender === "male" && v.voice_id !== process.env.ELIAS_VOICE_ID);
  const score = v => (/deep|calm|gravel|narrat/i.test(JSON.stringify(v.labels)) ? 10 : 0);
  candidates.sort((a, b) => score(b) - score(a));
  voiceId = candidates[0]?.voice_id;
  if (voiceId) console.log("Selected built-in voice: " + candidates[0].name);
  else console.log("No eligible built-in male voice found. Preserving original recordings.");
} catch (error) {
  console.log(error.message);
}
const partBDir = path.join(root, "public/assets/part-b/audio");
const sharedDir = path.join(root, "public/assets/shared/audio");
await Promise.all([mkdir(partBDir, { recursive: true }), mkdir(sharedDir, { recursive: true })]);

try {
if (voiceId) {
for (const [filename, text] of tts) {
  const destination = path.join(partBDir, filename);
  if (await validExisting(destination)) { console.log(`kept valid ${path.relative(root, destination)}`); continue; }
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=${outputFormat}`;
  const result = await request(url, {
    method: "POST",
    headers: { ...headers, "content-type": "application/json", accept: "audio/mpeg" },
    body: JSON.stringify({ text, model_id: ttsModel, voice_settings: { stability: 0.56, similarity_boost: 0.84, style: 0.16, use_speaker_boost: true } }),
  }, `Speech generation for ${filename}`);
  await saveAudio(partBDir, filename, result.bytes, result.contentType);
}

}
} catch (error) { console.log(error.message); process.exitCode = 1; }

try {
for (const [filename, musicLength, prompt] of music) {
  const destination = path.join(sharedDir, filename);
  if (await validExisting(destination)) { console.log(`kept valid ${path.relative(root, destination)}`); continue; }
  const url = `https://api.elevenlabs.io/v1/music?output_format=${outputFormat}`;
  const result = await request(url, {
    method: "POST",
    headers: { ...headers, "content-type": "application/json", accept: "audio/mpeg" },
    body: JSON.stringify({ prompt, music_length_ms: musicLength, model_id: musicModel, force_instrumental: true }),
  }, `Music generation for ${filename}`);
  await saveAudio(sharedDir, filename, result.bytes, result.contentType);
}
} catch (error) { console.log(error.message); process.exitCode = 1; }

