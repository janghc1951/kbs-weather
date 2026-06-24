"use client";

import { useMemo, useRef } from "react";
import { Player, PlayerRef } from "@remotion/player";
import { WeatherVideo } from "@/remotion/WeatherVideo";
import { ForecastResult } from "@/lib/forecast";
import { totalDuration } from "@/lib/anim";

const FPS = 30;

export default function VideoPreview({ data }: { data: ForecastResult }) {
  const playerRef = useRef<PlayerRef>(null);

  const durationInFrames = useMemo(
    () => Math.max(1, Math.round(totalDuration(data.days.length) * FPS)),
    [data.days.length]
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="overflow-hidden rounded-xl ring-1 ring-white/10">
        <Player
          ref={playerRef}
          component={WeatherVideo}
          inputProps={{ data }}
          durationInFrames={durationInFrames}
          fps={FPS}
          compositionWidth={1280}
          compositionHeight={720}
          style={{ width: "100%", aspectRatio: "16 / 9" }}
          controls
          autoPlay
          loop
        />
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={() => {
            playerRef.current?.seekTo(0);
            playerRef.current?.play();
          }}
          className="rounded-lg bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
        >
          다시 재생
        </button>
        <span className="text-xs text-white/40">
          {data.days.length}일 예보 · {data.location}
          {data.source === "fallback" && " · 예시 데이터"}
        </span>
      </div>
    </div>
  );
}
