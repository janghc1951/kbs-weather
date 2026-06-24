// 웹(SVG)과 영상(Canvas)이 동일한 그림을 쓰도록 날씨 아이콘을 SVG 문자열로 생성한다.
// WeatherIcon.tsx와 lib/encoder.ts가 이 단일 소스를 공유한다.

import { WeatherCondition } from "./forecast";

const SUN = "#ffcf3f";
const SUN_EDGE = "#ffb300";
const CLOUD = "#f4f8ff";
const CLOUD_SHADE = "#cdd9ec";
const RAIN = "#5bc8ff";
const SNOW = "#dff3ff";

function sun(cx = 50, cy = 48, r = 22, small = false): string {
  let rays = "";
  const rayLen = small ? 8 : 12;
  const gap = small ? 4 : 5;
  const w = small ? 4 : 5;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const x1 = cx + Math.cos(a) * (r + gap);
    const y1 = cy + Math.sin(a) * (r + gap);
    const x2 = cx + Math.cos(a) * (r + gap + rayLen);
    const y2 = cy + Math.sin(a) * (r + gap + rayLen);
    rays += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${SUN_EDGE}" stroke-width="${w}" stroke-linecap="round"/>`;
  }
  return `<g>${rays}<circle cx="${cx}" cy="${cy}" r="${r}" fill="${SUN}" stroke="${SUN_EDGE}" stroke-width="2"/></g>`;
}

function cloud(y = 0, big = false, shade = false): string {
  const fill = shade ? CLOUD_SHADE : CLOUD;
  const scale = big ? 1 : 0.86;
  const ty = 36 + y;
  return (
    `<g transform="translate(50 ${ty}) scale(${scale}) translate(-50 -36)">` +
    `<path d="M30 60 a16 16 0 0 1 0.5 -31.8 a20 20 0 0 1 38 -3 a15 15 0 0 1 3 30.8 Z" fill="${fill}" stroke="#b9c8e0" stroke-width="1.5"/>` +
    `<ellipse cx="42" cy="55" rx="26" ry="13" fill="${fill}"/>` +
    `</g>`
  );
}

function drops(): string {
  const xs = [34, 50, 66];
  return `<g>${xs
    .map(
      (x) =>
        `<line x1="${x}" y1="68" x2="${x - 4}" y2="86" stroke="${RAIN}" stroke-width="5" stroke-linecap="round"/>`
    )
    .join("")}</g>`;
}

function flakes(): string {
  const pos = [
    [34, 80],
    [50, 86],
    [66, 80],
  ];
  return `<g>${pos
    .map(
      ([x, y]) => snowflake(x, y, 7)
    )
    .join("")}</g>`;
}

function snowflake(cx: number, cy: number, r: number): string {
  let lines = "";
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3;
    const x1 = cx - Math.cos(a) * r;
    const y1 = cy - Math.sin(a) * r;
    const x2 = cx + Math.cos(a) * r;
    const y2 = cy + Math.sin(a) * r;
    lines += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${SNOW}" stroke-width="2.4" stroke-linecap="round"/>`;
  }
  return `<g>${lines}</g>`;
}

export function weatherIconInner(condition: WeatherCondition): string {
  switch (condition) {
    case "sunny":
      return sun();
    case "partly":
      return sun(38, 36, 17, true) + cloud(12);
    case "cloudy":
      return sun(36, 34, 15, true) + cloud(8, true);
    case "overcast":
      return cloud(2, true, true) + cloud(16);
    case "rain":
      return cloud(-2, true, true) + drops();
    case "snow":
      return cloud(-2, true, true) + flakes();
  }
}

export function weatherIconSvg(
  condition: WeatherCondition,
  size = 100
): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100" fill="none">${weatherIconInner(
    condition
  )}</svg>`;
}
