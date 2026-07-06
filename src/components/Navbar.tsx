import { cookies } from "next/headers";
import { House } from "lucide-react";
import Link from "next/link";
import { AuthButtons } from "./Auth-buttons";
import apiClient from "@/lib/apiClient";

export async function Navbar() {
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;
    let user = null;

    if (token) {
        try {
            const response = await apiClient.get('/api/auth/me', {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            if (response.data.success) {
                user = response.data.data;
            }
        } catch (error) {
            console.error("Error fetching user profile in Navbar:", error);
        }
    }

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

                    <AuthButtons user={user} />
                </div>
            </nav>
        </header>
    );
}
