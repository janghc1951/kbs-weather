"use client";

import { useState } from "react";

interface Coords {
  lat: number;
  lon: number;
  name: string;
}

export default function RenderControls({ coords }: { coords: Coords }) {
  const [rendering, setRendering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);

  async function handleRender() {
    setError(null);
    setRendering(true);
    setElapsed(0);
    const timer = setInterval(() => setElapsed((s) => s + 1), 1000);
    try {
      const res = await fetch("/api/render", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(coords),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error || `렌더링 실패 (${res.status})`);
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `kbs-weather-${coords.name}.mp4`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      setError(e instanceof Error ? e.message : "렌더링 실패");
    } finally {
      clearInterval(timer);
      setRendering(false);
    }
  }

  return (
    <div className="rounded-xl bg-white/5 p-5 ring-1 ring-white/10">
      <h3 className="mb-1 text-sm font-bold uppercase tracking-wider text-white/60">
        Remotion 영상 렌더
      </h3>
      <p className="mb-4 text-xs text-white/40">
        서버에서 Remotion으로 1280×720 MP4를 생성합니다. 첫 실행은 브라우저
        다운로드로 시간이 걸릴 수 있습니다.
      </p>

      {rendering ? (
        <div>
          <div className="mb-2 flex justify-between text-xs text-white/60">
            <span>렌더링 중…</span>
            <span>{elapsed}s</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white/10">
            <div className="h-full w-1/3 animate-pulse rounded-full bg-kbs-high" />
          </div>
        </div>
      ) : (
        <button
          onClick={handleRender}
          className="w-full rounded-lg bg-kbs-high px-4 py-3 text-sm font-bold text-kbs-navy transition hover:brightness-110"
        >
          MP4 렌더 (서버)
        </button>
      )}

      <p className="mt-3 text-xs text-white/35">
        터미널: <code className="text-white/60">npm run render</code> 또는{" "}
        <code className="text-white/60">npm run studio</code>
      </p>

      {error && (
        <p className="mt-3 rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}
