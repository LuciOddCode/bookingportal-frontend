'use client'

import { useState } from "react";
import { House, ShieldCheck, Mail } from "lucide-react";
import Link from "next/link";
import apiClient from "@/lib/apiClient";

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [isSuccess, setIsSuccess] = useState(false);

    async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");
        setIsLoading(true);

        try {
            const response = await apiClient.post("/api/public/forgot-password", {
                email,
            });

            if (response.data.success) {
                setIsSuccess(true);
            } else {
                setError(response.data.error || "Failed to send reset link.");
            }
        } catch (err: any) {
            setError(err.response?.data?.error || "User does not exist or server error occurred.");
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
                        Forgot your password?
                    </h1>
                    <p className="mt-3 text-sm leading-relaxed text-ink-600">
                        Don't worry, it happens. Enter the email address associated with your account, and we'll send you a link to reset your password.
                    </p>
                    <div className="mt-8 space-y-3 text-sm text-ink-700">
                        <p className="flex items-center gap-2">
                            <ShieldCheck className="h-4 w-4 text-brand-500" />
                            Secure password recovery process
                        </p>
                        <p className="flex items-center gap-2">
                            <Mail className="h-4 w-4 text-brand-500" />
                            Instant reset link sent to your inbox
                        </p>
                        <p className="flex items-center gap-2">
                            <House className="h-4 w-4 text-brand-500" />
                            Return safely to your travel management
                        </p>
                    </div>
                </div>

                {/* Right pane - Form or Success View */}
                <div className="p-8 md:p-10 flex flex-col justify-center">
                    {!isSuccess ? (
                        <>
                            <h2 className="text-2xl font-semibold text-ink-900">Reset password</h2>
                            <p className="mt-1 text-sm text-ink-600">Enter your email to request a reset link.</p>

                            <form onSubmit={onSubmit} className="mt-5 space-y-4">
                                <input 
                                    type="email" 
                                    required 
                                    placeholder="Enter your email address" 
                                    value={email} 
                                    onChange={(event) => setEmail(event.target.value)} 
                                    className="w-full rounded-xl border border-ink-300 px-3.5 py-2.5 text-ink-800 outline-none ring-brand-300 focus:ring-2" 
                                />

                                {error ? <p className="text-sm text-brand-700 font-medium">{error}</p> : null}
                                
                                <button 
                                    disabled={isLoading} 
                                    className="w-full rounded-xl bg-brand-500 px-4 py-2.5 font-semibold text-white hover:bg-brand-600 disabled:opacity-70 transition-colors"
                                >
                                    {isLoading ? "Sending link..." : "Send reset link"}
                                </button>
                            </form>

                            <p className="mt-5 text-sm text-ink-600">
                                Remembered it?{" "}
                                <Link href="/login" className="font-semibold text-brand-600 hover:text-brand-700">
                                    Sign in
                                </Link>
                            </p>
                        </>
                    ) : (
                        <div className="text-center py-6">
                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-50">
                                <Mail className="h-6 w-6 text-brand-600" />
                            </div>
                            <h3 className="mt-4 text-lg font-semibold text-ink-900">Check your email</h3>
                            <p className="mt-2 text-sm text-ink-600 max-w-sm mx-auto">
                                We've sent a password reset link to <strong className="text-ink-800">{email}</strong>. Please check your inbox and click the link to reset your password.
                            </p>
                            <div className="mt-6 flex flex-col gap-2">
                                <Link 
                                    href="/login" 
                                    className="rounded-xl bg-brand-500 px-4 py-2.5 font-semibold text-white hover:bg-brand-600 transition-colors text-sm"
                                >
                                    Return to Sign In
                                </Link>
                                <button 
                                    type="button"
                                    onClick={() => setIsSuccess(false)}
                                    className="text-xs font-semibold text-ink-500 hover:text-ink-700 mt-2"
                                >
                                    Try a different email address
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </section>
        </main>
    );
}
