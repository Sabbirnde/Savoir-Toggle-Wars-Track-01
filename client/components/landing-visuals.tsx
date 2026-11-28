"use client";

import { useEffect, useState, type CSSProperties } from "react";
import Link from "next/link";
import {
  Activity,
  BarChart3,
  Bot,
  Calendar,
  CheckCircle2,
  CheckSquare,
  ExternalLink,
  Eye,
  FileSearch,
  FileText,
  Filter,
  Globe,
  LayoutDashboard,
  Link2,
  MessageSquareText,
  Pause,
  Play,
  Search,
  Sparkles,
  Users,
  Wrench,
} from "lucide-react";
import {
  closedLoopSteps,
  loopDomainsData,
  loopPromptsData,
  loopTopicsData,
  solutionsTabs,
} from "./landing-content";
import { EngineLogo } from "./landing-icons";
import { useAnimatedNumber, useAutoCycle } from "./use-auto-cycle";

type HeroTab = "Visibility" | "Sentiment" | "Citations" | "Competition" | "Prompts";

const heroTabData: Record<
  HeroTab,
  {
    kpis: [string, string, string][];
    series: {
      name: string;
      color: string;
      path: string;
      area: string;
      pct: string;
      num: number;
      delta: string;
      up: boolean;
      dots: [number, number][];
    }[];
    topics: { name: string; pct: string; num: number; delta: string; up: boolean; color: string }[];
  }
> = {
  Visibility: {
    kpis: [
      ["Visibility Score", "75%", "+9% vs 66%"],
      ["Share of Voice", "38.2%", "+4.1% vs 34.1%"],
      ["Avg. Position", "#2", "↑ 1 vs #3"],
      ["Brand Mentions", "128", "+16 vs 112"],
    ],
    series: [
      {
        name: "ChatGPT",
        color: "#10a37f",
        path: "M 28 118 C 75 110, 115 96, 155 88 C 195 80, 235 60, 275 46 C 310 34, 338 28, 360 22",
        area: "M 28 118 C 75 110, 115 96, 155 88 C 195 80, 235 60, 275 46 C 310 34, 338 28, 360 22 L 360 150 L 28 150 Z",
        pct: "84%",
        num: 84,
        delta: "+8%",
        up: true,
        dots: [[28, 118], [155, 88], [275, 46], [360, 22]],
      },
      {
        name: "Gemini",
        color: "#60a5fa",
        path: "M 28 130 C 75 124, 115 116, 155 106 C 195 96, 235 84, 275 68 C 310 56, 338 50, 360 44",
        area: "M 28 130 C 75 124, 115 116, 155 106 C 195 96, 235 84, 275 68 C 310 56, 338 50, 360 44 L 360 150 L 28 150 Z",
        pct: "76%",
        num: 76,
        delta: "+5%",
        up: true,
        dots: [[28, 130], [155, 106], [275, 68], [360, 44]],
      },
      {
        name: "Google AI Overviews",
        color: "#f59e0b",
        path: "M 28 138 C 75 136, 115 124, 155 118 C 195 112, 235 94, 275 84 C 310 74, 338 70, 360 64",
        area: "M 28 138 C 75 136, 115 124, 155 118 C 195 112, 235 94, 275 84 C 310 74, 338 70, 360 64 L 360 150 L 28 150 Z",
        pct: "68%",
        num: 68,
        delta: "+3%",
        up: true,
        dots: [[28, 138], [155, 118], [275, 84], [360, 64]],
      },
      {
        name: "Perplexity (Planned)",
        color: "#22d3ee",
        path: "M 28 144 C 75 142, 115 136, 155 132 C 195 128, 235 120, 275 112 C 310 106, 338 102, 360 98",
        area: "M 28 144 C 75 142, 115 136, 155 132 C 195 128, 235 120, 275 112 C 310 106, 338 102, 360 98 L 360 150 L 28 150 Z",
        pct: "52%",
        num: 52,
        delta: "+2%",
        up: true,
        dots: [[28, 144], [155, 132], [275, 112], [360, 98]],
      },
    ],
    topics: [
      { name: "Comparison prompts", pct: "86%", num: 86, delta: "+11%", up: true, color: "#10a37f" },
      { name: "Category discovery", pct: "74%", num: 74, delta: "+7%", up: true, color: "#60a5fa" },
      { name: "Pricing & evaluation", pct: "69%", num: 69, delta: "+5%", up: true, color: "#f59e0b" },
      { name: "Technical workflows", pct: "58%", num: 58, delta: "-2%", up: false, color: "#a78bfa" },
    ],
  },
  Sentiment: {
    kpis: [
      ["Positive Share", "88%", "+6% vs 82%"],
      ["Neutral Share", "10%", "-4% vs 14%"],
      ["Risk Flags", "2%", "-2% vs 4%"],
      ["Reviewed Answers", "96", "+12 vs 84"],
    ],
    series: [
      {
        name: "ChatGPT",
        color: "#10a37f",
        path: "M 28 92 C 75 88, 115 76, 155 68 C 195 60, 235 48, 275 38 C 310 30, 338 26, 360 22",
        area: "M 28 92 C 75 88, 115 76, 155 68 C 195 60, 235 48, 275 38 C 310 30, 338 26, 360 22 L 360 150 L 28 150 Z",
        pct: "91%",
        num: 91,
        delta: "+6%",
        up: true,
        dots: [[28, 92], [155, 68], [275, 38], [360, 22]],
      },
      {
        name: "Gemini",
        color: "#60a5fa",
        path: "M 28 106 C 75 98, 115 92, 155 84 C 195 76, 235 66, 275 56 C 310 48, 338 44, 360 40",
        area: "M 28 106 C 75 98, 115 92, 155 84 C 195 76, 235 66, 275 56 C 310 48, 338 44, 360 40 L 360 150 L 28 150 Z",
        pct: "86%",
        num: 86,
        delta: "+4%",
        up: true,
        dots: [[28, 106], [155, 84], [275, 56], [360, 40]],
      },
      {
        name: "Google AI Overviews",
        color: "#f59e0b",
        path: "M 28 122 C 75 116, 115 110, 155 102 C 195 94, 235 84, 275 74 C 310 66, 338 62, 360 58",
        area: "M 28 122 C 75 116, 115 110, 155 102 C 195 94, 235 84, 275 74 C 310 66, 338 62, 360 58 L 360 150 L 28 150 Z",
        pct: "81%",
        num: 81,
        delta: "+5%",
        up: true,
        dots: [[28, 122], [155, 102], [275, 74], [360, 58]],
      },
      {
        name: "Claude (Planned)",
        color: "#d97757",
        path: "M 28 134 C 75 130, 115 126, 155 122 C 195 118, 235 112, 275 106 C 310 100, 338 96, 360 92",
        area: "M 28 134 C 75 130, 115 126, 155 122 C 195 118, 235 112, 275 106 C 310 100, 338 96, 360 92 L 360 150 L 28 150 Z",
        pct: "68%",
        num: 68,
        delta: "+2%",
        up: true,
        dots: [[28, 134], [155, 122], [275, 106], [360, 92]],
      },
    ],
    topics: [
      { name: "Product reliability", pct: "92%", num: 92, delta: "+8%", up: true, color: "#10a37f" },
      { name: "Onboarding speed", pct: "85%", num: 85, delta: "+4%", up: true, color: "#60a5fa" },
      { name: "Reporting clarity", pct: "81%", num: 81, delta: "+6%", up: true, color: "#f59e0b" },
      { name: "Pricing transparency", pct: "74%", num: 74, delta: "+3%", up: true, color: "#a78bfa" },
    ],
  },
  Citations: {
    kpis: [
      ["Total Citations", "342", "+48 vs 294"],
      ["First-Party Share", "29%", "+7% vs 22%"],
      ["Unique Domains", "46", "+5 vs 41"],
      ["Top Source Rate", "64%", "+4% vs 60%"],
    ],
    series: [
      {
        name: "ChatGPT",
        color: "#10a37f",
        path: "M 28 128 C 75 116, 115 98, 155 84 C 195 70, 235 52, 275 38 C 310 28, 338 22, 360 18",
        area: "M 28 128 C 75 116, 115 98, 155 84 C 195 70, 235 52, 275 38 C 310 28, 338 22, 360 18 L 360 150 L 28 150 Z",
        pct: "89%",
        num: 89,
        delta: "+12%",
        up: true,
        dots: [[28, 128], [155, 84], [275, 38], [360, 18]],
      },
      {
        name: "Gemini",
        color: "#60a5fa",
        path: "M 28 134 C 75 126, 115 112, 155 98 C 195 84, 235 72, 275 58 C 310 48, 338 42, 360 38",
        area: "M 28 134 C 75 126, 115 112, 155 98 C 195 84, 235 72, 275 58 C 310 48, 338 42, 360 38 L 360 150 L 28 150 Z",
        pct: "78%",
        num: 78,
        delta: "+9%",
        up: true,
        dots: [[28, 134], [155, 98], [275, 58], [360, 38]],
      },
      {
        name: "Google AI Overviews",
        color: "#f59e0b",
        path: "M 28 142 C 75 134, 115 124, 155 112 C 195 100, 235 88, 275 76 C 310 66, 338 60, 360 56",
        area: "M 28 142 C 75 134, 115 124, 155 112 C 195 100, 235 88, 275 76 C 310 66, 338 60, 360 56 L 360 150 L 28 150 Z",
        pct: "71%",
        num: 71,
        delta: "+6%",
        up: true,
        dots: [[28, 142], [155, 112], [275, 76], [360, 56]],
      },
      {
        name: "Copilot (Planned)",
        color: "#818cf8",
        path: "M 28 148 C 75 144, 115 138, 155 134 C 195 130, 235 124, 275 118 C 310 112, 338 108, 360 104",
        area: "M 28 148 C 75 144, 115 138, 155 134 C 195 130, 235 124, 275 118 C 310 112, 338 108, 360 104 L 360 150 L 28 150 Z",
        pct: "46%",
        num: 46,
        delta: "+3%",
        up: true,
        dots: [[28, 148], [155, 134], [275, 118], [360, 104]],
      },
    ],
    topics: [
      { name: "your-brand.example", pct: "61", num: 88, delta: "+14%", up: true, color: "#10a37f" },
      { name: "industry-guide.org", pct: "48", num: 72, delta: "+6%", up: true, color: "#60a5fa" },
      { name: "review-hub.example", pct: "37", num: 56, delta: "+3%", up: true, color: "#f59e0b" },
      { name: "docs.your-brand.example", pct: "29", num: 44, delta: "+19%", up: true, color: "#a78bfa" },
    ],
  },
  Competition: {
    kpis: [
      ["Your Share", "38.2%", "+4.1% vs 34.1%"],
      ["Competitor A", "31.4%", "-1.8% vs 33.2%"],
      ["Competitor B", "19.8%", "-0.9% vs 20.7%"],
      ["Prompt Gap Wins", "14", "+5 vs 9"],
    ],
    series: [
      {
        name: "Your Brand",
        color: "#10a37f",
        path: "M 28 122 C 75 112, 115 98, 155 86 C 195 74, 235 58, 275 44 C 310 34, 338 28, 360 24",
        area: "M 28 122 C 75 112, 115 98, 155 86 C 195 74, 235 58, 275 44 C 310 34, 338 28, 360 24 L 360 150 L 28 150 Z",
        pct: "38%",
        num: 78,
        delta: "+4%",
        up: true,
        dots: [[28, 122], [155, 86], [275, 44], [360, 24]],
      },
      {
        name: "Competitor A",
        color: "#60a5fa",
        path: "M 28 84 C 75 88, 115 92, 155 96 C 195 100, 235 104, 275 108 C 310 112, 338 114, 360 116",
        area: "M 28 84 C 75 88, 115 92, 155 96 C 195 100, 235 104, 275 108 C 310 112, 338 114, 360 116 L 360 150 L 28 150 Z",
        pct: "31%",
        num: 62,
        delta: "-2%",
        up: false,
        dots: [[28, 84], [155, 96], [275, 108], [360, 116]],
      },
      {
        name: "Competitor B",
        color: "#f59e0b",
        path: "M 28 116 C 75 118, 115 120, 155 124 C 195 128, 235 130, 275 132 C 310 134, 338 135, 360 136",
        area: "M 28 116 C 75 118, 115 120, 155 124 C 195 128, 235 130, 275 132 C 310 134, 338 135, 360 136 L 360 150 L 28 150 Z",
        pct: "20%",
        num: 42,
        delta: "-1%",
        up: false,
        dots: [[28, 116], [155, 124], [275, 132], [360, 136]],
      },
      {
        name: "Others",
        color: "#94a3b8",
        path: "M 28 142 C 75 142, 115 141, 155 142 C 195 142, 235 141, 275 143 C 310 144, 338 144, 360 144",
        area: "M 28 142 C 75 142, 115 141, 155 142 C 195 142, 235 141, 275 143 C 310 144, 338 144, 360 144 L 360 150 L 28 150 Z",
        pct: "11%",
        num: 22,
        delta: "0%",
        up: true,
        dots: [[28, 142], [155, 142], [275, 143], [360, 144]],
      },
    ],
    topics: [
      { name: "Your Brand", pct: "38%", num: 78, delta: "+4%", up: true, color: "#10a37f" },
      { name: "Competitor A", pct: "31%", num: 62, delta: "-2%", up: false, color: "#60a5fa" },
      { name: "Competitor B", pct: "20%", num: 42, delta: "-1%", up: false, color: "#f59e0b" },
      { name: "Competitor C", pct: "11%", num: 22, delta: "0%", up: true, color: "#a78bfa" },
    ],
  },
  Prompts: {
    kpis: [
      ["Tracked Prompts", "48", "+8 this cycle"],
      ["Mentioned Prompts", "36", "75% coverage"],
      ["Top-3 Placements", "29", "+6 vs 23"],
      ["Uncovered Gaps", "12", "Prioritized"],
    ],
    series: [
      {
        name: "ChatGPT",
        color: "#10a37f",
        path: "M 28 128 C 75 114, 115 100, 155 86 C 195 72, 235 56, 275 44 C 310 34, 338 28, 360 24",
        area: "M 28 128 C 75 114, 115 100, 155 86 C 195 72, 235 56, 275 44 C 310 34, 338 28, 360 24 L 360 150 L 28 150 Z",
        pct: "82%",
        num: 82,
        delta: "+10%",
        up: true,
        dots: [[28, 128], [155, 86], [275, 44], [360, 24]],
      },
      {
        name: "Gemini",
        color: "#60a5fa",
        path: "M 28 134 C 75 124, 115 114, 155 102 C 195 90, 235 76, 275 64 C 310 54, 338 48, 360 44",
        area: "M 28 134 C 75 124, 115 114, 155 102 C 195 90, 235 76, 275 64 C 310 54, 338 48, 360 44 L 360 150 L 28 150 Z",
        pct: "74%",
        num: 74,
        delta: "+7%",
        up: true,
        dots: [[28, 134], [155, 102], [275, 64], [360, 44]],
      },
      {
        name: "Google AI Overviews",
        color: "#f59e0b",
        path: "M 28 140 C 75 134, 115 126, 155 116 C 195 106, 235 94, 275 84 C 310 74, 338 68, 360 64",
        area: "M 28 140 C 75 134, 115 126, 155 116 C 195 106, 235 94, 275 84 C 310 74, 338 68, 360 64 L 360 150 L 28 150 Z",
        pct: "67%",
        num: 67,
        delta: "+4%",
        up: true,
        dots: [[28, 140], [155, 116], [275, 84], [360, 64]],
      },
      {
        name: "Google AI Mode (Planned)",
        color: "#38bdf8",
        path: "M 28 146 C 75 144, 115 140, 155 136 C 195 132, 235 126, 275 120 C 310 116, 338 112, 360 108",
        area: "M 28 146 C 75 144, 115 140, 155 136 C 195 132, 235 126, 275 120 C 310 116, 338 112, 360 108 L 360 150 L 28 150 Z",
        pct: "49%",
        num: 49,
        delta: "+2%",
        up: true,
        dots: [[28, 146], [155, 136], [275, 120], [360, 108]],
      },
    ],
    topics: [
      { name: "Best AEO tools 2026", pct: "90%", num: 90, delta: "+14%", up: true, color: "#10a37f" },
      { name: "Track ChatGPT mentions", pct: "82%", num: 82, delta: "+9%", up: true, color: "#60a5fa" },
      { name: "GEO citation audit", pct: "71%", num: 71, delta: "+6%", up: true, color: "#f59e0b" },
      { name: "AI Overview readiness", pct: "64%", num: 64, delta: "+5%", up: true, color: "#a78bfa" },
    ],
  },
};

