# KBS 스타일 주간 날씨

기상청 단기예보 API를 활용해 **KBS 방송 스타일** 주간 날씨 그래픽을 만들고, [Remotion](https://www.remotion.dev/)으로 MP4 영상을 렌더링하는 웹앱입니다.

![주간 날씨 미리보기](./docs/preview.gif)

## 기능

- 기상청 `getVilageFcst` 단기예보 연동 (서울 기본, 전국 주요 도시·위경도 직접 입력)
- KBS 방송 스타일 UI (날짜·요일·날씨 아이콘·최고/최저 기온)
- Remotion Player 실시간 미리보기 + 차분한 카드 등장 애니메이션
- 서버/CLI Remotion 렌더로 1280×720 MP4 생성

## 빠른 시작

```bash
npm install
cp .env.example .env.local   # 기상청 API 키 입력
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000) 을 엽니다.

## 환경 변수

`.env.local` 파일에 기상청 API 키를 설정합니다.

```
WEATHER_API_KEY=your_api_key_here
```

키는 [공공데이터포털](https://www.data.go.kr/) → 기상청_단기예보 조회서비스에서 발급받을 수 있습니다.

## 영상 렌더링

### 웹 UI

1. `npm run dev` 실행
2. 우측 **「MP4 렌더 (서버)」** 버튼 클릭
3. 렌더 완료 후 MP4 자동 다운로드

### 터미널

```bash
# dev 서버 실행 중이면 실데이터로 렌더
npm run render

# 도시 지정
npm run render -- 35.18 129.07 부산

# Remotion Studio (타임라인 편집·미리보기)
npm run studio
```

출력: `out/weather.mp4`

### README용 GIF 생성

```bash
npm run render
npm run gif
```

출력: `docs/preview.gif`

## 기술 스택

| 구분 | 기술 |
|------|------|
| 프레임워크 | Next.js 14 (App Router) |
| 스타일 | Tailwind CSS |
| 영상 | Remotion 4 + `@remotion/player` |
| 데이터 | 기상청 단기예보 Open API |
| 렌더 | `@remotion/renderer` (Headless Chrome + FFmpeg) |

## 프로젝트 구조

```
weather/
├── app/                  # Next.js 페이지 & API
│   ├── page.tsx          # Remotion Player 미리보기
│   └── api/
│       ├── forecast/     # 기상청 API 프록시
│       └── render/       # Remotion 서버 렌더
├── remotion/
│   ├── WeatherVideo.tsx  # 영상 컴포지션
│   └── Root.tsx
├── components/           # UI 컴포넌트
├── lib/                  # 격자 변환, 예보 파싱, 애니메이션 상수
├── scripts/
│   ├── render.mjs        # CLI 렌더
│   └── mp4-to-gif.mjs    # GIF 변환
└── docs/
    └── preview.gif       # README 데모 GIF
```

## 라이선스

MIT
