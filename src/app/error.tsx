"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4">
      <h1 className="font-heading font-bold text-2xl text-text-primary mb-2">
        Something went wrong
      </h1>
      <p className="text-text-secondary text-[15px] mb-6 text-center max-w-md">
        {error.message || "An unexpected error occurred. Please try again."}
      </p>
      <button
        onClick={reset}
        className="h-10 px-4 bg-primary text-white rounded-md font-medium text-[15px] hover:bg-[#1d4ed8] active:scale-[0.97] transition-all duration-fast cursor-pointer"
      >
        Try again
      </button>
    </div>
  );
}
