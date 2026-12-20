"use client";

import { cn } from "@/lib/cn";
import {
  ASPECT_RATIOS,
  ASPECT_RATIO_LABELS,
  type AspectRatio,
} from "@/lib/birthday/types";

const PREVIEW_BOX = 26;

function previewSize(ratio: AspectRatio) {
  const [w, h] = ratio.split(":").map(Number);
  const scale = PREVIEW_BOX / Math.max(w, h);
  return { width: Math.round(w * scale), height: Math.round(h * scale) };
}

export function AspectRatioPicker({
  value,
  onChange,
  disabled,
}: {
  value: AspectRatio;
  onChange: (ratio: AspectRatio) => void;
  disabled?: boolean;
}) {
  return (
    <fieldset disabled={disabled}>
      <legend className="text-sm font-medium text-ink-800">Card shape</legend>
      <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-8">
        {ASPECT_RATIOS.map((ratio) => {
          const selected = ratio === value;
          const size = previewSize(ratio);
          return (
            <label
              key={ratio}
              className={cn(
                "flex cursor-pointer flex-col items-center gap-1.5 rounded-xl px-1 py-2.5 ring-1 transition-colors",
                "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-crimson-500",
                selected
                  ? "bg-ink-900 text-white ring-ink-900"
                  : "bg-white text-ink-700 ring-ink-100 hover:bg-ink-50",
                disabled && "cursor-not-allowed opacity-60",
              )}
            >
              <input
                type="radio"
                name="aspect-ratio"
                value={ratio}
                checked={selected}
                onChange={() => onChange(ratio)}
                className="sr-only"
              />
              <span className="grid h-7 w-7 place-items-center" aria-hidden>
                <span
                  className={cn(
                    "rounded-[3px] border-[1.5px]",
                    selected ? "border-white/90" : "border-ink-400",
                  )}
                  style={size}
                />
              </span>
              <span className="text-[12px] font-semibold leading-none">{ratio}</span>
              <span
                className={cn(
                  "text-[10.5px] leading-none",
                  selected ? "text-white/70" : "text-ink-500",
                )}
              >
                {ASPECT_RATIO_LABELS[ratio]}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