const heroTabs: HeroTab[] = [
  "Visibility",
  "Sentiment",
  "Citations",
  "Competition",
  "Prompts",
];

const sidebarNav = [
  { label: "Overview", Icon: LayoutDashboard },
  { label: "Monitoring", Icon: Activity },
  { label: "Prompts", Icon: MessageSquareText },
  { label: "Answers", Icon: FileSearch },
  { label: "Visibility", Icon: Eye },
  { label: "Citations", Icon: Link2 },
  { label: "Competitors", Icon: Users },
  { label: "Technical", Icon: Wrench },
  { label: "Content", Icon: FileText },
  { label: "Actions", Icon: CheckSquare },
] as const;

const crawlerSeries = [
  {
    name: "GPTBot",
    engine: "ChatGPT",
    color: "#10a37f",
    count: "680k (20%)",
    delta: "+3%",
    up: true,
    endY: 20,
    path: "M 28 104 C 75 96, 115 88, 155 76 C 195 64, 235 48, 275 36 C 310 28, 338 24, 360 20",
  },
  {
    name: "BingBot",
    engine: "Copilot",
    color: "#008373",
    count: "468k (14%)",
    delta: "+1%",
    up: true,
    endY: 36,
    path: "M 28 112 C 75 106, 115 98, 155 88 C 195 78, 235 66, 275 54 C 310 46, 338 40, 360 36",
  },
  {
    name: "Googlebot",
    engine: "Gemini",
    color: "#60a5fa",
    count: "424k (12%)",
    delta: "+1%",
    up: true,
    endY: 48,
    path: "M 28 118 C 75 112, 115 106, 155 96 C 195 86, 235 76, 275 64 C 310 56, 338 52, 360 48",
  },
  {
    name: "OAI-SearchBot",
    engine: "Google AI Overviews",
    color: "#f59e0b",
    count: "380k (10%)",
    delta: "+2%",
    up: true,
    endY: 62,
    path: "M 28 128 C 75 124, 115 118, 155 110 C 195 102, 235 90, 275 78 C 310 70, 338 66, 360 62",
  },
  {
    name: "PerplexityBot",
    engine: "Perplexity",
    color: "#22d3ee",
    count: "320k (9%)",
    delta: "+3%",
    up: true,
    endY: 84,
    path: "M 28 136 C 75 132, 115 128, 155 122 C 195 116, 235 108, 275 98 C 310 92, 338 88, 360 84",
  },
  {
    name: "ClaudeBot",
    engine: "Claude",
    color: "#d97757",
    count: "248k (7%)",
    delta: "+4%",
    up: true,
    endY: 100,
    path: "M 28 144 C 75 140, 115 136, 155 132 C 195 128, 235 120, 275 114 C 310 108, 338 104, 360 100",
  },
] as const;

