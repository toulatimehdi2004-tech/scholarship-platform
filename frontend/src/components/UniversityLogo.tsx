"use client";

import React, { useState } from "react";
import { getUniversityLogoSrc } from "@/data/universityLogos";

interface UniversityLogoProps {
  id?: number | null;
  name: string;
  abbr?: string;
  fallbackColor?: string;
  size?: number;
  rounded?: "full" | "xl" | "2xl";
  className?: string;
}

function getFallbackMonogram(name: string, abbr?: string): string {
  if (abbr) return abbr.slice(0, 3).toUpperCase();
  const words = (name || "U")
    .replace(/\(.*?\)/g, "")
    .trim()
    .split(/\s+/)
    .filter((w) => !["of", "and", "the", "in", "for"].includes(w.toLowerCase()));
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return (words[0] || "U").slice(0, 2).toUpperCase();
}

export default function UniversityLogo({
  id,
  name,
  abbr,
  fallbackColor = "#2563eb",
  size = 36,
  rounded = "full",
  className = "",
}: UniversityLogoProps) {
  const src = getUniversityLogoSrc(id, name);
  const [failed, setFailed] = useState(false);

  const radiusClass =
    rounded === "2xl"
      ? "rounded-2xl"
      : rounded === "xl"
      ? "rounded-xl"
      : "rounded-full";

  const pad = size >= 56 ? 5 : size >= 36 ? 3 : 2;

  if (src && !failed) {
    return (
      <span
        className={`inline-flex items-center justify-center flex-shrink-0 overflow-hidden bg-white select-none shadow-sm ${radiusClass} ${className}`}
        style={{
          width: size,
          height: size,
          padding: pad,
          border: "1px solid rgba(255, 255, 255, 0.22)",
        }}
      >
        <img
          src={src}
          alt={`${name} official logo`}
          width={size - pad * 2}
          height={size - pad * 2}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="w-full h-full object-contain"
        />
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center justify-center flex-shrink-0 font-bold text-white select-none shadow-sm ${radiusClass} ${className}`}
      style={{
        width: size,
        height: size,
        background: `linear-gradient(135deg, ${fallbackColor}, #0f172a)`,
        border: "1px solid rgba(255, 255, 255, 0.18)",
        fontSize: Math.max(9.5, Math.round(size * 0.32)),
      }}
      aria-label={name}
    >
      {getFallbackMonogram(name, abbr)}
    </span>
  );
}
