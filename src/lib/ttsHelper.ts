import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

const CACHE_DIR = path.join(process.cwd(), "public", "sounds", "cache");

function splitTextIntoChunks(text: string, maxLength: number = 180): string[] {
  const chunks: string[] = [];
  let currentChunk = "";

  // Split by sentence boundaries
  const sentences = text.match(/[^.!?]+[.!?]+|[^.!?]+/g) || [text];

  for (const sentence of sentences) {
    const trimmed = sentence.trim();
    if (!trimmed) continue;

    if (currentChunk.length + trimmed.length + 1 <= maxLength) {
      currentChunk += (currentChunk ? " " : "") + trimmed;
    } else {
      if (currentChunk) {
        chunks.push(currentChunk);
      }
      // If the sentence itself exceeds maxLength, split it by words
      if (trimmed.length > maxLength) {
        const words = trimmed.split(/\s+/);
        let wordChunk = "";
        for (const word of words) {
          if (wordChunk.length + word.length + 1 <= maxLength) {
            wordChunk += (wordChunk ? " " : "") + word;
          } else {
            if (wordChunk) chunks.push(wordChunk);
            wordChunk = word;
          }
        }
        if (wordChunk) {
          currentChunk = wordChunk;
        } else {
          currentChunk = "";
        }
      } else {
        currentChunk = trimmed;
      }
    }
  }

  if (currentChunk) {
    chunks.push(currentChunk);
  }

  return chunks;
}

export async function getTTSBuffer(voice: string, text: string): Promise<Buffer> {
  // Ensure cache directory exists
  await fs.mkdir(CACHE_DIR, { recursive: true });

  // Generate unique file path based on md5 hash
  const hash = crypto.createHash("md5").update(`${voice}_${text}`).digest("hex");
  const cacheFile = path.join(CACHE_DIR, `${hash}.mp3`);

  // Check cache hit
  try {
    const cachedBuffer = await fs.readFile(cacheFile);
    return cachedBuffer;
  } catch (e) {
    // Cache miss, proceed to fetch
  }

  const chunks = splitTextIntoChunks(text);
  const chunkBuffers: Buffer[] = [];

  for (const chunk of chunks) {
    const lang = voice === "Brian" ? "en-gb" : "en-us";
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(chunk)}&tl=${lang}&client=tw-ob`;

    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch TTS chunk: ${response.status} ${response.statusText}`);
    }

    const arrayBuf = await response.arrayBuffer();
    chunkBuffers.push(Buffer.from(arrayBuf));

    // Wait 350ms to prevent rate limiting
    await new Promise(resolve => setTimeout(resolve, 350));
  }

  const finalBuffer = Buffer.concat(chunkBuffers);

  // Save buffer to cache directory
  await fs.writeFile(cacheFile, finalBuffer).catch((err) => {
    console.error("Failed to write TTS cache file:", err);
  });

  return finalBuffer;
}
