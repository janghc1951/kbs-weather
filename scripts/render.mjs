// Remotion 서버 사이드 렌더링 스크립트
// 사용법:
//   npm run render                 (실데이터 시도 → 실패 시 예시 데이터)
//   npm run render -- 35.18 129.07 부산
//
// 동작:
//   1) 로컬 dev 서버(/api/forecast)에서 날씨를 받아온다(있으면).
//   2) remotion/index.ts 를 번들한다.
//   3) WeatherVideo 컴포지션을 inputProps(날씨)로 렌더해 out/weather.mp4 생성.

import path from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import {
  ensureBrowser,
  renderMedia,
  selectComposition,
} from "@remotion/renderer";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

function pad(n) {
  return n < 10 ? `0${n}` : `${n}`;
}

// dev 서버가 꺼져 있을 때 사용할 예시 데이터 (lib/forecast.fallbackForecast와 동일)
function fallbackForecast(location = "서울") {
  const conditions = ["partly", "sunny", "sunny", "partly", "cloudy", "cloudy"];
  const highs = [28, 29, 31, 30, 31, 31];
  const lows = [19, 18, 20, 20, 21, 21];
  const today = new Date();
  const days = conditions.map((condition, i) => {
    const dt = new Date(today);
    dt.setDate(today.getDate() + i);
    return {
      date: `${dt.getFullYear()}${pad(dt.getMonth() + 1)}${pad(dt.getDate())}`,
      weekday: WEEKDAYS[dt.getDay()],
      day: dt.getDate(),
      tmax: highs[i],
      tmin: lows[i],
      condition,
      label: "",
    };
  });
  return { location, days, source: "fallback" };
}

async function getData(lat, lon, name) {
  const base =
    process.env.WEATHER_URL ?? "http://localhost:3001/api/forecast";
  const url = `${base}?lat=${lat}&lon=${lon}&name=${encodeURIComponent(name)}`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (res.ok) {
      const json = await res.json();
      if (json?.days?.length) {
        console.log(`날씨 데이터 수신: ${json.location} (${json.source})`);
        return json;
      }
    }
  } catch {
    // dev 서버 미실행 등 → 예시 데이터로 진행
  }
  console.log("실데이터를 받지 못해 예시 데이터로 렌더합니다.");
  return fallbackForecast(name);
}

async function main() {
  const [, , latArg, lonArg, nameArg] = process.argv;
  const lat = latArg ?? "37.5665";
  const lon = lonArg ?? "126.978";
  const name = nameArg ?? "서울";

  const data = await getData(lat, lon, name);

  console.log("브라우저 준비 중...");
  await ensureBrowser();

  console.log("Remotion 번들 생성 중...");
  const serveUrl = await bundle({
    entryPoint: path.join(ROOT, "remotion", "index.ts"),
    webpackOverride: (config) => config,
  });

  const inputProps = { data };

  console.log("컴포지션 선택 중...");
  const composition = await selectComposition({
    serveUrl,
    id: "WeatherVideo",
    inputProps,
  });

  const outputLocation = path.join(ROOT, "out", "weather.mp4");
  console.log(`렌더링 시작 (${composition.durationInFrames} 프레임)...`);

  await renderMedia({
    composition,
    serveUrl,
    codec: "h264",
    outputLocation,
    inputProps,
    onProgress: ({ progress }) => {
      process.stdout.write(`\r진행률: ${Math.round(progress * 100)}%   `);
    },
  });

  console.log(`\n완료: ${outputLocation}`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
