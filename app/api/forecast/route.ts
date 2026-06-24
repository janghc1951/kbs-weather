import { NextRequest, NextResponse } from "next/server";
import { latLonToGrid } from "@/lib/grid";
import {
  getBaseDateTime,
  parseForecast,
  fallbackForecast,
} from "@/lib/forecast";

export const dynamic = "force-dynamic";

const ENDPOINT =
  "https://apis.data.go.kr/1360000/VilageFcstInfoService_2.0/getVilageFcst";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const lat = Number(searchParams.get("lat") ?? "37.5665");
  const lon = Number(searchParams.get("lon") ?? "126.978");
  const location = searchParams.get("name") ?? "서울";

  const apiKey = process.env.WEATHER_API_KEY;

  // 키가 없으면 예시 데이터로 동작
  if (!apiKey) {
    return NextResponse.json(fallbackForecast(location));
  }

  const { nx, ny } = latLonToGrid(lat, lon);
  const { baseDate, baseTime } = getBaseDateTime();

  const params = new URLSearchParams({
    serviceKey: apiKey,
    dataType: "JSON",
    numOfRows: "1000",
    pageNo: "1",
    base_date: baseDate,
    base_time: baseTime,
    nx: String(nx),
    ny: String(ny),
  });

  try {
    const res = await fetch(`${ENDPOINT}?${params.toString()}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      return NextResponse.json(fallbackForecast(location));
    }

    const data = await res.json();
    const header = data?.response?.header;
    const items = data?.response?.body?.items?.item;

    if (header?.resultCode !== "00" || !Array.isArray(items)) {
      return NextResponse.json(fallbackForecast(location));
    }

    const result = parseForecast(items, location);

    // 파싱 결과가 비었으면 fallback
    if (!result.days.length) {
      return NextResponse.json(fallbackForecast(location));
    }

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(fallbackForecast(location));
  }
}
