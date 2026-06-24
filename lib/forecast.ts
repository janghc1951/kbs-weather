// 기상청 단기예보(getVilageFcst) 응답 파싱 및 요약

export type WeatherCondition =
  | "sunny" // 맑음
  | "partly" // 구름조금
  | "cloudy" // 구름많음
  | "overcast" // 흐림
  | "rain" // 비
  | "snow"; // 눈

export interface DayForecast {
  date: string; // YYYYMMDD
  weekday: string; // 요일(한글 1글자, 예: 목)
  day: number; // 일(예: 25)
  tmax: number | null; // 최고기온
  tmin: number | null; // 최저기온
  condition: WeatherCondition;
  label: string; // 상태 텍스트
}

export interface ForecastResult {
  location: string;
  days: DayForecast[];
  source: "live" | "fallback";
}

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

export const WEEKDAY_FULL: Record<string, string> = {
  일: "일요일",
  월: "월요일",
  화: "화요일",
  수: "수요일",
  목: "목요일",
  금: "금요일",
  토: "토요일",
};

export function weekdayColor(weekday: string): string {
  if (weekday === "일") return "#ff6b6b";
  if (weekday === "토") return "#5b9bff";
  return "#ffffff";
}

const CONDITION_LABEL: Record<WeatherCondition, string> = {
  sunny: "맑음",
  partly: "구름조금",
  cloudy: "구름많음",
  overcast: "흐림",
  rain: "비",
  snow: "눈",
};

export function conditionLabel(c: WeatherCondition): string {
  return CONDITION_LABEL[c];
}

// 기상청 단기예보 발표 시각: 02,05,08,11,14,17,20,23시 (각 +10분 이후 제공)
const BASE_HOURS = [2, 5, 8, 11, 14, 17, 20, 23];

export function getBaseDateTime(now = new Date()): {
  baseDate: string;
  baseTime: string;
} {
  // KST 기준으로 계산
  const kst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  let year = kst.getUTCFullYear();
  let month = kst.getUTCMonth();
  let date = kst.getUTCDate();
  const hour = kst.getUTCHours();
  const minute = kst.getUTCMinutes();

  // 발표 후 10분 여유를 둔다.
  let usableHour = hour;
  if (minute < 15) usableHour = hour - 1;

  let chosen = -1;
  for (let i = BASE_HOURS.length - 1; i >= 0; i--) {
    if (BASE_HOURS[i] <= usableHour) {
      chosen = BASE_HOURS[i];
      break;
    }
  }

  // 새벽이라 오늘 발표가 없으면 전날 23시 사용
  if (chosen === -1) {
    const prev = new Date(Date.UTC(year, month, date) - 24 * 60 * 60 * 1000);
    year = prev.getUTCFullYear();
    month = prev.getUTCMonth();
    date = prev.getUTCDate();
    chosen = 23;
  }

  const baseDate = `${year}${pad(month + 1)}${pad(date)}`;
  const baseTime = `${pad(chosen)}00`;
  return { baseDate, baseTime };
}

