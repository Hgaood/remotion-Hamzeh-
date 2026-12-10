import { Composition } from "remotion";
import { calculateReelMetadata, FPS, Reel } from "./Reel";
import { defaultReelProps, reelSchema } from "./Reel/schema";

// Each <Composition> is an entry in the Studio sidebar.
// To start a new reel: drop your clip in public/, duplicate the block below,
// give it a new id and point `src` at your file.
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Reel"
        component={Reel}
        schema={reelSchema}
        calculateMetadata={calculateReelMetadata}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{
          ...defaultReelProps,
          src: "sample-video.mp4",
        }}
      />
    </>
  );
};
