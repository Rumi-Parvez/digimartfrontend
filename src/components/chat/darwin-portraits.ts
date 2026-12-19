import type { StaticImageData } from "next/image";

import darwinGreeting from "@/assets/digimartcherecter/smile-happy.png";
import darwinListening from "@/assets/digimartcherecter/cute.png";
import darwinThinking from "@/assets/digimartcherecter/thinking no understaint.png";
import darwinHappy from "@/assets/digimartcherecter/happywithyou.png";

export type DarwinMood = "greeting" | "listening" | "thinking" | "happy";

export const DARWIN_PORTRAITS: Record<DarwinMood, StaticImageData> = {
  greeting: darwinGreeting,
  listening: darwinListening,
  thinking: darwinThinking,
  happy: darwinHappy,
};