function CycleControl({
  isPaused,
  isRunning,
  onToggle,
}: {
  isPaused: boolean;
  isRunning: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      className="cycle-toggle"
      onClick={onToggle}
      aria-label={isPaused ? "Resume preview animation" : "Pause preview animation"}
      title={isPaused ? "Resume auto-cycle" : "Pause auto-cycle"}
    >
      <span
        className={isRunning ? "live-dot active" : "live-dot"}
        aria-hidden="true"
      />
      {isPaused ? <Play size={11} aria-hidden="true" /> : <Pause size={11} aria-hidden="true" />}
      <span>{isPaused ? "Paused" : isRunning ? "Live" : "Auto"}</span>
    </button>
  );
}

export function AnimatedStat({ value }: { value: string }) {
  const match = /^([^0-9-]*)(-?[0-9][0-9,]*(?:\.[0-9]+)?)(.*)$/.exec(value.trim());
  const rawNum = match ? Number(match[2].replaceAll(",", "")) : 0;
  const animated = useAnimatedNumber(Number.isFinite(rawNum) ? rawNum : 0, 420);

  if (!match || !Number.isFinite(rawNum)) {
    return <>{value}</>;
  }

  const [, prefix, numText, suffix] = match;
  const decimals = numText.includes(".") ? numText.split(".")[1].length : 0;
  const useCommas = numText.includes(",");
  const rounded =
    decimals > 0
      ? animated.toFixed(decimals)
      : useCommas
        ? Math.round(animated).toLocaleString("en-US")
        : String(Math.round(animated));

  return <>{`${prefix}${rounded}${suffix}`}</>;
}

const HERO_MARKET_PROFILES = {
  US: { label: "Country: US", scoreDelta: 0, countMult: 1 },
  UK: { label: "Country: UK", scoreDelta: -3, countMult: 0.84 },
  CA: { label: "Country: CA", scoreDelta: -5, countMult: 0.72 },
  DE: { label: "Country: DE", scoreDelta: -4, countMult: 0.79 },
} as const;

const HERO_PROMPT_SCOPES = ["All", "Comparison", "Discovery"] as const;
const HERO_WINDOWS = [
  { days: 7, label: "Nov 18 – Nov 24", runs: 144, mult: 1 },
  { days: 14, label: "Nov 11 – Nov 24", runs: 288, mult: 1.9 },
  { days: 30, label: "Oct 26 – Nov 24", runs: 600, mult: 3.7 },
] as const;

function adjustStat(raw: string, scoreDelta: number, countMult: number): string {
  if (raw.startsWith("#")) return raw;
  const match = /^([0-9][0-9,]*(?:\.[0-9]+)?)(%?)$/.exec(raw.trim());
  if (!match) return raw;
  const num = Number(match[1].replaceAll(",", ""));
  if (!Number.isFinite(num)) return raw;
  if (match[2] === "%") {
    const decimals = match[1].includes(".") ? match[1].split(".")[1].length : 0;
    const adjusted = Math.max(4, Math.min(99, num + scoreDelta * (decimals > 0 ? 0.6 : 1)));
    return `${decimals > 0 ? adjusted.toFixed(decimals) : Math.round(adjusted)}%`;
  }
  const scaled = Math.max(1, Math.round(num * countMult));
  return match[1].includes(",") ? scaled.toLocaleString("en-US") : String(scaled);
}

const HERO_DAYS = ["Nov 18", "Nov 19", "Nov 20", "Nov 21", "Nov 22", "Nov 23", "Nov 24"];

