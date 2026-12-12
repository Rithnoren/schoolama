import type { CSSProperties } from "react";

type PerformanceProps = {
  score?: number | null;
  periodLabel?: string;
};

const Performance = ({
  score = 9.2,
  periodLabel = "1st Semester - 2nd Semester",
}: PerformanceProps) => {
  const displayScore =
    score === null ? null : Math.max(0, Math.min(score, 10));
  const scorePercentage = displayScore === null ? 0 : displayScore * 10;
  const progressStyle: CSSProperties & {
    "--performance-progress": string;
  } = {
    "--performance-progress": `${scorePercentage} 100`,
  };
  const gaugePath = "M 20 110 A 90 90 0 0 1 200 110";

  return (
    <section
      aria-labelledby="performance-title"
      className="rounded-xl bg-white p-4 shadow-sm"
    >
      <header className="flex items-center justify-between">
        <h2 id="performance-title" className="text-lg font-semibold">
          Performance
        </h2>
        <button
          type="button"
          aria-label="Performance options"
          className="rounded-full px-2 text-lg leading-none text-slate-400 hover:bg-slate-100"
        >
          &hellip;
        </button>
      </header>

      <div className="relative mx-auto mt-3 h-40 max-w-[260px]">
        <svg
          aria-hidden="true"
          className="h-full w-full"
          viewBox="0 0 220 132"
          fill="none"
        >
          <path
            d={gaugePath}
            pathLength="100"
            stroke="#E2E8F0"
            strokeWidth="20"
            strokeLinecap="butt"
          />
          {displayScore !== null && (
            <>
              <path
                d={gaugePath}
                pathLength="100"
                stroke="#C3EBFA"
                strokeWidth="20"
                strokeDasharray={`${scorePercentage} 100`}
                strokeLinecap="butt"
                className="performance-gauge-progress"
                style={progressStyle}
              />
              <path
                d={gaugePath}
                pathLength="100"
                stroke="#FAE27C"
                strokeWidth="20"
                strokeDasharray={`${100 - scorePercentage} 100`}
                strokeDashoffset={`-${scorePercentage}`}
                strokeLinecap="butt"
                className="performance-gauge-remainder"
              />
            </>
          )}
        </svg>
        <div className="absolute inset-x-0 top-[57%] text-center">
          <p className="performance-score-value text-3xl font-semibold leading-none text-slate-900">
            {displayScore === null ? "—" : displayScore.toFixed(1)}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            {displayScore === null ? "No result available" : "of 10 max points"}
          </p>
        </div>
      </div>

      <p className="mt-1 text-center text-sm font-medium text-slate-700">
        {periodLabel}
      </p>
    </section>
  );
};

export default Performance;
