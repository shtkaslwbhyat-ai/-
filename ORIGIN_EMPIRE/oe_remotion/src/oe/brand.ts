import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

export const C = {
  navy: "#101A2A",
  gold: "#C49A48",
  ivory: "#E8E5DD",
  steel: "#526579",
  charcoal: "#171B22",
  bronze: "#80643A",
};

export const AR = "PlexAr";
export const SERIF = "Playfair";
export const SANS = "InterOE";

loadFont({ family: AR, url: staticFile("fonts/PlexAr-Medium.ttf"), weight: "500" });
loadFont({ family: AR, url: staticFile("fonts/PlexAr-SemiBold.ttf"), weight: "600" });
loadFont({ family: AR, url: staticFile("fonts/PlexAr-Bold.ttf"), weight: "700" });
loadFont({ family: SERIF, url: staticFile("fonts/Playfair.ttf"), weight: "400 900" });
loadFont({ family: SANS, url: staticFile("fonts/Inter-Medium.otf"), weight: "500" });
loadFont({ family: SANS, url: staticFile("fonts/Inter-SemiBold.otf"), weight: "600" });

export const FPS = 30;
export const sec = (s: number) => Math.round(s * FPS);
