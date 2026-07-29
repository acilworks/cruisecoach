import { NextRequest, NextResponse } from "next/server";
import { listeningWorkflow, startEvent, stopEvent } from "@/lib/listeningWorkflow";
import { getUserFromCookies } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const user = await getUserFromCookies();
  if (!user || user.status !== "ACTIVE") {
    return NextResponse.json({ error: "Forbidden. Account is not active." }, { status: 403 });
  }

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
    const { sendEvent, stream } = listeningWorkflow.createContext();
    sendEvent(startEvent.with({ programId, lessonIndex }));
    const results = await stream.until(stopEvent).toArray();
    const data = results[results.length - 1].data;
    
    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "no-store, max-age=0, must-revalidate",
      },
    });
  } catch (error: any) {
    console.error("Listening workflow execution error:", error);
    return NextResponse.json({ error: error.message || "Failed to generate lesson" }, { status: 500 });
  }
}
