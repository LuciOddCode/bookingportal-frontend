import HotelCards, { type Hotel } from "@/components/Hotel-cards";
import apiClient from "@/lib/apiClient";
import { Users, Mountain, Palmtree, Flame, Home, TreePalm, Waves, Landmark, Snowflake, ChevronRight } from "lucide-react";
import Link from "next/link";

type HomePageProps = {
  searchParams: Promise<{
    location?: string;
    category?: string;
    checkIn?: string;
    checkOut?: string;
    guests?: string;
    adults?: string;
    children?: string;
    infants?: string;
  }>;
};

const categoryItems = [
  { label: "Scenic views", icon: Mountain },
  { label: "Beachfront", icon: Palmtree },
  { label: "Guest favorites", icon: Flame },
  { label: "Cabins", icon: Home },
  { label: "Countryside stays", icon: TreePalm },
  { label: "Lakefront", icon: Waves },
  { label: "Historic homes", icon: Landmark },
  { label: "Ski-in/out", icon: Snowflake },
];

export default async function HomePage({ searchParams }: HomePageProps) {

  let hotels: Hotel[] = [];
  let error: string | null = null;

  try {
    const response = await apiClient.get<any>('/api/public/properties');
    hotels = response.data.data || [];
  } catch (err: any) {
    error = 'Failed to load hotels on the server.';
  }
  if (error) return <p>{error}</p>;

  const params = await searchParams;

  const hasAnyFilter = Boolean(params.location?.trim() ||
    params.category?.trim() ||
    params.checkIn?.trim() ||
    params.checkOut?.trim() ||
    params.guests?.trim() ||
    params.adults?.trim() ||
    params.children?.trim() ||
    params.infants?.trim());

  const requestedGuests = Number(params.adults ?? 0) +
    Number(params.children ?? 0) +
    Number(params.infants ?? 0) ||
    Number(params.guests ?? 1) ||
    1;

  const locationLabel = params.location?.trim() || "Anywhere";
  const guestParts: string[] = [];
  const guestsLabel = guestParts.length > 0
    ? guestParts.join(", ")
    : `${requestedGuests} guest${requestedGuests > 1 ? "s" : ""}`;

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 pb-14 pt-8 md:px-8 md:pb-12 md:pt-6">
      <section className="rounded-3xl border border-ink-200 bg-gradient-to-br from-brand-50 via-surface to-ink-50 p-6 md:p-10">
        <div className="mx-auto max-w-[50.5rem] text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-600">
            Thoughtfully selected homes across the Sri Lanka
          </p>
          <h1 className="mt-5 text-3xl font-bold tracking-tight text-ink-900 md:mt-3 md:text-5xl">
            Find the right place to stay
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-ink-600 md:mt-3 md:text-base">
            Explore professionally presented stays in leading Sri Lanka destinations.
            Filter by location, dates, and guest count to shortlist the best fit
            for your trip.
          </p>
        </div>

        <div className="mx-auto mt-7 max-w-[57.5rem] md:mt-8">
          {/* <HomeSearchBar initialLocation={params.location} initialGuests={params.guests} initialAdults={params.adults} initialChildren={params.children} initialInfants={params.infants} initialCheckIn={params.checkIn} initialCheckOut={params.checkOut}/> */}
        </div>

        <div className="mx-auto mt-6 flex max-w-[57.5rem] items-start justify-between gap-3">
          <div className="hide-scrollbar flex gap-2 overflow-x-auto whitespace-nowrap pb-1">
            {categoryItems.map((item) => {
              const Icon = item.icon;
              const isActive = params.category === item.label;
              return (
                <Link key={item.label} href={`/?category=${encodeURIComponent(item.label)}${params.location ? `&location=${encodeURIComponent(params.location)}` : ""}${params.guests ? `&guests=${encodeURIComponent(params.guests)}` : ""}${params.adults ? `&adults=${encodeURIComponent(params.adults)}` : ""}${params.children ? `&children=${encodeURIComponent(params.children)}` : ""}${params.infants ? `&infants=${encodeURIComponent(params.infants)}` : ""}${params.checkIn ? `&checkIn=${encodeURIComponent(params.checkIn)}` : ""}${params.checkOut ? `&checkOut=${encodeURIComponent(params.checkOut)}` : ""}`}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${isActive
                    ? "border-ink-900 bg-ink-900 text-white"
                    : "border-ink-300 text-ink-700 hover:bg-ink-100"}`}>
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </div>
          {hasAnyFilter ? (<Link href="/" className="inline-flex shrink-0 items-center gap-2 rounded-full border border-ink-300 px-4 py-2 text-sm font-medium text-ink-700 hover:bg-ink-100">
            Clear filters
          </Link>) : null}
        </div>

        <p className="mx-auto mt-3 max-w-[57.5rem] text-sm text-ink-600">
          Showing stays for{" "}
          <span className="font-medium text-ink-900">{guestsLabel}</span>
          {" · "}
          <span className="font-medium text-ink-900">dateLabel</span>
          {" · "}
          <span className="font-medium text-ink-900">{locationLabel}</span>
        </p>
      </section>

      <section className="mt-10 md:mt-8">
        <div className="mb-4 flex items-center gap-2">
          <h2 className="text-2xl font-semibold tracking-tight text-ink-900">
            Top pick across the Sri Lanka
          </h2>
          <ChevronRight className="h-5 w-5 text-ink-700" />
        </div>

        <HotelCards hotelList={hotels} />
      </section>

      <footer className="mt-16 rounded-3xl border border-ink-200 bg-surface p-6 shadow-sm md:mt-14 md:p-7">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <h3 className="text-2xl font-semibold text-ink-900">StayScape</h3>
            <p className="mt-3 max-w-xl text-sm text-ink-600">
              Discover carefully curated Sri Lanka stays with a booking flow designed
              for clarity and confidence. Compare homes quickly and reserve with
              ease.
            </p>
            <p className="mt-5 inline-flex items-center gap-1 text-xs text-ink-500">
              <Users className="h-3.5 w-3.5" />
              Powered by curated sample listing data focused on Sri Lanka destinations
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-ink-900">Explore</h4>
            <ul className="mt-3 space-y-2 text-sm text-ink-600">
              <li>City getaways</li>
              <li>Coastal retreats</li>
              <li>Cabin weekends</li>
              <li>Extended stays</li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-ink-900">Support</h4>
            <ul className="mt-3 space-y-2 text-sm text-ink-600">
              <li>Guest help center</li>
              <li>Host guidelines</li>
              <li>Cancellation policy</li>
              <li>Trust and safety</li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t border-ink-200 pt-4 text-xs text-ink-500">
          © {new Date().getFullYear()} StayScape. All rights reserved.
        </div>
      </footer>
    </main>
  );
}
