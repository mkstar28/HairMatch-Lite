import type { Metadata } from "next";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { AdminReferenceImagesClient } from "@/components/admin/AdminReferenceImagesClient";
import { getAuthenticatedUser } from "@/lib/supabase/auth-helpers";

export const metadata: Metadata = {
  title: "Admin Reference Images",
  robots: { index: false, follow: false },
};

export default async function AdminReferenceImagesPage() {
  const user = await getAuthenticatedUser();

  if (!user || !user.isAdmin) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-700">
          <ShieldAlert className="h-6 w-6" aria-hidden="true" />
        </span>
        <h1 className="font-display mt-4 text-2xl font-bold text-charcoal-950">
          Administrator Access Required
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Sign in with an authorized administrator account to generate hairstyle
          reference images.
        </p>
        <Link
          href="/virtual-try-on"
          className="mt-6 inline-block rounded-xl bg-charcoal-950 px-5 py-2.5 text-sm font-semibold text-cream-50"
        >
          Go to Sign In
        </Link>
      </div>
    );
  }

  return <AdminReferenceImagesClient />;
}
