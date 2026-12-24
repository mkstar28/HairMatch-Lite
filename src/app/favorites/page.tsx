import type { Metadata } from "next";
import { FavoritesClient } from "@/components/favorites/FavoritesClient";

export const metadata: Metadata = {
  title: "Saved Styles",
  description:
    "View and manage the men's hairstyles you have saved locally in your browser on HairMatch Lite.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function FavoritesPage() {
  return <FavoritesClient />;
}
