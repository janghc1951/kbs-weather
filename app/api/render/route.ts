import { NextRequest, NextResponse } from "next/server";
import { spawn } from "node:child_process";
import path from "node:path";
import { readFile } from "node:fs/promises";

// Remotion 렌더러는 헤드리스 브라우저/FFmpeg에 의존하므로 Next 번들에 포함하지 않고
// 별도 Node 프로세스(scripts/render.mjs)로 실행한다(Remotion 공식 권장 방식).
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function POST(req: NextRequest) {
  let lat = "37.5665";
  let lon = "126.978";
  let name = "서울";
  try {
    const body = await req.json();
    if (body?.lat != null) lat = String(body.lat);
    if (body?.lon != null) lon = String(body.lon);
    if (body?.name) name = String(body.name);
  } catch {
    // 기본값 사용
  }

  const root = process.cwd();
  const script = path.join(root, "scripts", "render.mjs");
  const origin = req.nextUrl.origin;

  try {
    await new Promise<void>((resolve, reject) => {
      const child = spawn(process.execPath, [script, lat, lon, name], {
        cwd: root,
        env: { ...process.env, WEATHER_URL: `${origin}/api/forecast` },
      });
      let stderr = "";
      child.stdout.on("data", (d) => process.stdout.write(d));
      child.stderr.on("data", (d) => {
        stderr += d.toString();
        process.stderr.write(d);
      });
      child.on("error", reject);
      child.on("close", (code) => {
        if (code === 0) resolve();
        else reject(new Error(stderr || `render exited with code ${code}`));
      });
    });

    const file = await readFile(path.join(root, "out", "weather.mp4"));
    return new NextResponse(new Uint8Array(file), {
      headers: {
        "Content-Type": "video/mp4",
        "Content-Disposition": `attachment; filename="kbs-weather-${encodeURIComponent(
          name
        )}.mp4"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "렌더링 실패" },
      { status: 500 }
    );
  }
}
