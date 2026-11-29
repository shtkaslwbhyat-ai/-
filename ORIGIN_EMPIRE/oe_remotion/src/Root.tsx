import { Composition } from "remotion";
import { EP001Hook } from "./oe/EP001Hook";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="EP001-Hook"
      component={EP001Hook}
      durationInFrames={2040}
      fps={30}
      width={1920}
      height={1080}
    />
  );
};
