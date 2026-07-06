import { cookies } from "next/headers";
import { Hotel } from "@/components/Hotel-cards";
import { ListingAbout } from "@/components/listing/listing-about";
import { ListingBookedRanges } from "@/components/listing/listing-booked-ranges";
import ListingBookingSidebar from "@/components/listing/listing-booking-sidebar";
import { ListingHeaderInfo } from "@/components/listing/listing-header-info";
import { ListingImageGallery } from "@/components/listing/listing-image-gallery";
import { ListingMap } from "@/components/listing/listing-map";
import ListingOffers from "@/components/listing/listing-offers";
import apiClient from "@/lib/apiClient";
import { notFound } from "next/navigation";

type ListingPageProps = {
    params: Promise<{ listingId: string }>;
};

export default async function listingPage({ params }: ListingPageProps) {
    const { listingId } = await params;

    let hotel: Hotel;
    let bookedRanges: Array<{ startDate: Date; endDate: Date }> = [];
    let userActiveReservation: { startDate: Date; endDate: Date } | null = null;

    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;
    const isLoggedIn = !!token;

    try {
        // Fetch property details
        const response = await apiClient.get<any>(`/api/public/properties/${listingId}`);
        if (!response.data.success) {
            notFound();
        }
        hotel = response.data.data;
    } catch (err) {
        console.error("Error fetching stay detail:", err);
        notFound();
    }

    try {
        // Fetch booked ranges
        const responseRanges = await apiClient.get<any>(`/api/public/properties/${listingId}/booked-ranges`);
        if (responseRanges.data.success) {
            bookedRanges = responseRanges.data.data.map((r: any) => ({
                startDate: new Date(r.startDate),
                endDate: new Date(r.endDate)
            }));
        }
    } catch (err) {
        console.error("Error fetching booked ranges:", err);
    }

    // Check if user has an active reservation for this stay
    if (token) {
        try {
            const userBookingsResponse = await apiClient.get<any>('/api/auth/bookings/me', {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (userBookingsResponse.data.success) {
                const userBookings = userBookingsResponse.data.data;
                const activeBooking = userBookings.find(
                    (b: any) => b.property._id === listingId && b.status === 'confirmed'
                );
                if (activeBooking) {
                    userActiveReservation = {
                        startDate: new Date(activeBooking.startDate),
                        endDate: new Date(activeBooking.endDate)
                    };
                }
            }
        } catch (e) {
            console.error("Error fetching user bookings for verification:", e);
        }
    }

    const hostRating = 4.9;
    const reservationCount = bookedRanges.length;

    return (
        <main className="mx-auto min-h-screen max-w-7xl px-4 pb-28 pt-5 md:px-8 md:pb-10 md:pt-8">
            <article className="space-y-6 md:space-y-8">
                <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)] lg:items-start">
                    <div className="order-2 space-y-6 md:space-y-7 lg:order-1">
                        <section>
                            <ListingImageGallery images={hotel.imageGallery && hotel.imageGallery.length > 0 ? hotel.imageGallery : [hotel.image]} altBase={hotel.title} />
                            <ListingHeaderInfo listingId={hotel.id} category={hotel.category} title={hotel.title} locationValue={hotel.locationValue} hostRating={hostRating}
                                listingStatusLabel={reservationCount > 0
                                    ? `${reservationCount} confirmed booking${reservationCount > 1 ? "s" : ""}`
                                    : "Newly listed"} />
                        </section>

                        <ListingAbout description={hotel.description} guestCount={hotel.guestCount} roomCount={hotel.roomCount} bathroomCount={hotel.bathroomCount} hostName={hotel.hostName} hostRating={hostRating} />

                        <ListingOffers offers={hotel.offers}/>

                        <ListingBookedRanges bookedRanges={bookedRanges} />

                        <ListingMap locationValue={hotel.locationValue} />
                    </div>

                    <div className="order-1 lg:order-2">
                        <ListingBookingSidebar listingId={hotel.id} pricePerNight={hotel.price} hostName={hotel.hostName} reservationCount={reservationCount} userActiveReservation={userActiveReservation} maxGuests={hotel.guestCount} unavailableRanges={bookedRanges} isLoggedIn={isLoggedIn} />
                    </div>
                </div>
            </article>
        </main>
    );
}