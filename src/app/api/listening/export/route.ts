import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { listeningWorkflow, startEvent, stopEvent } from "@/lib/listeningWorkflow";
import { getTTSBuffer } from "@/lib/ttsHelper";
import fs from "fs/promises";
import path from "path";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const programId = searchParams.get("programId");
  const lessonIndexStr = searchParams.get("lessonIndex");

  if (!programId || !lessonIndexStr) {
    return NextResponse.json({ error: "programId and lessonIndex are required" }, { status: 400 });
  }

  const lessonIndex = parseInt(lessonIndexStr, 10);
  if (isNaN(lessonIndex)) {
    return NextResponse.json({ error: "Invalid lessonIndex" }, { status: 400 });
  }

  try {
    // Look up the program details
    const program = await prisma.trainingProgram.findUnique({
      where: { id: programId }
    });
    if (!program) {
      return NextResponse.json({ error: "Program not found" }, { status: 404 });
    }

    // 1. Run the workflow to get the dialogue turns
    const { sendEvent, stream } = listeningWorkflow.createContext();
    sendEvent(startEvent.with({ programId, lessonIndex }));
    const results = await stream.until(stopEvent).toArray();
    const workflowData = results[results.length - 1].data;
    
    // 2. Read local beep and silence audio files
    const publicDir = path.join(process.cwd(), "public");
    const beepBuffer = await fs.readFile(path.join(publicDir, "sounds", "beep.mp3")).catch(() => Buffer.alloc(0));
    const silenceBuffer = await fs.readFile(path.join(publicDir, "sounds", "silence.mp3")).catch(() => Buffer.alloc(0));

    // 3. Fetch each turn's MP3 stream and concatenate
    const buffers: Buffer[] = [];

    for (let i = 0; i < workflowData.turns.length; i++) {
      const turn = workflowData.turns[i];
      const nextTurn = workflowData.turns[i + 1];

      try {
        const buf = await getTTSBuffer(turn.voice, turn.text);
        buffers.push(buf);
      } catch (error) {
        console.error(`Failed to generate TTS for turn ${turn.id}:`, error);
      }

      // If Q just finished and A is about to speak, insert beep and silence
      if (turn.speaker === "Q" && nextTurn?.speaker === "A") {
        if (beepBuffer.length > 0) buffers.push(beepBuffer);
        if (silenceBuffer.length > 0) buffers.push(silenceBuffer); // 1s pause
      } else if (turn.speaker === "A") {
        // If A just finished, insert standard pause before next question
        if (silenceBuffer.length > 0) {
          buffers.push(silenceBuffer); // 1s pause
          buffers.push(silenceBuffer); // extra 1s pause for natural gap (total 2s)
        }
      }
    }

    if (buffers.length === 0) {
      throw new Error("No audio was successfully synthesized");
    }

    const finalBuffer = Buffer.concat(buffers);

    return new NextResponse(new Uint8Array(finalBuffer), {
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Disposition": `attachment; filename="listening_practice_${program.name.replace(/\s+/g, "_")}_lesson_${lessonIndex + 1}.mp3"`,
      },
    });
  } catch (error: any) {
    console.error("Export MP3 error:", error);
    return NextResponse.json({ error: error.message || "Failed to export MP3" }, { status: 500 });
  }
}
