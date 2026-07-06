'use client'

import { useState } from "react";
import { House, ShieldCheck, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import apiClient from "@/lib/apiClient";

export default function SetPasswordPage() {
    const params = useParams();
    const token = params.token as string;

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [isSuccess, setIsSuccess] = useState(false);

    async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");

        if (password.length < 8) {
            setError("Password must be at least 8 characters long.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setIsLoading(true);

        try {
            const response = await apiClient.post("/api/public/set-password", {
                token,
                password,
            });

            if (response.data.success) {
                const { newToken } = response.data.data;
                // Automatically log the user in using the returned access token
                document.cookie = `accessToken=${newToken}; path=/; max-age=${3600 * 24}; SameSite=Lax`;
                setIsSuccess(true);
                setTimeout(() => {
                    window.location.href = "/";
                }, 2000);
            } else {
                setError(response.data.error || "Failed to set new password.");
            }
        } catch (err: any) {
            setError(err.response?.data?.error || "Token has expired or is invalid.");
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <main className="mx-auto flex min-h-[88vh] max-w-5xl items-center px-4 md:px-8">
            <section className="grid w-full overflow-hidden rounded-3xl border border-ink-200 bg-surface shadow-sm md:grid-cols-2">
                {/* Left pane - Gradient and features */}
                <div className="bg-gradient-to-br from-brand-50 via-white to-brand-100 p-8 md:p-10">
                    <p className="text-xs font-semibold uppercase tracking-[0.16rem] text-brand-600">
                        Security
                    </p>
                    <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink-900">
                        Reset your account password
                    </h1>
                    <p className="mt-3 text-sm leading-relaxed text-ink-600">
                        Choose a strong password containing at least 8 characters. Make sure to use a mix of letters, numbers, and symbols to secure your account.
                    </p>
                    <div className="mt-8 space-y-3 text-sm text-ink-700">
                        <p className="flex items-center gap-2">
                            <ShieldCheck className="h-4 w-4 text-brand-500" />
                            Minimum 8 character requirement
                        </p>
                        <p className="flex items-center gap-2">
                            <CheckCircle2 className="h-4 w-4 text-brand-500" />
                            Automatic login on successful reset
                        </p>
                        <p className="flex items-center gap-2">
                            <House className="h-4 w-4 text-brand-500" />
                            Secure account credentials
                        </p>
                    </div>
                </div>

                {/* Right pane - Form or Success View */}
                <div className="p-8 md:p-10 flex flex-col justify-center">
                    {!isSuccess ? (
                        <>
                            <h2 className="text-2xl font-semibold text-ink-900">Set new password</h2>
                            <p className="mt-1 text-sm text-ink-600">Please enter and confirm your new password below.</p>

                            <form onSubmit={onSubmit} className="mt-5 space-y-4">
                                <div className="space-y-1">
                                    <input 
                                        type="password" 
                                        required 
                                        placeholder="New password" 
                                        value={password} 
                                        onChange={(event) => setPassword(event.target.value)} 
                                        className="w-full rounded-xl border border-ink-300 px-3.5 py-2.5 text-ink-800 outline-none ring-brand-300 focus:ring-2" 
                                    />
                                </div>

                                <div className="space-y-1">
                                    <input 
                                        type="password" 
                                        required 
                                        placeholder="Confirm new password" 
                                        value={confirmPassword} 
                                        onChange={(event) => setConfirmPassword(event.target.value)} 
                                        className="w-full rounded-xl border border-ink-300 px-3.5 py-2.5 text-ink-800 outline-none ring-brand-300 focus:ring-2" 
                                    />
                                </div>

                                {error ? <p className="text-sm text-brand-700 font-medium">{error}</p> : null}
                                
                                <button 
                                    disabled={isLoading} 
                                    className="w-full rounded-xl bg-brand-500 px-4 py-2.5 font-semibold text-white hover:bg-brand-600 disabled:opacity-70 transition-colors"
                                >
                                    {isLoading ? "Updating password..." : "Reset password"}
                                </button>
                            </form>
                        </>
                    ) : (
                        <div className="text-center py-6">
                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-50">
                                <CheckCircle2 className="h-6 w-6 text-brand-600" />
                            </div>
                            <h3 className="mt-4 text-lg font-semibold text-ink-900">Password updated!</h3>
                            <p className="mt-2 text-sm text-ink-600 max-w-sm mx-auto">
                                Your password has been successfully reset. You are now logged in and being redirected to the home page...
                            </p>
                        </div>
                    )}
                </div>
            </section>
        </main>
    );
}
