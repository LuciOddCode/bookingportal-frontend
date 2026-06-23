"use client";

import { Heart, Share2 } from "lucide-react";
import { useEffect, useState } from "react";

type ListingHeaderActionsProps = {
    listingId: number;
    listingTitle: string;
};

const favoritesKey = "booking-portal-favorites";

function readFavorites(): number[] {
    try {
        const stored = localStorage.getItem(favoritesKey);
        return stored ? (JSON.parse(stored) as number[]) : [];
    } catch {
        return [];
    }
}

export function ListingHeaderActions({ listingId, listingTitle }: ListingHeaderActionsProps) {
    const [isFavorite, setIsFavorite] = useState(false);
    const [shareFeedback, setShareFeedback] = useState<string | null>(null);

    useEffect(() => {
        setIsFavorite(readFavorites().includes(listingId));
    }, [listingId]);

    function toggleFavorite() {
        const favorites = readFavorites();
        const nextFavorites = isFavorite
            ? favorites.filter((id) => id !== listingId)
            : [...favorites, listingId];

        localStorage.setItem(favoritesKey, JSON.stringify(nextFavorites));
        setIsFavorite(!isFavorite);
    }

    async function handleShare() {
        const url = window.location.href;

        try {
            if (navigator.share) {
                await navigator.share({ title: listingTitle, url });
                return;
            }

            await navigator.clipboard.writeText(url);
            setShareFeedback("Link copied");
            window.setTimeout(() => setShareFeedback(null), 2000);
        } catch {
            setShareFeedback("Could not share");
            window.setTimeout(() => setShareFeedback(null), 2000);
        }
    }

    return (
        <div className="flex items-center gap-2">
            <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-2 rounded-full border border-ink-300 bg-surface px-4 py-2 text-sm font-medium text-ink-700 transition-colors hover:bg-surface-muted"
                aria-label="Share listing"
            >
                <Share2 className="h-4 w-4" />
                Share
            </button>
            <button
                type="button"
                onClick={toggleFavorite}
                className="inline-flex items-center gap-2 rounded-full border border-ink-300 bg-surface px-4 py-2 text-sm font-medium text-ink-700 transition-colors hover:bg-surface-muted"
                aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
                aria-pressed={isFavorite}
            >
                <Heart
                    className={`h-4 w-4 ${isFavorite ? "fill-brand-500 text-brand-500" : ""}`}
                />
                {isFavorite ? "Saved" : "Save"}
            </button>
            {shareFeedback ? (
                <span className="text-xs text-ink-500">{shareFeedback}</span>
            ) : null}
        </div>
    );
}
