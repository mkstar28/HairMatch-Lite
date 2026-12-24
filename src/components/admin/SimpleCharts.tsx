"use client";

import React from "react";

interface LineChartPoint {
  label: string;
  value: number;
}

export function SimpleLineChart({
  title,
  points,
  color = "#b88a44",
  unitPrefix = "",
}: {
  title: string;
  points: LineChartPoint[];
  color?: string;
  unitPrefix?: string;
}) {
  const width = 520;
  const height = 160;
  const padX = 24;
  const padY = 20;

  const maxVal = Math.max(1, ...points.map((p) => p.value));
  const coords = points.map((p, idx) => {
    const x =
      points.length <= 1
        ? width / 2
        : padX + (idx / (points.length - 1)) * (width - padX * 2);
    const y =
      height - padY - (p.value / maxVal) * (height - padY * 2);
    return { x, y, ...p };
  });

  const polylinePoints = coords.map((c) => `${c.x},${c.y}`).join(" ");

  return (
    <div className="rounded-2xl border border-cream-200 bg-white p-5 shadow-sm">
      <h3 className="text-sm font-bold text-charcoal-950">{title}</h3>
      {points.length === 0 ? (
        <p className="py-10 text-center text-xs text-stone-500">
          No data in selected date range.
        </p>
      ) : (
        <div className="mt-3">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="h-40 w-full overflow-visible"
            role="img"
            aria-label={title}
          >
            <line
              x1={padX}
              y1={height - padY}
              x2={width - padX}
              y2={height - padY}
              stroke="#e7e0d4"
              strokeWidth="1"
            />
            {coords.length > 1 && (
              <polyline
                fill="none"
                stroke={color}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={polylinePoints}
              />
            )}
            {coords.map((c) => (
              <circle key={c.label} cx={c.x} cy={c.y} r="3.5" fill={color}>
                <title>{`${c.label}: ${unitPrefix}${c.value}`}</title>
              </circle>
            ))}
          </svg>
          <div className="mt-1 flex justify-between text-[11px] text-stone-500">
            <span>{points[0]?.label}</span>
            <span>Peak: {unitPrefix}{maxVal}</span>
            <span>{points[points.length - 1]?.label}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export function SimpleBarChart({
  title,
  items,
  barColorClass = "bg-gold-500",
}: {
  title: string;
  items: Array<{ label: string; value: number }>;
  barColorClass?: string;
}) {
  const maxVal = Math.max(1, ...items.map((i) => i.value));

  return (
    <div className="rounded-2xl border border-cream-200 bg-white p-5 shadow-sm">
      <h3 className="text-sm font-bold text-charcoal-950">{title}</h3>
      {items.length === 0 ? (
        <p className="py-10 text-center text-xs text-stone-500">
          No data in selected date range.
        </p>
      ) : (
        <div className="mt-4 space-y-3">
          {items.map((item) => {
            const pct = Math.round((item.value / maxVal) * 100);
            return (
              <div key={item.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="truncate font-medium text-charcoal-900">
                    {item.label}
                  </span>
                  <span className="font-bold text-charcoal-950">
                    {item.value}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-cream-100">
                  <div
                    className={`h-full rounded-full ${barColorClass}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