function pad(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

interface FcstItem {
  category: string;
  fcstDate: string;
  fcstTime: string;
  fcstValue: string;
}

// SKY(하늘상태): 1 맑음 / 3 구름많음 / 4 흐림
// PTY(강수형태): 0 없음 / 1 비 / 2 비눈 / 3 눈 / 4 소나기 / 5 빗방울 / 6 빗방울눈날림 / 7 눈날림
function deriveCondition(sky: number, ptyMax: number): WeatherCondition {
  if (ptyMax === 3 || ptyMax === 7) return "snow";
  if (ptyMax === 2 || ptyMax === 6) return "snow"; // 비/눈 -> 눈 아이콘 우선
  if (ptyMax === 1 || ptyMax === 4 || ptyMax === 5) return "rain";
  if (sky >= 4) return "overcast";
  if (sky === 3) return "cloudy";
  return "sunny";
}

export function parseForecast(
  items: FcstItem[],
  location: string
): ForecastResult {
  const byDate = new Map<
    string,
    {
      temps: number[];
      tmax: number | null;
      tmin: number | null;
      skyVotes: number[];
      ptyMax: number;
    }
  >();

  for (const it of items) {
    const d = it.fcstDate;
    if (!byDate.has(d)) {
      byDate.set(d, {
        temps: [],
        tmax: null,
        tmin: null,
        skyVotes: [],
        ptyMax: 0,
      });
    }
    const bucket = byDate.get(d)!;
    const v = Number(it.fcstValue);

    switch (it.category) {
      case "TMX":
        if (!Number.isNaN(v)) bucket.tmax = v;
        break;
      case "TMN":
        if (!Number.isNaN(v)) bucket.tmin = v;
        break;
      case "TMP":
        if (!Number.isNaN(v)) bucket.temps.push(v);
        break;
      case "SKY":
        if (!Number.isNaN(v)) bucket.skyVotes.push(v);
        break;
      case "PTY":
        if (!Number.isNaN(v)) bucket.ptyMax = Math.max(bucket.ptyMax, v);
        break;
    }
  }

  const dates = Array.from(byDate.keys()).sort();
  const days: DayForecast[] = dates.map((date) => {
    const b = byDate.get(date)!;

    // TMX/TMN이 없으면 시간별 기온으로 보정
    const tmax =
      b.tmax ?? (b.temps.length ? Math.max(...b.temps) : null);
    const tmin =
      b.tmin ?? (b.temps.length ? Math.min(...b.temps) : null);

    // 낮 시간대(09~18) 하늘상태를 대표값으로
    const sky = mode(b.skyVotes) ?? 1;
    const condition = deriveCondition(sky, b.ptyMax);

    const dt = parseDate(date);
    return {
      date,
      weekday: WEEKDAYS[dt.getDay()],
      day: dt.getDate(),
      tmax: tmax !== null ? Math.round(tmax) : null,
      tmin: tmin !== null ? Math.round(tmin) : null,
      condition,
      label: CONDITION_LABEL[condition],
    };
  });

  return { location, days: days.slice(0, 6), source: "live" };
}

function parseDate(yyyymmdd: string): Date {
  const y = Number(yyyymmdd.slice(0, 4));
  const m = Number(yyyymmdd.slice(4, 6));
  const d = Number(yyyymmdd.slice(6, 8));
  return new Date(y, m - 1, d);
}

function mode(arr: number[]): number | null {
  if (!arr.length) return null;
  const counts = new Map<number, number>();
  for (const n of arr) counts.set(n, (counts.get(n) ?? 0) + 1);
  let best = arr[0];
  let bestCount = 0;
  for (const [val, cnt] of counts) {
    if (cnt > bestCount) {
      best = val;
      bestCount = cnt;
    }
  }
  return best;
}

// API 실패 시 사용할 예시 데이터 (참고 이미지의 서울 주간 날씨)
export function fallbackForecast(location = "서울"): ForecastResult {
  const conditions: WeatherCondition[] = [
    "partly",
    "sunny",
    "sunny",
    "partly",
    "cloudy",
    "cloudy",
  ];
  const highs = [28, 29, 31, 30, 31, 31];
  const lows = [19, 18, 20, 20, 21, 21];

  const today = new Date();
  const days: DayForecast[] = conditions.map((condition, i) => {
    const dt = new Date(today);
    dt.setDate(today.getDate() + i);
    return {
      date: `${dt.getFullYear()}${pad(dt.getMonth() + 1)}${pad(dt.getDate())}`,
      weekday: WEEKDAYS[dt.getDay()],
      day: dt.getDate(),
      tmax: highs[i],
      tmin: lows[i],
      condition,
      label: CONDITION_LABEL[condition],
    };
  });

  return { location, days, source: "fallback" };
}
