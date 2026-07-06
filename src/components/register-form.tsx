'use client'

import { useState } from "react";
import apiClient from "@/lib/apiClient";

export default function RegisterForm() {
    const [role, setRole] = useState<'CUSTOMER' | 'HOTEL_STAFF'>('CUSTOMER');
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [organizationName, setOrganizationName] = useState("");
    
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [googleLoading, setGoogleLoading] = useState(false);

    async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");
        setIsLoading(true);

        const nameParts = name.trim().split(/\s+/);
        const firstName = nameParts[0] || '';
        const lastName = nameParts.slice(1).join(' ') || '';

        try {
            const response = await apiClient.post("/api/public/register", {
                firstName,
                lastName,
                email,
                password,
                organizationName: role === 'HOTEL_STAFF' ? organizationName : undefined,
                role,
            });

            if (response.data.success) {
                const { accessToken } = response.data.data;
                document.cookie = `accessToken=${accessToken}; path=/; max-age=${3600 * 24}; SameSite=Lax`;
                window.location.href = "/";
            } else {
                setError(response.data.error || "Registration failed");
            }
        } catch (err: any) {
            setError(err.response?.data?.error || "Registration failed. Please try again.");
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="mt-5">
            {/* Role Selection Tabs */}
            <div className="flex gap-1.5 rounded-xl bg-ink-100 p-1 mb-5">
                <button
                    type="button"
                    onClick={() => setRole('CUSTOMER')}
                    className={`flex-1 rounded-lg py-2.5 text-center text-sm font-semibold transition ${
                        role === 'CUSTOMER'
                            ? 'bg-surface text-ink-900 shadow-sm'
                            : 'text-ink-600 hover:text-ink-900'
                    }`}
                >
                    Stays Account (Guest)
                </button>
                <button
                    type="button"
                    onClick={() => setRole('HOTEL_STAFF')}
                    className={`flex-1 rounded-lg py-2.5 text-center text-sm font-semibold transition ${
                        role === 'HOTEL_STAFF'
                            ? 'bg-surface text-ink-900 shadow-sm'
                            : 'text-ink-600 hover:text-ink-900'
                    }`}
                >
                    Host Account (Admin)
                </button>
            </div>

            <form onSubmit={onSubmit} className="space-y-3.5">
                <input 
                    type="text" 
                    required 
                    placeholder="Full name" 
                    value={name} 
                    onChange={(e) => setName(e.target.value)} 
                    className="w-full rounded-xl border border-ink-300 px-3.5 py-2.5 text-ink-800 outline-none ring-brand-300 focus:ring-2"
                />
                
                <input 
                    type="email" 
                    required 
                    placeholder="Work or personal email" 
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)} 
                    className="w-full rounded-xl border border-ink-300 px-3.5 py-2.5 text-ink-800 outline-none ring-brand-300 focus:ring-2"
                />

                {role === 'HOTEL_STAFF' && (
                    <input 
                        type="text" 
                        required 
                        placeholder="Hotel or property name" 
                        value={organizationName} 
                        onChange={(e) => setOrganizationName(e.target.value)} 
                        className="w-full rounded-xl border border-ink-300 px-3.5 py-2.5 text-ink-800 outline-none ring-brand-300 focus:ring-2"
                    />
                )}

                <input 
                    type="password" 
                    minLength={8} 
                    required 
                    placeholder="Password (minimum 8 characters)" 
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)} 
                    className="w-full rounded-xl border border-ink-300 px-3.5 py-2.5 text-ink-800 outline-none ring-brand-300 focus:ring-2"
                />

                {error ? <p className="text-sm text-brand-700 font-medium">{error}</p> : null}

                <button 
                    disabled={isLoading} 
                    className="w-full rounded-xl bg-brand-500 px-4 py-2.5 font-semibold text-white hover:bg-brand-600 disabled:opacity-70 transition-colors"
                >
                    {isLoading ? "Creating your account..." : "Create account"}
                </button>
            </form>

            <button 
                type="button" 
                disabled={googleLoading} 
                className="mt-3.5 w-full rounded-xl border border-ink-300 px-4 py-2.5 font-semibold text-ink-700 hover:bg-ink-100 disabled:opacity-70 transition-colors" 
                onClick={async () => {
                    setGoogleLoading(true);
                    // Google Auth can be plugged here
                }}
            >
                {googleLoading ? "Redirecting..." : "Continue with Google"}
            </button>
        </div>
    );
}
