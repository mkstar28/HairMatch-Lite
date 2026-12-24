"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { siteConfig } from "@/config/site";
import { trackEvent } from "@/features/analytics/analytics";
import {
  clearFavoriteIds,
  FAVORITES_CHANGE_EVENT,
  readFavoriteIds,
  toggleFavoriteId,
} from "@/features/favorites/storage";

interface FavoritesContextValue {
  favoriteIds: string[];
  isHydrated: boolean;
  isFavorite: (id: string) => boolean;
  toggleFavorite: (id: string) => void;
  clearFavorites: () => void;
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setFavoriteIds(readFavoriteIds());
    setIsHydrated(true);

    const handleChange = (event: Event) => {
      const customEvent = event as CustomEvent<string[]>;
      if (Array.isArray(customEvent.detail)) {
        setFavoriteIds(customEvent.detail);
      } else {
        setFavoriteIds(readFavoriteIds());
      }
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === siteConfig.storageKeys.favorites) {
        setFavoriteIds(readFavoriteIds());
      }
    };

    window.addEventListener(FAVORITES_CHANGE_EVENT, handleChange);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener(FAVORITES_CHANGE_EVENT, handleChange);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const isFavorite = useCallback(
    (id: string) => favoriteIds.includes(id),
    [favoriteIds]
  );

  const toggleFavorite = useCallback((id: string) => {
    const { ids, added } = toggleFavoriteId(id);
    setFavoriteIds(ids);
    trackEvent(added ? "favorite_added" : "favorite_removed", {
      hairstyle_id: id,
    });
  }, []);

  const clearFavorites = useCallback(() => {
    clearFavoriteIds();
    setFavoriteIds([]);
  }, []);

  const value = useMemo(
    () => ({
      favoriteIds,
      isHydrated,
      isFavorite,
      toggleFavorite,
      clearFavorites,
    }),
    [favoriteIds, isHydrated, isFavorite, toggleFavorite, clearFavorites]
  );

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites(): FavoritesContextValue {
  const ctx = useContext(FavoritesContext);
  if (!ctx) {
    throw new Error("useFavorites must be used within a FavoritesProvider");
  }
  return ctx;
}
