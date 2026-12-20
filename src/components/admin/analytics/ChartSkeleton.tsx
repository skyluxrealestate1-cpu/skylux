import React from "react";

interface ChartSkeletonProps {
  height?: string;
}

export default function ChartSkeleton({ height = "h-72" }: ChartSkeletonProps) {
  return (
    <div
      className={`w-full ${height} rounded-2xl bg-surface border border-line p-6 flex flex-col justify-between animate-pulse`}
    >
      <div className="flex items-center justify-between">
        <div className="h-4 w-32 bg-chip rounded-md" />
        <div className="h-4 w-16 bg-chip rounded-md" />
      </div>

      <div className="flex-1 flex items-end gap-3 pt-8 pb-4">
        {[40, 65, 30, 85, 55, 75, 45, 90, 60, 80, 50, 70].map((h, i) => (
          <div
            key={i}
            className="flex-1 bg-chip rounded-t-md"
            style={{ height: `${h}%` }}
          />
        ))}
      </div>

      <div className="h-3 w-full bg-chip rounded-md" />
    </div>
  );
}