export function HeroShowcase() {
  const heroCycle = useAutoCycle<HTMLDivElement>({
    count: heroTabs.length,
    intervalMs: 2800,
  });
  const [rankMode, setRankMode] = useState<"Model" | "Topic">("Model");
  const [showEvents, setShowEvents] = useState(true);
  const [manualSeries, setManualSeries] = useState<string | null>(null);
  const [autoSeriesIdx, setAutoSeriesIdx] = useState(0);
  const [modelFilter, setModelFilter] = useState<
    "All" | "ChatGPT" | "Gemini" | "Google AI Overviews"
  >("All");
  const [country, setCountry] = useState<keyof typeof HERO_MARKET_PROFILES>("US");
  const [promptScopeIdx, setPromptScopeIdx] = useState(0);
  const [windowIdx, setWindowIdx] = useState(0);
  const [hoveredDot, setHoveredDot] = useState<{
    engine: string;
    day: string;
    pct: string;
    x: number;
    y: number;
  } | null>(null);

  useEffect(() => {
    if (!heroCycle.isRunning) return;
    const id = setInterval(() => {
      setAutoSeriesIdx((i) => (i + 1) % 3);
    }, 900);
    return () => clearInterval(id);
  }, [heroCycle.isRunning]);

  const activeTab = heroTabs[heroCycle.index];
  const current = heroTabData[activeTab];
  const market = HERO_MARKET_PROFILES[country];
  const win = HERO_WINDOWS[windowIdx];
  const scopeOffset = promptScopeIdx === 1 ? 3 : promptScopeIdx === 2 ? -2 : 0;
  const totalScoreDelta = market.scoreDelta + scopeOffset;
  const countMult = market.countMult * win.mult;

  const filteredSeries =
    modelFilter === "All"
      ? current.series
      : current.series.filter((s) => s.name === modelFilter);
  const activeSeriesList = filteredSeries.length > 0 ? filteredSeries : current.series;

  const baseRankRows = rankMode === "Model" ? activeSeriesList : current.topics;
  const rankRows = baseRankRows.map((r) => ({
    ...r,
    pct: adjustStat(r.pct, totalScoreDelta, countMult),
    num: Math.max(12, Math.min(98, r.num + totalScoreDelta)),
  }));

  const highlightedObj =
    (modelFilter !== "All" && current.series.find((s) => s.name === modelFilter)) ||
    (manualSeries && current.series.find((s) => s.name === manualSeries)) ||
    current.series[autoSeriesIdx % current.series.length];
  const highlighted = highlightedObj.name;
  const hasFilters =
    modelFilter !== "All" ||
    country !== "US" ||
    promptScopeIdx !== 0 ||
    windowIdx !== 0 ||
    manualSeries !== null;

  const mapSidebarToTab = (label: string): number | null => {
    if (label === "Visibility" || label === "Overview" || label === "Monitoring") return 0;
    if (label === "Citations" || label === "Answers") return 2;
    if (label === "Competitors") return 3;
    if (label === "Prompts") return 4;
    return null;
  };

  return (
    <div
      id="showcase"
      className="horizon-stage wrap"
      aria-label="Product interface preview"
      {...heroCycle.containerProps}
    >
      <div className="horizon-tunnel" aria-hidden="true">
        <svg className="tunnel-lines" viewBox="0 0 1200 640" preserveAspectRatio="none">
          <g stroke="currentColor" strokeWidth="1" fill="none" opacity="0.24">
            <rect x="240" y="120" width="720" height="400" rx="8" />
            <rect x="155" y="74" width="890" height="492" rx="10" />
            <rect x="70" y="28" width="1060" height="584" rx="12" />
            <line x1="0" y1="0" x2="240" y2="120" />
            <line x1="1200" y1="0" x2="960" y2="120" />
            <line x1="0" y1="640" x2="240" y2="520" />
            <line x1="1200" y1="640" x2="960" y2="520" />
            <line x1="360" y1="0" x2="420" y2="120" />
            <line x1="600" y1="0" x2="600" y2="120" />
            <line x1="840" y1="0" x2="780" y2="120" />
            <line x1="360" y1="640" x2="420" y2="520" />
            <line x1="600" y1="640" x2="600" y2="520" />
            <line x1="840" y1="640" x2="780" y2="520" />
            <line x1="0" y1="180" x2="240" y2="230" />
            <line x1="0" y1="320" x2="240" y2="320" />
            <line x1="0" y1="460" x2="240" y2="410" />
            <line x1="1200" y1="180" x2="960" y2="230" />
            <line x1="1200" y1="320" x2="960" y2="320" />
            <line x1="1200" y1="460" x2="960" y2="410" />
          </g>
        </svg>
      </div>

      <div className="app-window">
        <aside className="app-sidebar">
          <div className="app-brand-pill">
            <span className="dot" />
            <strong>Your Brand</strong>
          </div>
          <ul>
            {sidebarNav.map(({ label, Icon }) => {
              const targetIdx = mapSidebarToTab(label);
              const isCurrent =
                label === activeTab || (activeTab === "Competition" && label === "Competitors");
              return (
                <li key={label} className={isCurrent ? "active" : ""}>
                  {targetIdx !== null ? (
                    <button
                      type="button"
                      onClick={() => {
                        heroCycle.manualSelect(targetIdx);
                        setHoveredDot(null);
                      }}
                    >
                      <Icon size={13} aria-hidden="true" />
                      <span>{label}</span>
                    </button>
                  ) : (
                    <span>
                      <Icon size={13} aria-hidden="true" />
                      <span>{label}</span>
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </aside>

        <div className="app-main">
          <div className="app-topbar">
            <div className="app-topbar-left">
              <strong>Monitor</strong>
              <span className="demo-tag">Demo data</span>
            </div>
            <div className="app-topbar-meta">
              <span>Prompts: {Math.round(48 * win.mult)}</span>
              <span>Citations: {Math.round(342 * countMult)}</span>
              <CycleControl
                isPaused={heroCycle.isPaused}
                isRunning={heroCycle.isRunning}
                onToggle={heroCycle.togglePause}
              />
            </div>
          </div>

          <div className="app-subtabs" role="tablist" aria-label="Preview metric views">
            {heroTabs.map((tab, i) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={activeTab === tab}
                onClick={() => {
                  heroCycle.manualSelect(i);
                  setManualSeries(null);
                  setAutoSeriesIdx(0);
                  setHoveredDot(null);
                }}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="app-filters">
            <button
              type="button"
              className={modelFilter !== "All" ? "filter-chip active" : "filter-chip"}
              onClick={() => {
                const order = ["All", "ChatGPT", "Gemini", "Google AI Overviews"] as const;
                const next = order[(order.indexOf(modelFilter) + 1) % order.length];
                setModelFilter(next);
                setHoveredDot(null);
                heroCycle.manualSelect(heroCycle.index);
              }}
            >
              + Model: {modelFilter}
            </button>
            <button
              type="button"
              className={country !== "US" ? "filter-chip active" : "filter-chip"}
              onClick={() => {
                const order = ["US", "UK", "CA", "DE"] as const;
                setCountry(order[(order.indexOf(country) + 1) % order.length]);
                heroCycle.manualSelect(heroCycle.index);
              }}
            >
              {market.label}
            </button>
            <button
              type="button"
              className={promptScopeIdx !== 0 ? "filter-chip active" : "filter-chip"}
              onClick={() => {
                setPromptScopeIdx((p) => (p + 1) % HERO_PROMPT_SCOPES.length);
                heroCycle.manualSelect(heroCycle.index);
              }}
            >
              Prompt: {HERO_PROMPT_SCOPES[promptScopeIdx]}
            </button>
            <button
              type="button"
              className="muted-chip"
              disabled={!hasFilters}
              onClick={() => {
                setModelFilter("All");
                setCountry("US");
                setPromptScopeIdx(0);
                setWindowIdx(0);
                setManualSeries(null);
                setHoveredDot(null);
              }}
            >
              Reset Filters
            </button>
            <button
              type="button"
              className="date-chip"
              onClick={() => {
                setWindowIdx((w) => (w + 1) % HERO_WINDOWS.length);
                heroCycle.manualSelect(heroCycle.index);
              }}
            >
              <Calendar size={11} aria-hidden="true" /> {win.label}
            </button>
            <label className="events-toggle">
              <input
                type="checkbox"
                checked={showEvents}
                onChange={(e) => setShowEvents(e.target.checked)}
              />
              <span>Show Events</span>
            </label>
          </div>

          <div
            key={activeTab}
            className="app-kpis anim-fade-up"
            aria-live={heroCycle.isManual ? "polite" : "off"}
          >
            {current.kpis.map(([label, value, delta]) => (
              <div key={label} className="app-kpi">
                <small>{label}</small>
                <strong>
                  <AnimatedStat value={adjustStat(value, totalScoreDelta, countMult)} />
                </strong>
                <span>{delta}</span>
              </div>
            ))}
          </div>

          <div className="app-split">
            <div className="app-chart-card">
              <div className="app-card-head">
                <strong>
                  {activeTab} Over Time · <em className="series-label">{highlighted}</em>
                </strong>
                <span>n = {win.runs} runs</span>
              </div>
              <div className="chart-wrap">
                {hoveredDot && (
                  <div
                    className="chart-tooltip"
                    style={{
                      left: `${Math.min(82, Math.max(18, (hoveredDot.x / 368) * 100))}%`,
                      top: `${Math.max(8, (hoveredDot.y / 176) * 100 - 16)}%`,
                    }}
                  >
                    <strong>{hoveredDot.engine}</strong>
                    <span>
                      {hoveredDot.day} · {hoveredDot.pct}
                    </span>
                  </div>
                )}
                <svg
                  key={activeTab}
                  className="multi-chart"
                  viewBox="0 0 368 176"
                  role="img"
                  aria-label={`Illustrative ${activeTab.toLowerCase()} trend across AI engines`}
                  onMouseLeave={() => setHoveredDot(null)}
                >
                  <defs>
                    <linearGradient id="heroAreaFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={highlightedObj.color} stopOpacity="0.28" />
                      <stop offset="100%" stopColor={highlightedObj.color} stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  {[
                    [20, "100%"],
                    [52, "75%"],
                    [85, "50%"],
                    [118, "25%"],
                    [150, "0%"],
                  ].map(([y, tick]) => (
                    <g key={String(tick)}>
                      <text
                        x="0"
                        y={Number(y) + 3}
                        fontSize="8.5"
                        fill="currentColor"
                        opacity="0.45"
                      >
                        {tick}
                      </text>
                      <line
                        x1="28"
                        y1={Number(y)}
                        x2="360"
                        y2={Number(y)}
                        stroke="currentColor"
                        strokeOpacity="0.11"
                        strokeDasharray="3 4"
                      />
                    </g>
                  ))}
                  {showEvents && (
                    <g>
                      <line
                        x1="210"
                        y1="14"
                        x2="210"
                        y2="150"
                        stroke="#45c493"
                        strokeOpacity="0.55"
                        strokeDasharray="4 3"
                      />
                      <circle cx="210" cy="14" r="4.5" fill="#45c493" className="pulse-dot" />
                    </g>
                  )}
                  {current.series
                    .filter((s) => modelFilter === "All" || s.name === modelFilter)
                    .map((s) => {
                      const isActive = s.name === highlighted;
                      const lastDot = s.dots[s.dots.length - 1];
                      return (
                        <g
                          key={s.name}
                          style={{ opacity: isActive ? 1 : 0.4, transition: "opacity 0.3s ease" }}
                        >
                          {isActive && <path d={s.area} fill="url(#heroAreaFill)" />}
                          <path
                            d={s.path}
                            pathLength={1}
                            className="svg-draw"
                            fill="none"
                            stroke={s.color}
                            strokeWidth={isActive ? "2.8" : "1.8"}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          {isActive &&
                            s.dots.map(([cx, cy], idx) => (
                              <circle
                                key={idx}
                                cx={cx}
                                cy={cy}
                                r="4"
                                fill="#14171a"
                                stroke={s.color}
                                strokeWidth="2"
                                style={{ cursor: "pointer" }}
                                onMouseEnter={() =>
                                  setHoveredDot({
                                    engine: s.name,
                                    day: HERO_DAYS[Math.min(HERO_DAYS.length - 1, idx * 2)],
                                    pct: adjustStat(s.pct, totalScoreDelta, countMult),
                                    x: cx,
                                    y: cy,
                                  })
                                }
                              />
                            ))}
                          {isActive && lastDot && (
                            <circle
                              cx={lastDot[0]}
                              cy={lastDot[1]}
                              r="6.5"
                              fill={s.color}
                              fillOpacity="0.32"
                              className="pulse-dot"
                              style={{ pointerEvents: "none" }}
                            />
                          )}
                        </g>
                      );
                    })}
                  {HERO_DAYS.map((d, idx) => (
                    <text
                      key={d}
                      x={28 + idx * 55}
                      y="169"
                      textAnchor={idx === 0 ? "start" : idx === 6 ? "end" : "middle"}
                      fontSize="8.5"
                      fill="currentColor"
                      opacity="0.52"
                    >
                      {d}
                    </text>
                  ))}
                </svg>
              </div>
            </div>

            <div className="app-rank-card">
              <div className="app-card-head">
                <strong>Ranking</strong>
                <div className="mini-switch" role="group" aria-label="Breakdown mode">
                  <button
                    type="button"
                    aria-pressed={rankMode === "Model"}
                    onClick={() => setRankMode("Model")}
                  >
                    Model
                  </button>
                  <button
                    type="button"
                    aria-pressed={rankMode === "Topic"}
                    onClick={() => setRankMode("Topic")}
                  >
                    Topic
                  </button>
                </div>
              </div>
              <div className="rank-list">
                {rankRows.map((row) => {
                  const isSelected = rankMode === "Model" && highlighted === row.name;
                  return (
                    <button
                      type="button"
                      key={row.name}
                      className={isSelected ? "rank-row selected" : "rank-row"}
                      onClick={() => {
                        if (rankMode === "Model") {
                          setManualSeries(row.name);
                          heroCycle.manualSelect(heroCycle.index);
                        }
                      }}
                    >
                      <span className="rank-name">
                        {rankMode === "Model" ? (
                          <EngineLogo name={row.name} size={14} />
                        ) : (
                          <i style={{ background: row.color }} />
                        )}
                        <span>{row.name}</span>
                      </span>
                      <span className={row.up ? "delta up" : "delta down"}>
                        {row.delta}
                      </span>
                      <b>{row.pct}</b>
                      <span className="rank-bar" aria-hidden="true">
                        <em style={{ width: `${row.num}%`, background: row.color }} />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const discoverTabs = ["Topics", "Prompts", "Domains"] as const;

export function ClosedLoopShowcase() {
  // 0..2 = Step 0 (Topics / Prompts / Domains), 3 = Step 1 (Monitor), 4 = Step 2 (Act), 5 = Step 3 (Measure)
  const loopCycle = useAutoCycle<HTMLElement>({
    count: 6,
    intervalMs: 2200,
  });

  const step = loopCycle.index <= 2 ? 0 : loopCycle.index - 2;
  const tableTab = discoverTabs[loopCycle.index <= 2 ? loopCycle.index : 0];
  const tableRows =
    tableTab === "Topics"
      ? loopTopicsData
      : tableTab === "Prompts"
        ? loopPromptsData
        : loopDomainsData;

  return (
    <section
      id="how"
      className="arch-section wrap"
      aria-labelledby="how-title"
      {...loopCycle.containerProps}
    >
      <div className="loop-grid">
        <div className="horizon-frame compact">
          <div
            className="inner-window"
            aria-live={loopCycle.isManual ? "polite" : "off"}
          >
            <div className="inner-head">
              <div className="mini-tabs" role="tablist" aria-label="Loop data view">
                {discoverTabs.map((tab, tabIdx) => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={step === 0 && tableTab === tab}
                    onClick={() => loopCycle.manualSelect(tabIdx)}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <div className="head-controls">
                <span className="demo-tag">Demo data</span>
                <CycleControl
                  isPaused={loopCycle.isPaused}
                  isRunning={loopCycle.isRunning}
                  onToggle={loopCycle.togglePause}
                />
              </div>
            </div>

            {step === 0 && (
              <table key={tableTab} className="data-table anim-fade-up">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>{tableTab === "Domains" ? "Cited Domain" : tableTab.slice(0, -1)}</th>
                    <th>Trend</th>
                    <th>Volume ↓</th>
                  </tr>
                </thead>
                <tbody>
                  {tableRows.map((r, idx) => (
                    <tr
                      key={r.topic}
                      className="stagger-row"
                      style={{ "--i": idx } as CSSProperties}
                    >
                      <td>{r.rank}</td>
                      <td>
                        <span className="topic-cell">
                          <span>{r.topic}</span>
                          {r.hot && <em className="hot-pill">Hot</em>}
                        </span>
                      </td>
                      <td className={r.up ? "delta up" : "delta down"}>{r.delta}</td>
                      <td>{r.volume}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {step === 1 && (
              <div key="monitor" className="loop-panel anim-fade-up">
                <div className="app-kpis two">
                  <div className="app-kpi">
                    <small>Visibility Score</small>
                    <strong>75%</strong>
                    <span>+9% vs prior period</span>
                  </div>
                  <div className="app-kpi">
                    <small>Cited Sources</small>
                    <strong>46</strong>
                    <span>Across 3 engines</span>
                  </div>
                </div>
                <svg
                  className="multi-chart"
                  viewBox="0 0 360 150"
                  role="img"
                  aria-label="Engine comparison trend"
                >
                  <defs>
                    <linearGradient id="loopAreaFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10a37f" stopOpacity="0.24" />
                      <stop offset="100%" stopColor="#10a37f" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M 0 120 C 70 105, 130 92, 180 76 C 230 60, 290 42, 360 24 L 360 148 L 0 148 Z"
                    fill="url(#loopAreaFill)"
                  />
                  <path
                    pathLength={1}
                    className="svg-draw"
                    d="M 0 120 C 70 105, 130 92, 180 76 C 230 60, 290 42, 360 24"
                    fill="none"
                    stroke="#10a37f"
                    strokeWidth="2.5"
                  />
                  <path
                    pathLength={1}
                    className="svg-draw"
                    d="M 0 130 C 70 120, 130 108, 180 96 C 230 82, 290 66, 360 50"
                    fill="none"
                    stroke="#60a5fa"
                    strokeWidth="2.5"
                  />
                  <path
                    pathLength={1}
                    className="svg-draw"
                    d="M 0 140 C 70 132, 130 125, 180 112 C 230 98, 290 84, 360 68"
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="2.5"
                  />
                  <circle cx="356" cy="24" r="5" fill="#10a37f" fillOpacity="0.35" className="pulse-dot" />
                </svg>
              </div>
            )}

            {step === 2 && (
              <div key="act" className="loop-panel anim-fade-up">
                <div className="action-rows">
                  {[
                    ["Add comparison page for core category", "High impact", "ok"],
                    ["Resolve missing FAQ schema on /pricing", "Quick win", "ok"],
                    ["Add entity definitions to product docs", "Review", "warn"],
                    ["Update /sitemap.xml lastmod entries", "Healthy", "ok"],
                  ].map(([title, status, tone], idx) => (
                    <div
                      key={title}
                      className="action-row stagger-row"
                      style={{ "--i": idx } as CSSProperties}
                    >
                      <span>{title}</span>
                      <em className={`status-pill ${tone}`}>{status}</em>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {step === 3 && (
              <div key="measure" className="loop-panel anim-fade-up">
                <div className="app-kpis two">
                  <div className="app-kpi">
                    <small>AI-Referred Sessions</small>
                    <strong>4,180</strong>
                    <span>+24% in 30 days</span>
                  </div>
                  <div className="app-kpi">
                    <small>Crawler Coverage</small>
                    <strong>94%</strong>
                    <span>168 indexed pages</span>
                  </div>
                </div>
                <div className="action-rows">
                  {[
                    ["ChatGPT", "2,410 sessions · +18%"],
                    ["Gemini", "980 sessions · +14%"],
                    ["Google AI Overviews", "790 sessions · +11%"],
                  ].map(([engine, stats], idx) => (
                    <div
                      key={engine}
                      className="action-row stagger-row"
                      style={{ "--i": idx } as CSSProperties}
                    >
                      <span className="engine-cell">
                        <EngineLogo name={engine} size={14} />
                        <strong>{engine}</strong>
                      </span>
                      <span>{stats}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="loop-steps-col">
          <span className="eyebrow">THE CLOSED LOOP</span>
          <h2 id="how-title">The End-To-End AEO Platform</h2>
          <div className="loop-stepper" role="tablist" aria-label="Platform workflow steps">
            {closedLoopSteps.map((s, idx) => (
              <button
                key={s.num}
                type="button"
                role="tab"
                aria-selected={step === idx}
                className={step === idx ? "loop-step active" : "loop-step"}
                onClick={() => loopCycle.manualSelect(idx === 0 ? 0 : idx + 2)}
              >
                <span className="step-badge">{s.num}</span>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.description}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const monitorLegendEngines = ["ChatGPT", "Gemini", "Google AI Overviews"] as const;
const studioStepLabels = ["Create", "References", "Title", "Customization", "Outline"] as const;
const promptQueries = [
  "Best AEO tools for SaaS",
  "How to track ChatGPT mentions",
  "GEO vs traditional SEO",
  "AI citation monitoring guide",
] as const;

const auditRows = [
  {
    path: "/compare-platforms",
    errors: "1",
    repairable: "0",
    status: "Manual",
    tone: "bad",
    fix: "Add structured comparison table and canonical entity headings.",
  },
  {
    path: "/sitemap.xml",
    errors: "0",
    repairable: "0",
    status: "Healthy",
    tone: "ok",
    fix: "All 184 canonical URLs accessible to search and AI bots.",
  },
  {
    path: "/pricing",
    errors: "0",
    repairable: "1",
    status: "Review",
    tone: "warn",
    fix: "Add Offer/Plan schema markup and clear cadence labels.",
  },
  {
    path: "/docs/methodology",
    errors: "0",
    repairable: "0",
    status: "Healthy",
    tone: "ok",
    fix: "Observed/Modeled methodology definitions validated cleanly.",
  },
] as const;

export function FeaturesShowcase() {
  const promptCycle = useAutoCycle<HTMLElement>({
    count: 4,
    intervalMs: 1800,
  });
  const [customPrompt, setCustomPrompt] = useState("");
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [auditFilter, setAuditFilter] = useState<"All" | "Issues" | "Healthy">("All");
  const monitorCycle = useAutoCycle<HTMLElement>({
    count: monitorLegendEngines.length,
    intervalMs: 2000,
  });
  const auditCycle = useAutoCycle<HTMLElement>({
    count: auditRows.length,
    intervalMs: 2000,
  });
  const studioCycle = useAutoCycle<HTMLElement>({
    count: studioStepLabels.length,
    intervalMs: 2000,
  });
  const inspectorCycle = useAutoCycle<HTMLElement>({
    count: 2,
    intervalMs: 2400,
  });
  const crawlerCycle = useAutoCycle<HTMLElement>({
    count: 5,
    intervalMs: 2100,
  });

  const inspectTab = inspectorCycle.index === 0 ? "Brands" : "Citations";
  const activeCrawler = crawlerSeries[crawlerCycle.index];
  const promptTopics = [
    ["1", "Best AEO tools for SaaS", true, "+12%", true, "14,200"],
    ["2", "How to track ChatGPT mentions", true, "+18%", true, "11,840"],
    ["3", "GEO vs traditional SEO", false, "+9%", true, "9,650"],
    ["4", "AI citation monitoring guide", false, "-2%", false, "8,410"],
  ] as const;
  const trimmedCustom = customPrompt.trim();
  const visiblePromptTopics = trimmedCustom
    ? promptTopics.filter(([, topic]) =>
        topic.toLowerCase().includes(trimmedCustom.toLowerCase()),
      )
    : promptTopics;
  const filteredAuditRows =
    auditFilter === "All"
      ? auditRows
      : auditFilter === "Issues"
        ? auditRows.filter((r) => r.tone !== "ok")
        : auditRows.filter((r) => r.tone === "ok");
  const activeAudit = auditRows[auditCycle.index % auditRows.length];

  return (
    <section id="product" className="arch-section wrap" aria-labelledby="product-title">
      <div className="section-center-head">
        <span className="eyebrow">FEATURES</span>
        <h2 id="product-title">
          The Intelligence System Behind Your AI Search Growth
        </h2>
      </div>

      <div className="feature-stack">
        {/* 1. Prompt Research */}
        <article
          className="feature-row"
          data-reveal="pending"
          {...promptCycle.containerProps}
        >
          <div className="horizon-frame">
            <div className="inner-window">
              <div className="prompt-banner">
                <div className="inner-head">
                  <strong>Discover Prompt Opportunities</strong>
                  <div className="head-controls">
                    <span className="demo-tag">Demo data</span>
                    <CycleControl
                      isPaused={promptCycle.isPaused}
                      isRunning={promptCycle.isRunning}
                      onToggle={promptCycle.togglePause}
                    />
                  </div>
                </div>
                <div className="search-mock scan-pulse">
                  <Filter size={13} aria-hidden="true" />
                  <Search size={14} aria-hidden="true" />
                  <span key={promptCycle.index} className="anim-fade-up">
                    {trimmedCustom || promptQueries[promptCycle.index]}
                  </span>
                  <button
                    type="button"
                    className="analyze-btn"
                    onClick={() => {
                      setShowCustomInput((v) => !v);
                      promptCycle.manualSelect(promptCycle.index);
                    }}
                  >
                    {showCustomInput ? "Done" : "Analyze"}
                  </button>
                </div>
                {showCustomInput && (
                  <div className="custom-prompt-bar">
                    <input
                      type="text"
                      value={customPrompt}
                      onChange={(e) => {
                        setCustomPrompt(e.target.value);
                        promptCycle.manualSelect(promptCycle.index);
                      }}
                      placeholder="Filter sample topics (e.g. ChatGPT, SEO, citation)..."
                      aria-label="Filter sample prompt topics"
                    />
                  </div>
                )}
              </div>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Trending Topic</th>
                    <th>Trend</th>
                    <th>Demand ↓</th>
                  </tr>
                </thead>
                <tbody>
                  {(visiblePromptTopics.length > 0
                    ? visiblePromptTopics
                    : [["–", `Preview match for "${trimmedCustom}"`, true, "+14%", true, "Est. med"]]
                  ).map(([num, topic, hot, delta, up, demand], idx) => (
                    <tr
                      key={String(topic)}
                      className={promptCycle.index === idx ? "active-table-row" : undefined}
                      onClick={() => promptCycle.manualSelect(idx)}
                    >
                      <td>{num}</td>
                      <td>
                        <span className="topic-cell">
                          <span>{topic}</span>
                          {hot && <em className="hot-pill">Hot</em>}
                        </span>
                      </td>
                      <td className={up ? "delta up" : "delta down"}>{delta}</td>
                      <td>{demand}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="feature-copy">
            <span className="feature-icon">
              <Search size={18} aria-hidden="true" />
            </span>
            <h3>Prompt Research</h3>
            <p>
              Discover the exact prompts your audience asks AI assistants and prioritize
              high-intent topics where your brand should appear.
            </p>
            <Link href="/signup" className="feature-link">
              Explore prompts →
            </Link>
          </div>
        </article>

        {/* 2. Visibility Monitoring */}
        <article
          className="feature-row reverse"
          data-reveal="pending"
          {...monitorCycle.containerProps}
        >
          <div className="feature-copy">
            <span className="feature-icon">
              <Activity size={18} aria-hidden="true" />
            </span>
            <h3>Visibility Monitoring</h3>
            <p>
              Monitor brand mentions, sentiment, and competitive positioning across
              ChatGPT, Gemini, and Google AI Overviews with stored timestamps and sample sizes.
            </p>
            <Link href="/signup" className="feature-link">
              Explore monitoring →
            </Link>
          </div>
          <div className="horizon-frame">
            <div className="inner-window">
              <div className="inner-head">
                <strong>Visibility Over Time</strong>
                <div className="head-controls">
                  <span className="demo-tag">Demo data</span>
                  <CycleControl
                    isPaused={monitorCycle.isPaused}
                    isRunning={monitorCycle.isRunning}
                    onToggle={monitorCycle.togglePause}
                  />
                </div>
              </div>
              <div className="app-kpis">
                <div className="app-kpi"><small>Visibility</small><strong>75%</strong><span>+9%</span></div>
                <div className="app-kpi"><small>Share</small><strong>38.2%</strong><span>+4.1%</span></div>
                <div className="app-kpi"><small>Position</small><strong>#2</strong><span>↑ 1</span></div>
                <div className="app-kpi"><small>Mentions</small><strong>128</strong><span>+16</span></div>
              </div>
              {(() => {
                const monLines = [
                  {
                    path: "M 0 112 C 70 100, 125 88, 180 72 C 235 55, 295 40, 360 22",
                    area: "M 0 112 C 70 100, 125 88, 180 72 C 235 55, 295 40, 360 22 L 360 130 L 0 130 Z",
                    color: "#10a37f",
                    endY: 22,
                  },
                  {
                    path: "M 0 118 C 70 110, 125 102, 180 90 C 235 78, 295 62, 360 46",
                    area: "M 0 118 C 70 110, 125 102, 180 90 C 235 78, 295 62, 360 46 L 360 130 L 0 130 Z",
                    color: "#60a5fa",
                    endY: 46,
                  },
                  {
                    path: "M 0 124 C 70 120, 125 114, 180 104 C 235 94, 295 80, 360 68",
                    area: "M 0 124 C 70 120, 125 114, 180 104 C 235 94, 295 80, 360 68 L 360 130 L 0 130 Z",
                    color: "#f59e0b",
                    endY: 68,
                  },
                ];
                const activeLine = monLines[monitorCycle.index % monLines.length];
                return (
                  <svg
                    key={monitorCycle.inView ? "mon-live" : "mon-idle"}
                    className="multi-chart"
                    viewBox="0 0 360 132"
                    role="img"
                    aria-label="Visibility monitoring sample chart"
                  >
                    <defs>
                      <linearGradient id="featureAreaFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={activeLine.color} stopOpacity="0.25" />
                        <stop offset="100%" stopColor={activeLine.color} stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path d={activeLine.area} fill="url(#featureAreaFill)" />
                    {monLines.map((line, idx) => {
                      const isActive = monitorCycle.index === idx;
                      return (
                        <g key={line.color}>
                          <path
                            pathLength={1}
                            className="svg-draw"
                            d={line.path}
                            fill="none"
                            stroke={line.color}
                            strokeWidth={isActive ? "2.9" : "1.8"}
                            opacity={isActive ? 1 : 0.42}
                          />
                          {isActive && (
                            <circle
                              cx="355"
                              cy={line.endY}
                              r="5.5"
                              fill={line.color}
                              fillOpacity="0.35"
                              className="pulse-dot"
                            />
                          )}
                        </g>
                      );
                    })}
                  </svg>
                );
              })()}
              <div className="mini-legend">
                {monitorLegendEngines.map((engine, idx) => (
                  <button
                    key={engine}
                    type="button"
                    className={
                      monitorCycle.index === idx ? "legend-btn active" : "legend-btn"
                    }
                    onClick={() => monitorCycle.manualSelect(idx)}
                  >
                    <EngineLogo name={engine} size={12} /> {engine}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </article>

        {/* 3. Technical & Optimization Actions */}
        <article
          className="feature-row"
          data-reveal="pending"
          {...auditCycle.containerProps}
        >
          <div className="horizon-frame">
            <div className="inner-window">
              <div className="inner-head">
                <strong>Technical &amp; Sitemap Audit Report</strong>
                <div className="head-controls">
                  <span className="demo-tag">Demo data</span>
                  <CycleControl
                    isPaused={auditCycle.isPaused}
                    isRunning={auditCycle.isRunning}
                    onToggle={auditCycle.togglePause}
                  />
                </div>
              </div>
              <div className="app-kpis">
                <div className="app-kpi"><small>Sitemaps</small><strong>6</strong><span>Processed</span></div>
                <div className="app-kpi"><small>Pages</small><strong>590</strong><span>Checked</span></div>
                <div className="app-kpi"><small>Fixable</small><strong>3</strong><span>Repairable</span></div>
                <div className="app-kpi"><small>Manual</small><strong>1</strong><span>Error</span></div>
              </div>
              <div className="audit-filters" role="group" aria-label="Filter audit paths">
                {(["All", "Issues", "Healthy"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    aria-pressed={auditFilter === tab}
                    onClick={() => {
                      setAuditFilter(tab);
                      auditCycle.manualSelect(0);
                    }}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Sitemap / Path</th>
                    <th>Errors</th>
                    <th>Repairable</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAuditRows.map((row) => {
                    const globalIdx = auditRows.findIndex((r) => r.path === row.path);
                    const isActive =
                      auditFilter === "All"
                        ? auditCycle.index === globalIdx
                        : row.path === (filteredAuditRows[auditCycle.index % filteredAuditRows.length]?.path ?? row.path);
                    return (
                      <tr
                        key={row.path}
                        className={isActive ? "active-table-row" : undefined}
                        onClick={() => auditCycle.manualSelect(Math.max(0, globalIdx))}
                      >
                        <td>{row.path}</td>
                        <td>{row.errors}</td>
                        <td>{row.repairable}</td>
                        <td><em className={`status-pill ${row.tone}`}>{row.status}</em></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <div key={activeAudit.path} className="audit-detail anim-fade-up">
                <strong>{activeAudit.path}</strong>
                <span>{activeAudit.fix}</span>
              </div>
            </div>
          </div>
          <div className="feature-copy">
            <span className="feature-icon">
              <Wrench size={18} aria-hidden="true" />
            </span>
            <h3>Technical Audits &amp; Actions</h3>
            <p>
              Get a prioritized playbook of what holds your site back—structured data,
              entity clarity, and crawlable answers—ranked by impact.
            </p>
            <Link href="/signup" className="feature-link">
              Explore audits →
            </Link>
          </div>
        </article>

        {/* 4. Content Studio */}
        <article
          className="feature-row reverse"
          data-reveal="pending"
          {...studioCycle.containerProps}
        >
          <div className="feature-copy">
            <span className="feature-icon">
              <FileText size={18} aria-hidden="true" />
            </span>
            <h3>Content Studio</h3>
            <p>
              Draft structured, citation-ready comparison pages and briefs grounded in your
              own product evidence and the exact questions buyers ask.
            </p>
            <Link href="/signup" className="feature-link">
              Explore studio →
            </Link>
          </div>
          <div className="horizon-frame">
            <div className="inner-window studio-mock">
              <div className="studio-fields">
                <div className="inner-head">
                  <strong>Create new content</strong>
                  <div className="head-controls">
                    <span className="demo-tag">Demo data</span>
                    <CycleControl
                      isPaused={studioCycle.isPaused}
                      isRunning={studioCycle.isRunning}
                      onToggle={studioCycle.togglePause}
                    />
                  </div>
                </div>
                <div className="chip-row">
                  <span>Word Count: 1,600</span>
                  <span>Type: Comparison</span>
                  <span>Tone: Analytical</span>
                  <span>Language: EN</span>
                  <span>Market: US</span>
                  <span>Model: ChatGPT</span>
                </div>
                <div
                  className={
                    studioCycle.index <= 2 ? "field-box active-field" : "field-box"
                  }
                >
                  <small>Content Topic</small>
                  <div>AEO &amp; GEO Visibility Benchmarks</div>
                </div>
                <div
                  className={
                    studioCycle.index === 3 ? "field-box active-field" : "field-box"
                  }
                >
                  <small>Primary Keyword</small>
                  <div>AI Search Citation Tracking</div>
                </div>
                <div
                  className={
                    studioCycle.index === 4 ? "field-box active-field" : "field-box"
                  }
                >
                  <small>Secondary Keywords</small>
                  <div>answer engine optimization, AI citation audit, share of voice</div>
                </div>
              </div>
              <ol className="studio-steps" aria-label="Content studio workflow">
                {studioStepLabels.map((label, idx) => {
                  const cls =
                    idx < studioCycle.index
                      ? "done"
                      : idx === studioCycle.index
                        ? "active"
                        : "";
                  return (
                    <li key={label} className={cls}>
                      <button
                        type="button"
                        onClick={() => studioCycle.manualSelect(idx)}
                      >
                        <span>{idx + 1}</span> {label}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </article>

        {/* 5. Answer & Citation Inspector (Sample Answer Record) */}
        <article
          className="feature-row"
          data-reveal="pending"
          {...inspectorCycle.containerProps}
        >
          <div className="horizon-frame">
            <div className="inner-window inspector-mock">
              <div className="inspector-left">
                <div className="inner-head">
                  <strong>Sample Answer Record</strong>
                  <div className="head-controls">
                    <span className="demo-tag">Demo data</span>
                    <CycleControl
                      isPaused={inspectorCycle.isPaused}
                      isRunning={inspectorCycle.isRunning}
                      onToggle={inspectorCycle.togglePause}
                    />
                  </div>
                </div>
                <div className="inspector-meta">
                  <span>
                    <CheckCircle2 size={13} aria-hidden="true" /> Sentiment: 88% Positive
                  </span>
                  <span>Mentions: 4</span>
                </div>
                <div className="prompt-bubble">
                  Which tools help teams inspect AI citations and brand mentions?
                </div>
                <p className="answer-excerpt">
                  Teams evaluating AI visibility rely on tools that capture{" "}
                  <mark className={inspectTab === "Citations" ? "sweep active" : "sweep"}>
                    full prompt responses with source citations
                  </mark>{" "}
                  and separate observed mentions from modeled estimates.
                </p>
              </div>
              <div className="inspector-right">
                <div className="mini-tabs" role="tablist" aria-label="Answer evidence tabs">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={inspectTab === "Brands"}
                    onClick={() => inspectorCycle.manualSelect(0)}
                  >
                    Brands [3]
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={inspectTab === "Citations"}
                    onClick={() => inspectorCycle.manualSelect(1)}
                  >
                    Citations [3]
                  </button>
                </div>
                <div
                  key={inspectTab}
                  className="cite-list anim-fade-up"
                  aria-live={inspectorCycle.isManual ? "polite" : "off"}
                >
                  {inspectTab === "Citations"
                    ? [
                        ["industry-guide.org", "8 citations"],
                        ["example-review-site.com", "12 citations"],
                        ["your-brand.example", "5 citations"],
                      ].map(([domain, count], idx) => (
                        <div
                          key={domain}
                          className="cite-item stagger-row"
                          style={{ "--i": idx } as CSSProperties}
                        >
                          <span className="domain-badge">{domain[0].toUpperCase()}</span>
                          <span className="cite-domain">
                            <Link2 size={12} aria-hidden="true" /> {domain}
                          </span>
                          <b>{count}</b>
                          <ExternalLink size={12} aria-hidden="true" />
                        </div>
                      ))
                    : [
                        ["Your Brand", "#1 · Positive"],
                        ["Competitor A", "#2 · Neutral"],
                        ["Competitor B", "#3 · Mixed"],
                      ].map(([brand, info], idx) => (
                        <div
                          key={brand}
                          className="cite-item stagger-row"
                          style={{ "--i": idx } as CSSProperties}
                        >
                          <Sparkles size={13} aria-hidden="true" />
                          <span>{brand}</span>
                          <b>{info}</b>
                        </div>
                      ))}
                </div>
              </div>
            </div>
          </div>
          <div className="feature-copy">
            <span className="feature-icon">
              <Globe size={18} aria-hidden="true" />
            </span>
            <h3>Answer &amp; Citation Explorer</h3>
            <p>
              Inspect the exact captured prompt, full AI response, sentiment, and every
              cited domain so teams act on verifiable records instead of black-box averages.
            </p>
            <Link href="/signup" className="feature-link">
              Explore answers →
            </Link>
          </div>
        </article>

        {/* 6. AI Agent & Crawler Analytics + Traffic Attribution */}
        <article
          className="feature-row reverse"
          data-reveal="pending"
          {...crawlerCycle.containerProps}
        >
          <div className="feature-copy">
            <span className="feature-icon">
              <BarChart3 size={18} aria-hidden="true" />
            </span>
            <h3>AI Agent &amp; Traffic Analytics</h3>
            <p>
              Monitor how AI crawlers index your site alongside Google Analytics AI
              referral attribution to connect visibility gains to real sessions.
            </p>
            <Link href="/signup" className="feature-link">
              Explore traffic analytics →
            </Link>
          </div>
          <div className="horizon-frame">
            <div className="analytics-stack">
              <div className="inner-window">
                <div className="inner-head">
                  <strong>
                    <Bot size={14} aria-hidden="true" /> Agents &amp; Crawlers
                  </strong>
                  <div className="head-controls">
                    <span className="demo-tag">Demo data</span>
                    <CycleControl
                      isPaused={crawlerCycle.isPaused}
                      isRunning={crawlerCycle.isRunning}
                      onToggle={crawlerCycle.togglePause}
                    />
                  </div>
                </div>
                <div className="app-kpis three">
                  <div className="app-kpi">
                    <small>Total AI Crawl Visits</small>
                    <strong>3,350,000</strong>
                    <span>+61% vs 2,070,000</span>
                  </div>
                  <div className="app-kpi">
                    <small>Average Crawl Rate</small>
                    <strong>383,333</strong>
                    <span>+66% vs 230,000</span>
                  </div>
                  <div className="app-kpi">
                    <small>Pages Indexed</small>
                    <strong>168</strong>
                    <span>+133% vs 72</span>
                  </div>
                </div>
                <div className="crawler-split">
                  <svg
                    key={crawlerCycle.inView ? "crawl-live" : "crawl-idle"}
                    className="multi-chart"
                    viewBox="0 0 368 158"
                    role="img"
                    aria-label="Illustrative AI crawler traffic trend"
                  >
                    {[30, 68, 106, 144].map((y) => (
                      <line
                        key={y}
                        x1="12"
                        y1={y}
                        x2="360"
                        y2={y}
                        stroke="currentColor"
                        strokeOpacity="0.1"
                        strokeDasharray="3 4"
                      />
                    ))}
                    {crawlerSeries.map((c) => {
                      const isActive = c.name === activeCrawler.name;
                      return (
                        <g key={c.name}>
                          <path
                            pathLength={1}
                            className="svg-draw"
                            d={c.path}
                            fill="none"
                            stroke={c.color}
                            strokeWidth={isActive ? "2.9" : "1.7"}
                            opacity={isActive ? 1 : 0.4}
                            strokeLinecap="round"
                          />
                          {isActive && (
                            <circle
                              cx="358"
                              cy={c.endY}
                              r="5.5"
                              fill={c.color}
                              fillOpacity="0.35"
                              className="pulse-dot"
                            />
                          )}
                        </g>
                      );
                    })}
                  </svg>
                  <div className="crawler-breakdown">
                    {crawlerSeries.map((c, idx) => (
                      <button
                        type="button"
                        key={c.name}
                        className={
                          c.name === activeCrawler.name
                            ? "crawler-row selected"
                            : "crawler-row"
                        }
                        onClick={() => crawlerCycle.manualSelect(idx % 5)}
                      >
                        <span className="rank-name">
                          <EngineLogo name={c.name} size={13} />
                          <span>{c.name}</span>
                        </span>
                        <span className={c.up ? "delta up" : "delta down"}>{c.delta}</span>
                        <b>{c.count}</b>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="inner-window">
                <div className="inner-head">
                  <strong>Traffic Analytics</strong>
                  <span className="demo-tag">Demo data</span>
                </div>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Model</th>
                      <th>Impressions</th>
                      <th>Sessions ↓</th>
                      <th>Growth</th>
                      <th>Conv. %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ["1", "ChatGPT", "71,294", "6,513", "+12.5%", true, "11.9%"],
                      ["2", "Gemini", "21,120", "4,560", "+4.3%", true, "13.0%"],
                      ["3", "Google AI Overviews", "9,279", "805", "+7.9%", true, "13.2%"],
                      ["4", "Perplexity", "4,540", "245", "-5.2%", false, "13.1%"],
                      ["5", "Claude", "3,602", "131", "+9.8%", true, "13.0%"],
                    ].map(([num, model, imp, sess, growth, up, conv]) => (
                      <tr
                        key={String(model)}
                        className={
                          model === activeCrawler.engine ? "active-table-row" : undefined
                        }
                      >
                        <td>{num}</td>
                        <td>
                          <span className="engine-cell">
                            <EngineLogo name={String(model)} size={14} />
                            <span>{model}</span>
                          </span>
                        </td>
                        <td>{imp}</td>
                        <td>{sess}</td>
                        <td className={up ? "delta up" : "delta down"}>{growth}</td>
                        <td>{conv}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}

export function SolutionsShowcase() {
  // 10 states: 5 teams × 2 inspector tabs (Citations -> Brands)
  const solutionsCycle = useAutoCycle<HTMLElement>({
    count: solutionsTabs.length * 2,
    intervalMs: 2000,
  });
  const active = Math.floor(solutionsCycle.index / 2);
  const rightTab = solutionsCycle.index % 2 === 0 ? "Citations" : "Brands";
  const current = solutionsTabs[active];

  return (
    <section
      id="solutions"
      className="solutions-band"
      aria-labelledby="solutions-title"
      {...solutionsCycle.containerProps}
    >
      <div className="wrap solutions-inner">
        <span className="eyebrow">SOLUTIONS</span>
        <h2 id="solutions-title">Solutions Tailored To Your Team</h2>

        <div className="solutions-tabs" role="tablist" aria-label="Team solutions">
          {solutionsTabs.map((t, idx) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active === idx}
              onClick={() => solutionsCycle.manualSelect(idx * 2)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div key={current.id} className="solutions-summary anim-fade-up">
          <p>{current.description}</p>
          <Link href="/signup" className="button secondary">
            Get started →
          </Link>
        </div>

        <div className="horizon-frame solutions-frame">
          <div
            className="inner-window inspector-mock"
            aria-live={solutionsCycle.isManual ? "polite" : "off"}
          >
            <div key={current.id} className="inspector-left anim-fade-up">
              <div className="inner-head">
                <strong>{current.topic}</strong>
                <div className="head-controls">
                  <span className="demo-tag">Demo data</span>
                  <CycleControl
                    isPaused={solutionsCycle.isPaused}
                    isRunning={solutionsCycle.isRunning}
                    onToggle={solutionsCycle.togglePause}
                  />
                </div>
              </div>
              <div className="inspector-meta">
                <span>
                  <CheckCircle2 size={13} aria-hidden="true" /> {current.sentiment} (
                  {current.sentimentScore})
                </span>
                <span>Mentions: {current.mentions}</span>
              </div>
              <div className="prompt-bubble">{current.prompt}</div>
              <p className="answer-excerpt">
                {current.answerLead}{" "}
                <mark className={rightTab === "Citations" ? "sweep active" : "sweep"}>
                  {current.highlight}
                </mark>
              </p>
            </div>
            <div className="inspector-right">
              <div className="mini-tabs" role="tablist" aria-label="Solution evidence view">
                <button
                  type="button"
                  role="tab"
                  aria-selected={rightTab === "Brands"}
                  onClick={() => solutionsCycle.manualSelect(active * 2 + 1)}
                >
                  Brands [{current.brands.length}]
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={rightTab === "Citations"}
                  onClick={() => solutionsCycle.manualSelect(active * 2)}
                >
                  Citations [{current.citations.length}]
                </button>
              </div>
              <div key={`${current.id}-${rightTab}`} className="cite-list anim-fade-up">
                {rightTab === "Citations"
                  ? current.citations.map((c, idx) => (
                      <div
                        key={c.url}
                        className="cite-card stagger-row"
                        style={{ "--i": idx } as CSSProperties}
                      >
                        <span className="cite-card-head">
                          <span className="domain-badge">{c.domain[0].toUpperCase()}</span>
                          <strong>{c.domain}</strong>
                          <ExternalLink size={12} aria-hidden="true" />
                        </span>
                        <small>{c.title}</small>
                      </div>
                    ))
                  : current.brands.map((b, idx) => (
                      <div
                        key={b.name}
                        className="cite-card stagger-row"
                        style={{ "--i": idx } as CSSProperties}
                      >
                        <strong>
                          {b.name} · {b.share}
                        </strong>
                        <small>Sentiment: {b.sentiment}</small>
                      </div>
                    ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const methodologySamples = [
  {
    id: "low-confidence",
    label: "Run n = 3",
    engine: "Example engine · US market · n = 3",
    quote:
      "Your brand is described as an evidence-first AEO solution, and three sources are cited.",
    pill: "Low confidence · n = 3",
    tone: "warn",
    rows: [
      ["example-review-site.com", "12"],
      ["industry-guide.org", "8"],
      ["your-brand.example", "5"],
    ],
  },
  {
    id: "observed",
    label: "Observed n = 12",
    engine: "ChatGPT & Gemini · US market · n = 12",
    quote:
      "Your brand appears in 9 of 12 comparison answers with direct first-party documentation citations.",
    pill: "Observed · n = 12",
    tone: "ok",
    rows: [
      ["your-brand.example", "19"],
      ["industry-guide.org", "14"],
      ["comparison-index.example", "9"],
    ],
  },
  {
    id: "modeled",
    label: "Modeled n = 48",
    engine: "Multi-engine trend window · 14 days · n = 48",
    quote:
      "Share of voice increased +4.1% after structured FAQ and comparison updates were indexed.",
    pill: "Modeled · n = 48",
    tone: "ok",
    rows: [
      ["your-brand.example", "61"],
      ["industry-guide.org", "48"],
      ["review-hub.example", "37"],
    ],
  },
] as const;

export function MethodologyRecordShowcase() {
  const recCycle = useAutoCycle<HTMLDivElement>({
    count: methodologySamples.length,
    intervalMs: 3200,
  });
  const current = methodologySamples[recCycle.index];

  return (
    <div
      className="horizon-frame compact"
      data-reveal="pending"
      {...recCycle.containerProps}
    >
      <div className="inner-window answer-record">
        <div className="inner-head">
          <strong>Sample answer record</strong>
          <div className="head-controls">
            <span className="demo-tag">Demo data</span>
            <CycleControl
              isPaused={recCycle.isPaused}
              isRunning={recCycle.isRunning}
              onToggle={recCycle.togglePause}
            />
          </div>
        </div>
        <div className="mini-tabs record-tabs" role="tablist" aria-label="Sample record evidence types">
          {methodologySamples.map((sample, idx) => (
            <button
              key={sample.id}
              type="button"
              role="tab"
              aria-selected={recCycle.index === idx}
              onClick={() => recCycle.manualSelect(idx)}
            >
              {sample.label}
            </button>
          ))}
        </div>
        <div key={current.id} className="anim-fade-up">
          <p className="record-meta">{current.engine}</p>
          <blockquote>{current.quote}</blockquote>
          <span className={`confidence-pill ${current.tone}`}>{current.pill}</span>
          <div className="rows">
            {current.rows.map(([domain, count], idx) => (
              <span
                key={domain}
                className="stagger-row"
                style={{ "--i": idx } as CSSProperties}
              >
                {domain} <b>{count}</b>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
