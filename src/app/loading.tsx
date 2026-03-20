export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div
        className="text-text-secondary text-[15px]"
        style={{ animation: "pulse-skeleton 2s ease-in-out infinite" }}
      >
        Loading...
      </div>
    </div>
  );
}
