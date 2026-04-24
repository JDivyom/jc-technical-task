"use client";

interface CarouselControlsProps {
  heading: string;
  onPrevious: () => void;
  onNext: () => void;
  previousAriaLabel?: string;
  nextAriaLabel?: string;
  className?: string;
}

export function CarouselControls({
  heading,
  onPrevious,
  onNext,
  previousAriaLabel = "Previous",
  nextAriaLabel = "Next",
  className = ""
}: CarouselControlsProps) {
  return (
    <div className={`mx-auto mb-6 flex w-full max-w-xl items-center justify-between ${className}`}>
      <button
        type="button"
        className="flex h-12 w-12 items-center justify-center rounded-full border-4 border-[#15314f] bg-[#345f87] text-2xl font-bold text-white transition hover:bg-[#2b5378]"
        aria-label={previousAriaLabel}
        onClick={onPrevious}
      >
        &lt;
      </button>
      <h2 className="m-0 text-center text-[clamp(1.2rem,2.1vw,1.9rem)] font-semibold text-[#15314f]">
        {heading}
      </h2>
      <button
        type="button"
        className="flex h-12 w-12 items-center justify-center rounded-full border-4 border-[#15314f] bg-[#345f87] text-2xl font-bold text-white transition hover:bg-[#2b5378]"
        aria-label={nextAriaLabel}
        onClick={onNext}
      >
        &gt;
      </button>
    </div>
  );
}

