import { Hotel } from "@/components/Hotel-cards"
import { ListingAbout } from "@/components/listing/listing-about"
import { ListingBookedRanges } from "@/components/listing/listing-booked-ranges"
import ListingBookingSidebar from "@/components/listing/listing-booking-sidebar"
import { ListingHeaderInfo } from "@/components/listing/listing-header-info"
import { ListingImageGallery } from "@/components/listing/listing-image-gallery"
import { ListingMap } from "@/components/listing/listing-map"
import ListingOffers from "@/components/listing/listing-offers"
import apiClient from "@/lib/apiClient"
import { notFound } from "next/navigation"

type ListingPageProps = {
    params: Promise<{ listingId: string }>
}

export default async function listingPage({ params }: ListingPageProps) {
    const { listingId } = await params

    let hotel: Hotel;

    try {
        const response = await apiClient.get<Hotel>(`/products/${listingId}`)
        hotel = response.data
    } catch(err) {
        console.error(err)
        notFound()
    }

    const isDemoListing = false
    const hostRating = 4.9;

    const listing: Hotel = {
        id: hotel.id,
        title: hotel.title,
        description: hotel.description,
        locationValue: "Efito Solutions (Pvt) Ltd",
        image: hotel.image,
        imageGallery: [],
        price: hotel.price,
        category: hotel.category,
        guestCount: 20,
        roomCount: 5,
        bathroomCount: 2,
        hostName: "user?.name",
        offers: {
            wifi: true,
            parking: true,
            bathtub: false,
            lunch: true,
            petsAllowed: false,
            tv: true
        }
    }

    const [reservationCount, recentReservations, userActiveReservation] = [10, 3, {
        startDate: new Date("2022-03-25"),
        endDate: new Date("2022-03-25")
    }]

    const bookedRanges = [{
        startDate: new Date("2022-03-25"),
        endDate: new Date("2022-03-25")
    }]

    // const bookedRanges = recentReservations.map((reservation) => ({
    //     startDate: reservation.startDate,
    //     endDate: reservation.endDate
    // }));

    return (
        <main className="mx-auto min-h-screen max-w-7xl px-4 pb-28 pt-5 md:px-8 md:pb-10 md:pt-8">
            <article className="space-y-6 md:space-y-8">
                <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)] lg:items-start">
                    <div className="order-2 space-y-6 md:space-y-7 lg:order-1">
                        <section>
                            <ListingImageGallery images={listing.imageGallery.length > 0 ? listing.imageGallery : [listing.image]} altBase={listing.title} />
                            <ListingHeaderInfo listingId={listing.id} category={listing.category} title={listing.title} locationValue={listing.locationValue} hostRating={hostRating}
                                listingStatusLabel={isDemoListing
                                ? "Featured"
                                : reservationCount > 0
                                    ? `${reservationCount} confirmed booking${reservationCount > 1 ? "s" : ""}`
                                    : "Newly listed"} />
                        </section>

                        <ListingAbout description={listing.description} guestCount={listing.guestCount} roomCount={listing.roomCount} bathroomCount={listing.bathroomCount} hostName={listing.hostName} hostRating={hostRating} />

                        <ListingOffers offers={listing.offers}/>

                        <ListingBookedRanges bookedRanges={bookedRanges} />

                        <ListingMap locationValue={listing.locationValue} />
                    </div>

                    <div className="order-1 lg:order-2">
                        <ListingBookingSidebar listingId={listing.id} pricePerNight={listing.price} hostName={listing.hostName} reservationCount={reservationCount} userActiveReservation={userActiveReservation} maxGuests={listing.guestCount} unavailableRanges={bookedRanges} isLoggedIn={Boolean()} />
                    </div>
                </div>
            </article>
        </main>
    )

}