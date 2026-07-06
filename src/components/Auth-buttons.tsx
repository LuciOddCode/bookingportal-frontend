"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Menu, UserCircle2 } from "lucide-react";

type AuthButtonsProps = {
    user?: {
        firstName: string;
        lastName?: string;
        role: number;
    } | null;
};

export function AuthButtons({ user }: AuthButtonsProps) {
    if (user) {
        return <UserMenu user={user} />;
    }

    return (
        <div className="flex items-center gap-2">
            <Link href="/login" className="rounded-full border border-ink-300 px-3 py-1.5 text-xs font-semibold text-ink-700">
                Sign in
            </Link>

            <Link href="/register" className="rounded-full bg-brand-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-600">
                Create account
            </Link>
        </div>
    );
}

function UserMenu({ user }: { user: { firstName: string, lastName?: string, role: number } }) {
    const [open, setOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handlePointerDown(event: MouseEvent | TouchEvent) {
            if (!menuRef.current)
                return;
            const target = event.target as Node | null;
            if (target && !menuRef.current.contains(target)) {
                setOpen(false);
            }
        }
        function handleEscape(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setOpen(false);
            }
        }
        document.addEventListener("mousedown", handlePointerDown);
        document.addEventListener("touchstart", handlePointerDown);
        document.addEventListener("keydown", handleEscape);
        return () => {
            document.removeEventListener("mousedown", handlePointerDown);
            document.removeEventListener("touchstart", handlePointerDown);
            document.removeEventListener("keydown", handleEscape);
        };
    }, []);

    const handleSignOut = () => {
        // Clear cookies and redirect
        document.cookie = "accessToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax";
        if (typeof window !== 'undefined') {
            localStorage.removeItem("accessToken");
            window.location.href = "/";
        }
    };

    const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ");

    return (
        <div className="relative" ref={menuRef}>
            <button type="button" className="flex items-center gap-2 rounded-full border border-ink-300 bg-surface px-3 py-2 shadow-sm" onClick={() => setOpen((prev) => !prev)}>
                <Menu className="h-4 w-4 text-ink-700" />
                <UserCircle2 className="h-6 w-6 text-ink-500" />
            </button>

            {open ? (
                <div className="absolute right-0 top-12 z-50 w-48 rounded-2xl border border-ink-200 bg-surface p-2 shadow-xl">
                    <p className="px-3 py-2 text-xs font-semibold text-ink-600 truncate" title={fullName}>
                        {fullName}
                    </p>

                    {user.role === 0 && (
                        <Link href="/admin/users" className="block w-full rounded-xl px-3 py-2 text-left text-sm font-semibold text-brand-600 hover:bg-brand-50" 
                            onClick={() => setOpen(false)}>
                            Manage Users
                        </Link>
                    )}

                    <Link href="/bookings" className="block w-full rounded-xl px-3 py-2 text-left text-sm font-medium text-ink-700 hover:bg-ink-100" 
                        onClick={() => setOpen(false)}>
                        Bookings
                    </Link>

                    <button type="button" className="w-full rounded-xl px-3 py-2 text-left text-sm font-medium text-ink-700 hover:bg-ink-100" 
                        onClick={handleSignOut}>
                        Sign out
                    </button>
                </div>
            ) : null}
        </div>
    );
}