import { Composition } from "remotion";
import { Showcase } from "./Showcase";
import { FPS } from "./theme";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Showcase"
    component={Showcase}
    durationInFrames={26 * FPS}
    fps={FPS}
    width={1920}
    height={1080}
  />
);
