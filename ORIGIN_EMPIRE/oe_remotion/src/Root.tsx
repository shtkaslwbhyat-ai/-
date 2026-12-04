import { Composition } from "remotion";
import { EP001Hook } from "./oe/EP001Hook";
import { EP001HookMG } from "./oe/EP001HookMG";
import { EP001HookLib } from "./oe/EP001HookLib";
import { EP001HookPainted } from "./oe/EP001HookPainted";
import { Gallery, GALLERY_FRAMES } from "./oe/library/Gallery";
import { Gallery as PaintedGallery, GALLERY_FRAMES as PAINTED_FRAMES } from "./oe/library_painted/Gallery";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="EP001-Hook" component={EP001Hook} durationInFrames={2040} fps={30} width={1920} height={1080} />
      <Composition id="EP001-Hook-MG" component={EP001HookMG} durationInFrames={2040} fps={30} width={1920} height={1080} />
      <Composition id="EP001-Hook-Painted" component={EP001HookPainted} durationInFrames={2040} fps={30} width={1920} height={1080} />
      <Composition id="EP001-Hook-Lib" component={EP001HookLib} durationInFrames={2040} fps={30} width={1920} height={1080} />
      <Composition id="OE-Library" component={Gallery} durationInFrames={GALLERY_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="OE-Library-Painted" component={PaintedGallery} durationInFrames={PAINTED_FRAMES} fps={30} width={1920} height={1080} />
    </>
  );
};
