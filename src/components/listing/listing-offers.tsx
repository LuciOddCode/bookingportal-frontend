import { Bath, CarFront, PawPrint, Sparkles, Tv, Utensils, Wifi } from 'lucide-react'

type offersProps = {
    offers: {
        wifi: boolean,
        parking: boolean,
        bathtub: boolean,
        lunch: boolean,
        petsAllowed: boolean,
        tv: boolean
    }
}

const offersConfig: { key: keyof offersProps['offers']; icon: typeof Wifi; label: string }[] = [
    { key: 'wifi', icon: Wifi, label: "Wi-Fi" },
    { key: 'lunch', icon: Utensils, label: "Lunch" },
    { key: 'parking', icon: CarFront, label: "Free Parking" },
    { key: 'petsAllowed', icon: PawPrint, label: "Pets allowed" },
    { key: 'bathtub', icon: Bath, label: "Bathtub" },
    { key: 'tv', icon: Tv, label: "TV" },
];

export default function ListingOffers({ offers }: offersProps) {
    const activeOffers = offersConfig.filter(({ key }) => offers[key]);

    return (
        <section className="rounded-3xl border border-ink-200 bg-gradient-to-br from-surface via-surface to-ink-50/70 p-4 shadow-sm md:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-200 pb-3">
                <div className="inline-flex items-center gap-2">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                        <Sparkles className="h-4 w-4" />
                    </span>
                    <h2 className="text-sm font-semibold text-ink-900 md:text-base">
                        What this place offers
                    </h2>
                </div>
            </div>
            <ul className="mt-3 grid sm:grid-cols-2 grid-cols-1 gap-x-4 gap-y-3 text-md text-ink-700">
                {activeOffers.map(({ icon: Icon, label }) => (
                    <li key={label} className="inline-flex items-center gap-2">
                        <Icon className="h-5 w-5 shrink-11" />
                        <span>{label}</span>
                    </li>
                ))}
            </ul>

            <div className='mt-4 font-bold'>
                Note:
            </div>
            <p className='text-sm text-ink-500'>Note by host</p>
        </section>
    )
}
