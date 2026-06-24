import { Composition } from "remotion";
import { WeatherVideo, WeatherVideoProps } from "./WeatherVideo";
import { fallbackForecast } from "../lib/forecast";
import { totalDuration } from "../lib/anim";

const FPS = 30;
const WIDTH = 1280;
const HEIGHT = 720;

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="WeatherVideo"
      component={WeatherVideo}
      durationInFrames={Math.round(totalDuration(6) * FPS)}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{ data: fallbackForecast("서울") } as WeatherVideoProps}
      calculateMetadata={({ props }) => {
        const n = props.data?.days?.length ?? 6;
        return {
          durationInFrames: Math.round(totalDuration(n) * FPS),
        };
      }}
    />
  );
};
