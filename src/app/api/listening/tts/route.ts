import { NextRequest, NextResponse } from "next/server";
import { getTTSBuffer } from "@/lib/ttsHelper";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const voice = searchParams.get("voice") || "Joanna";
  const text = searchParams.get("text") || "";

  if (!text) {
    return NextResponse.json({ error: "Text parameter is required" }, { status: 400 });
  }

  try {
    const audioBuffer = await getTTSBuffer(voice, text);

    return new NextResponse(new Uint8Array(audioBuffer), {
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error: any) {
    console.error("Error generating TTS:", error);
    return NextResponse.json({ error: error.message || "Failed to generate TTS" }, { status: 500 });
  }
}
