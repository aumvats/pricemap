import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4">
      <h1 className="font-heading font-bold text-5xl text-text-primary mb-2">
        404
      </h1>
      <p className="text-text-secondary text-[15px] mb-6">
        This page could not be found.
      </p>
      <Link
        href="/"
        className="h-10 px-4 inline-flex items-center bg-primary text-white rounded-md font-medium text-[15px] hover:bg-[#1d4ed8] active:scale-[0.97] transition-all duration-fast"
      >
        Back to PriceMap
      </Link>
    </div>
  );
}
