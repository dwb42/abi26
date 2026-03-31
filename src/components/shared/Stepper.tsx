"use client";

import { Minus, Plus } from "lucide-react";
import { useCallback, useRef } from "react";
import { cn } from "@/lib/utils";

interface StepperProps {
  value: number;
  onChange: (value: number) => void;
  step?: number;
  min?: number;
  max?: number;
  label: string;
  formatValue?: (value: number) => string;
}

export function Stepper({
  value,
  onChange,
  step = 1,
  min = 0,
  max = 999,
  label,
  formatValue,
}: StepperProps) {
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const increment = useCallback(() => {
    onChange(Math.min(value + step, max));
  }, [value, step, max, onChange]);

  const decrement = useCallback(() => {
    onChange(Math.max(value - step, min));
  }, [value, step, min, onChange]);

  const startRepeat = (action: () => void) => {
    action();
    intervalRef.current = setInterval(action, 150);
  };

  const stopRepeat = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const displayValue = formatValue ? formatValue(value) : String(value);

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-muted-foreground">{label}</span>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onPointerDown={() => startRepeat(decrement)}
          onPointerUp={stopRepeat}
          onPointerLeave={stopRepeat}
          disabled={value <= min}
          className={cn(
            "flex items-center justify-center w-11 h-11 rounded-full border border-border",
            "active:bg-muted transition-colors select-none touch-none",
            value <= min && "opacity-30"
          )}
        >
          <Minus className="h-5 w-5" />
        </button>

        <span className="text-2xl font-semibold tabular-nums min-w-[80px] text-center">
          {displayValue}
        </span>

        <button
          type="button"
          onPointerDown={() => startRepeat(increment)}
          onPointerUp={stopRepeat}
          onPointerLeave={stopRepeat}
          disabled={value >= max}
          className={cn(
            "flex items-center justify-center w-11 h-11 rounded-full border border-border",
            "active:bg-muted transition-colors select-none touch-none",
            value >= max && "opacity-30"
          )}
        >
          <Plus className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
