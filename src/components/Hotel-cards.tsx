'use client'

import { Masonry } from "antd";
import Link from "next/link";

export type Hotel = {
    id: number;
    title: string;
    category: string;
    price: number;
    description: string;
    image: string;
    locationValue: string;
    imageGallery: string[];
    guestCount: number;
    roomCount: number;
    bathroomCount: number
    hostName: string
    offers: {
        wifi: boolean,
        parking: boolean,
        bathtub: boolean,
        lunch: boolean,
        petsAllowed: boolean,
        tv: boolean
    }
};

type HotelCardsProps = {
    hotelList: Hotel[];
};


const buildListingHref = (listingId: number) => `/listings/${listingId}`;

export default function HotelCards({ hotelList }: HotelCardsProps) {
    return (
        <Masonry
            columns={4}
            gutter={16}
            items={hotelList.map((hotel) => ({
                key: String(hotel.id),
                data: hotel,
            }))}
            itemRender={({ data }) => (
                <Link key={data.id} href={buildListingHref(data.id)}>
                <article className="overflow-hidden rounded-2xl border border-ink-200 bg-surface shadow-sm transition-transform duration-300 hover:scale-103">
                    <img
                        src={data.image}
                        alt={data.title}
                        className="w-full object-cover"
                    />
                    <div className="space-y-1 p-3">
                        <h3 className="font-semibold text-ink-900">{data.title}</h3>
                        <p className="line-clamp-2 text-sm text-ink-600">{data.description}</p>
                        <p className="text-sm font-semibold text-brand-600">
                            ${data.price.toFixed(2)}
                        </p>
                    </div>
                </article>
                </Link>
            )}
        />
    );
}
