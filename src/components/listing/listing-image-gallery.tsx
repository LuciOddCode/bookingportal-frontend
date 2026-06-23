'use client'

import { useMemo, useState } from "react";
import { SafeImage } from "../safe-image";

type ListingImageGalleryProps = {
    images: string[];
    altBase: string;
}

export function ListingImageGallery({images, altBase}: ListingImageGalleryProps) {
    
    const uniqueImages = useMemo(() => Array.from(new Set(images.filter(Boolean))), [images])
    const [activeIndex, setActiveIndex] = useState(0)
    if(uniqueImages.length === 0) return null

    const activeImage = uniqueImages[Math.min(activeIndex, uniqueImages.length - 1)]
    const conNavigate = uniqueImages.length > 1

    return (
        <section className="overflow-hidden rounded-3xl border border-ink-200 bg-surface shadow-sm ">
            <div className="relative">
                <SafeImage src={activeImage} alt={`${altBase} image ${activeIndex + 1}`} width={1600} height={900}
                className="h-[260px] w-full object-cover md:h-[460px]" priority/>
            </div>
        </section>
    )
}