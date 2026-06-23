import { MapPin, Star } from "lucide-react";
import { ListingHeaderActions } from "./listing-header-actions";

type ListingHeaderInfoProps = {
    listingId: number;
    category: string;
    title: string;
    locationValue: string;
    hostRating: number;
    listingStatusLabel: string;
};

export function ListingHeaderInfo({
    listingId,
    category,
    title,
    locationValue,
    hostRating,
    listingStatusLabel,
}: ListingHeaderInfoProps) {
    return (
        <div className="space-y-4 p-5 md:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-2">
                    <p className="inline-flex rounded-full bg-brand-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-700">
                        {category}
                    </p>

                    <h1 className="text-2xl font-semibold tracking-tight text-ink-900 md:text-3xl lg:text-4xl">
                        {title}
                    </h1>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-600 md:text-sm">
                        <span className="inline-flex items-center gap-1.5">
                            <MapPin className="h-4 w-4" />
                            {locationValue}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <Star className="h-4 w-4 fill-current text-ink-700" />
                            {hostRating.toFixed(1)} host rating
                        </span>
                        <span>{listingStatusLabel}</span>
                    </div>
                </div>

                <ListingHeaderActions listingId={listingId} listingTitle={title} />
            </div>
        </div>
    );
}