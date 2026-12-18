"use client";

import React from "react";
import {
  FileCode2,
  FileSpreadsheet,
  FileText,
  Film,
  FolderArchive,
  Headphones,
  Layers,
  Palette,
  Presentation,
  Type,
} from "lucide-react";
import {
  SiFigma,
  SiGithub,
  SiMongodb,
  SiNextdotjs,
  SiNodedotjs,
  SiReact,
  SiTailwindcss,
  SiTypescript,
} from "react-icons/si";
import { MotionReveal } from "@/components/shared/motion-reveal";

const TOOLS_ROW_1 = [
  { name: "Next.js", icon: SiNextdotjs, color: "text-black" },
  { name: "React", icon: SiReact, color: "text-[#0ea5e9]" },
  { name: "Figma", icon: SiFigma, color: "text-[#ec4899]" },
  { name: "TypeScript", icon: SiTypescript, color: "text-[#2563eb]" },
  { name: "Tailwind", icon: SiTailwindcss, color: "text-[#06b6d4]" },
  { name: "Node.js", icon: SiNodedotjs, color: "text-[#16a34a]" },
  { name: "MongoDB", icon: SiMongodb, color: "text-[#15803d]" },
  { name: "GitHub", icon: SiGithub, color: "text-black" },
];

const TOOLS_ROW_2 = [
  { name: "ZIP Kits", icon: FolderArchive, color: "text-[#ed6507]" },
  { name: "PDF Docs", icon: FileText, color: "text-[#dc2626]" },
  { name: "Source", icon: FileCode2, color: "text-[#2563eb]" },
  { name: "Slides", icon: Presentation, color: "text-[#f59e0b]" },
  { name: "Vectors", icon: Palette, color: "text-[#8b5cf6]" },
  { name: "Fonts", icon: Type, color: "text-black" },
  { name: "Audio", icon: Headphones, color: "text-[#10b981]" },
  { name: "Video", icon: Film, color: "text-[#ec4899]" },
  { name: "Sheets", icon: FileSpreadsheet, color: "text-[#16a34a]" },
  { name: "Systems", icon: Layers, color: "text-[#ed6507]" },
];

export function ToolsMarqueeSection() {
  const row1 = [...TOOLS_ROW_1, ...TOOLS_ROW_1];
  const row2 = [...TOOLS_ROW_2, ...TOOLS_ROW_2];

  return (
    <section className="w-full overflow-x-clip border-y border-neutral-100 bg-white py-16 lg:py-24">
      <div className="mb-12 px-5 text-center sm:px-8 lg:px-12 xl:px-16">
        <MotionReveal>
          <h2 className="mx-auto max-w-2xl text-3xl font-semibold tracking-[-0.03em] text-[#0a0a0a] sm:text-4xl lg:text-5xl">
            Built for the tools
            <span className="block">your team already uses</span>
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm text-neutral-500">
            Download clean templates, codebases, fonts, audio, and design systems
            compatible with every modern product stack.
          </p>
        </MotionReveal>
      </div>

      <div className="dm-marquee-wrap space-y-4 overflow-hidden">
        <div className="flex w-max gap-4 dm-marquee-left">
          {row1.map((t, idx) => {
            const Icon = t.icon;
            return (
              <div
                key={`t1-${t.name}-${idx}`}
                className="flex h-20 w-24 shrink-0 flex-col items-center justify-center gap-1.5 rounded-2xl border border-neutral-200 bg-white shadow-[0_2px_10px_rgba(10,10,10,0.03)] sm:h-24 sm:w-28"
              >
                <Icon className={`h-6 w-6 sm:h-7 sm:w-7 ${t.color}`} />
                <span className="text-[10px] font-semibold text-neutral-600">
                  {t.name}
                </span>
              </div>
            );
          })}
        </div>

        <div className="flex w-max gap-4 dm-marquee-right">
          {row2.map((t, idx) => {
            const Icon = t.icon;
            return (
              <div
                key={`t2-${t.name}-${idx}`}
                className="flex h-20 w-24 shrink-0 flex-col items-center justify-center gap-1.5 rounded-2xl border border-neutral-200 bg-[#fafafa] shadow-[0_2px_10px_rgba(10,10,10,0.03)] sm:h-24 sm:w-28"
              >
                <Icon className={`h-6 w-6 sm:h-7 sm:w-7 ${t.color}`} />
                <span className="text-[10px] font-semibold text-neutral-600">
                  {t.name}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
