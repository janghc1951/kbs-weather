"use client";

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import RenderControls from "@/components/RenderControls";
import { ForecastResult, fallbackForecast } from "@/lib/forecast";
import { CITY_PRESETS, CityPreset } from "@/lib/grid";

// Remotion Player는 브라우저 전용이므로 SSR 비활성화로 로드
const VideoPreview = dynamic(() => import("@/components/VideoPreview"), {
  ssr: false,
  loading: () => (
    <div className="flex aspect-video w-full items-center justify-center rounded-xl bg-kbs-navy/70 text-sm text-white/60 ring-1 ring-white/10">
      플레이어 불러오는 중…
    </div>
  ),
});

interface Coords {
  lat: number;
  lon: number;
  name: string;
}

export default function Home() {
  const [data, setData] = useState<ForecastResult>(() =>
    fallbackForecast("서울")
  );
  const [coords, setCoords] = useState<Coords>({
    lat: CITY_PRESETS[0].lat,
    lon: CITY_PRESETS[0].lon,
    name: CITY_PRESETS[0].name,
  });
  const [loading, setLoading] = useState(true);
  const [city, setCity] = useState<CityPreset>(CITY_PRESETS[0]);
  const [customLat, setCustomLat] = useState("");
  const [customLon, setCustomLon] = useState("");

  const load = useCallback(
    async (lat: number, lon: number, name: string) => {
      setLoading(true);
      setCoords({ lat, lon, name });
      try {
        const params = new URLSearchParams({
          lat: String(lat),
          lon: String(lon),
          name,
        });
        const res = await fetch(`/api/forecast?${params.toString()}`);
        const json = (await res.json()) as ForecastResult;
        setData(json);
      } catch {
        setData(fallbackForecast(name));
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    load(CITY_PRESETS[0].lat, CITY_PRESETS[0].lon, CITY_PRESETS[0].name);
  }, [load]);

  function handleCity(preset: CityPreset) {
    setCity(preset);
    setCustomLat("");
    setCustomLon("");
    load(preset.lat, preset.lon, preset.name);
  }

  function handleCustom(e: React.FormEvent) {
    e.preventDefault();
    const lat = Number(customLat);
    const lon = Number(customLon);
    if (Number.isNaN(lat) || Number.isNaN(lon)) return;
    const name = `${lat.toFixed(2)}, ${lon.toFixed(2)}`;
    load(lat, lon, name);
  }

  return (
    <main className="min-h-screen px-6 py-10 text-white">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8">
          <h1 className="text-2xl font-extrabold tracking-tight">
            KBS 스타일 주간 날씨
          </h1>
          <p className="mt-1 text-sm text-white/50">
            기상청 단기예보 기반 방송 그래픽 · Remotion 미리보기 &amp; MP4 렌더링
          </p>
        </header>

        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          {/* 미리보기 영역 */}
          <div className="relative flex flex-col gap-4">
            <VideoPreview data={data} />
            {loading && (
              <div className="pointer-events-none absolute inset-x-0 top-0 flex aspect-video items-center justify-center rounded-xl bg-kbs-navy/60 text-sm text-white/70">
                날씨 불러오는 중…
              </div>
            )}
          </div>

          {/* 사이드 패널 */}
          <aside className="flex flex-col gap-6">
            {/* 위치 선택 */}
            <div className="rounded-xl bg-white/5 p-5 ring-1 ring-white/10">
              <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-white/60">
                위치
              </h3>
              <div className="grid grid-cols-3 gap-2">
                {CITY_PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    onClick={() => handleCity(preset)}
                    className={`rounded-lg px-2 py-2 text-sm font-semibold transition ${
                      city.name === preset.name && !customLat && !customLon
                        ? "bg-kbs-low text-kbs-navy"
                        : "bg-white/10 text-white/70 hover:bg-white/20"
                    }`}
                  >
                    {preset.name}
                  </button>
                ))}
              </div>

              <form onSubmit={handleCustom} className="mt-4">
                <label className="mb-2 block text-xs font-medium text-white/50">
                  위도 / 경도 직접 입력
                </label>
                <div className="flex gap-2">
                  <input
                    value={customLat}
                    onChange={(e) => setCustomLat(e.target.value)}
                    placeholder="위도"
                    inputMode="decimal"
                    className="w-full rounded-lg bg-white/10 px-3 py-2 text-sm text-white placeholder-white/30 outline-none focus:ring-1 focus:ring-kbs-low"
                  />
                  <input
                    value={customLon}
                    onChange={(e) => setCustomLon(e.target.value)}
                    placeholder="경도"
                    inputMode="decimal"
                    className="w-full rounded-lg bg-white/10 px-3 py-2 text-sm text-white placeholder-white/30 outline-none focus:ring-1 focus:ring-kbs-low"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-white/15 px-3 py-2 text-sm font-semibold text-white transition hover:bg-white/25"
                  >
                    조회
                  </button>
                </div>
              </form>
            </div>

            {/* Remotion 렌더 */}
            <RenderControls coords={coords} />
          </aside>
        </div>
      </div>
    </main>
  );
}
