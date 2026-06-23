import { House } from "lucide-react";
import Link from "next/link";
import { AuthButtons } from "./Auth-buttons";

export async function Navbar() {

    // const hasHostedListings = 

    // const hostCtaLabel = hasHostedListings ? "Manage hosting" : "Start hosting";

    return (
        <header className="sticky top-0 z-40 border-b border-ink-200/80 bg-surface/95 backdrop-blur">
            <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
                <Link href="/" className="flex items-center gap-2 text-lg font-bold tracking-tight text-brand-500">
                    <House className="h-5 w-5" />
                    <span>RoamLK</span>
                </Link>

                <div className="flex items-center gap-2">

                    <Link href="/host" className="hidden rounded-full px-3 py-2 text-sm font-semibold text-ink-700 hover:bg-ink-100 md:inline-block">
                        Start hosting
                    </Link>

                    <AuthButtons />
                </div>
            </nav>
        </header>
    )
}
