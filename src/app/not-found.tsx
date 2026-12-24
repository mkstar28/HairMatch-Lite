import Link from "next/link";
import { ArrowLeft, Scissors } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center sm:px-6">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-charcoal-950 text-gold-400">
        <Scissors className="h-6 w-6" aria-hidden="true" />
      </span>
      <h1 className="font-display mt-6 text-4xl font-bold text-charcoal-950">
        Page Not Found
      </h1>
      <p className="mt-3 text-sm text-stone-600 sm:text-base">
        The hairstyle or page you are looking for does not exist or may have moved.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/hairstyles"
          className="inline-flex items-center gap-2 rounded-xl bg-charcoal-950 px-5 py-3 text-sm font-semibold text-cream-50 hover:bg-charcoal-800"
        >
          <ArrowLeft className="h-4 w-4 text-gold-400" aria-hidden="true" />
          Browse Hairstyles
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl border border-cream-300 bg-white px-5 py-3 text-sm font-semibold text-charcoal-900 hover:border-gold-400"
        >
          Back Home
        </Link>
      </div>
    </div>
  );
}
