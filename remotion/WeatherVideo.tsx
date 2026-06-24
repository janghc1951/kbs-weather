import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/NotoSansKR";
import {
  DayForecast,
  ForecastResult,
  WEEKDAY_FULL,
  weekdayColor,
} from "../lib/forecast";
import {
  CARD_DURATION,
  CARD_SCALE_FROM,
  CARD_TRANSLATE,
  HEADER_DURATION,
  cardDelay,
} from "../lib/anim";
import { weatherIconInner } from "../lib/weatherArt";

const { fontFamily } = loadFont("normal", {
  weights: ["500", "600", "700", "800", "900"],
});

// 웹 보드 기준 크기(808). 컴포지션 폭에 맞춰 스케일하여 웹과 비율을 일치시킨다.
const BASE_W = 808;

const COLORS = {
  bgTop: "#0d1b3e",
  bgMid: "#102a55",
  bgBottom: "#1a3a6b",
  high: "#ff8c1a",
  low: "#7ec8e3",
  white: "#ffffff",
};

const EASE = Easing.bezier(0.22, 1, 0.36, 1);

// Remotion의 Composition/Player props 제약(Record<string, unknown>)을 만족시키기 위한 인덱스 시그니처 포함
export type WeatherVideoProps = {
  data: ForecastResult;
  [key: string]: unknown;
};

function WeatherIconSvg({
  condition,
  size,
}: {
  condition: DayForecast["condition"];
  size: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      dangerouslySetInnerHTML={{ __html: weatherIconInner(condition) }}
    />
  );
}

function Card({
  day,
  index,
  total,
  s,
}: {
  day: DayForecast;
  index: number;
  total: number;
  s: number;
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const start = cardDelay(index) * fps;
  const end = (cardDelay(index) + CARD_DURATION) * fps;
  const p = interpolate(frame, [start, end], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });

  const translateY = (1 - p) * CARD_TRANSLATE * s;
  const scale = CARD_SCALE_FROM + (1 - CARD_SCALE_FROM) * p;

  return (
    <div
      style={{
        position: "relative",
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        paddingTop: 24 * s,
        paddingBottom: 28 * s,
        paddingLeft: 8 * s,
        paddingRight: 8 * s,
        opacity: p,
        transform: `translateY(${translateY}px) scale(${scale})`,
      }}
    >
      {index > 0 && (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 24 * s,
            height: "78%",
            width: 1,
            background: "rgba(255,255,255,0.15)",
          }}
        />
      )}

      {/* 날짜 + 요일 */}
      <div style={{ display: "flex", alignItems: "baseline", gap: 8 * s }}>
        <span
          style={{
            fontSize: 44 * s,
            fontWeight: 800,
            lineHeight: 1,
            color: COLORS.white,
          }}
        >
          {day.day}
        </span>
        <span
          style={{
            fontSize: 15 * s,
            fontWeight: 600,
            color: weekdayColor(day.weekday),
          }}
        >
          {WEEKDAY_FULL[day.weekday] ?? day.weekday}
        </span>
      </div>

      {/* 아이콘 */}
      <div
        style={{
          marginTop: 24 * s,
          height: 110 * s,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <WeatherIconSvg condition={day.condition} size={100 * s} />
      </div>

      {/* 상태 라벨 */}
      <div
        style={{
          marginTop: 8 * s,
          fontSize: 13 * s,
          fontWeight: 500,
          color: "rgba(255,255,255,0.7)",
        }}
      >
        {day.label}
      </div>

      {/* 기온 */}
      <div
        style={{
          marginTop: "auto",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 4 * s,
          paddingTop: 24 * s,
        }}
      >
        <span
          style={{
            fontSize: 34 * s,
            fontWeight: 800,
            lineHeight: 1,
            color: COLORS.high,
          }}
        >
          {day.tmax ?? "-"}
        </span>
        <span style={{ height: 1, width: 36 * s, background: "rgba(255,255,255,0.25)" }} />
        <span
          style={{
            fontSize: 28 * s,
            fontWeight: 700,
            lineHeight: 1,
            color: COLORS.low,
          }}
        >
          {day.tmin ?? "-"}
        </span>
      </div>

      {index === 0 && (
        <div
          style={{
            position: "absolute",
            left: 8 * s,
            right: 8 * s,
            bottom: 0,
            height: 3 * s,
            borderRadius: 999,
            background: "rgba(255,140,26,0.8)",
          }}
        />
      )}
    </div>
  );
}

export const WeatherVideo: React.FC<WeatherVideoProps> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const s = width / BASE_W;

  const headerP = interpolate(frame, [0, HEADER_DURATION * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });

  const n = data.days.length;

  return (
    <AbsoluteFill
      style={{
        fontFamily,
        background: `linear-gradient(135deg, ${COLORS.bgTop} 0%, ${COLORS.bgMid} 50%, ${COLORS.bgBottom} 100%)`,
      }}
    >
      {/* 하단 글로우 */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "radial-gradient(120% 80% at 50% 120%, rgba(255,255,255,0.18), transparent 60%)",
        }}
      />

      {/* 헤더 */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          display: "flex",
          alignItems: "center",
          gap: 12 * s,
          paddingLeft: 32 * s,
          paddingRight: 32 * s,
          paddingTop: 24 * s,
          paddingBottom: 24 * s,
          opacity: headerP,
          transform: `translateY(${(1 - headerP) * -20 * s}px)`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8 * s,
            borderRadius: 6 * s,
            background: "rgba(255,255,255,0.10)",
            paddingLeft: 12 * s,
            paddingRight: 12 * s,
            paddingTop: 6 * s,
            paddingBottom: 6 * s,
          }}
        >
          <span style={{ fontSize: 15 * s, fontWeight: 900, color: COLORS.white }}>
            KBS
          </span>
          <span
            style={{
              fontSize: 11 * s,
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: 0.2 * 11 * s,
              color: COLORS.low,
            }}
          >
            Weather
          </span>
        </div>
        <h1
          style={{
            margin: 0,
            fontSize: 26 * s,
            fontWeight: 800,
            color: COLORS.white,
          }}
        >
          주간 날씨
        </h1>
        <span
          style={{ fontSize: 15 * s, fontWeight: 500, color: "rgba(255,255,255,0.75)" }}
        >
          {data.location}, °C
        </span>
      </div>

      {/* 카드 영역 */}
      <div
        style={{
          position: "absolute",
          left: 24 * s,
          right: 24 * s,
          top: 88 * s,
          bottom: 28 * s,
          display: "flex",
        }}
      >
        {data.days.map((d, i) => (
          <Card key={`${d.date}-${i}`} day={d} index={i} total={n} s={s} />
        ))}
      </div>
    </AbsoluteFill>
  );
};
