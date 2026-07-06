"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CalendarCheck2, AlertCircle, Sparkles } from 'lucide-react';
import apiClient from '@/lib/apiClient';

type ListingBookingSidebarProps = {
    listingId: string;
    pricePerNight: number;
    hostName: string;
    reservationCount: number;
    userActiveReservation?: {
        startDate: Date;
        endDate: Date;
    } | null;
    maxGuests: number;
    unavailableRanges: Array<{
        startDate: Date;
        endDate: Date;
    }>;
    isLoggedIn: boolean;
};

export default function ListingBookingSidebar({
    listingId,
    pricePerNight,
    hostName,
    reservationCount,
    userActiveReservation: initialReservation,
    maxGuests,
    unavailableRanges,
    isLoggedIn
}: ListingBookingSidebarProps) {
    const router = useRouter();
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [guestCount, setGuestCount] = useState(1);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [userActiveReservation, setUserActiveReservation] = useState(initialReservation);

    // Default min date for check-in is today
    const [minCheckInDate, setMinCheckInDate] = useState('');
    const [minCheckOutDate, setMinCheckOutDate] = useState('');

    useEffect(() => {
        const todayStr = new Date().toISOString().split('T')[0];
        setMinCheckInDate(todayStr);
    }, []);

    useEffect(() => {
        if (startDate) {
            const nextDay = new Date(startDate);
            nextDay.setDate(nextDay.getDate() + 1);
            setMinCheckOutDate(nextDay.toISOString().split('T')[0]);
            // If check-out is before new min check-out, reset check-out
            if (endDate && new Date(endDate) <= new Date(startDate)) {
                setEndDate('');
            }
        } else {
            setMinCheckOutDate('');
        }
    }, [startDate]);

    // Calculate nights
    let nights = 0;
    if (startDate && endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        const diffTime = end.getTime() - start.getTime();
        nights = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }

    const cleaningFee = 50;
    const serviceFee = 25;
    const basePrice = nights * pricePerNight;
    const totalPrice = basePrice > 0 ? basePrice + cleaningFee + serviceFee : 0;

    const handleReserve = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess(false);

        if (!isLoggedIn) {
            router.push('/login');
            return;
        }

        if (!startDate || !endDate) {
            setError('Please select check-in and check-out dates.');
            return;
        }

        const start = new Date(startDate);
        const end = new Date(endDate);

        if (start >= end) {
            setError('Check-out date must be after check-in date.');
            return;
        }

        // Validate date overlaps client-side
        const hasOverlap = unavailableRanges.some(range => {
            const bookedStart = new Date(range.startDate);
            const bookedEnd = new Date(range.endDate);
            return start < bookedEnd && end > bookedStart;
        });

        if (hasOverlap) {
            setError('The selected dates overlap with an existing reservation.');
            return;
        }

        setIsLoading(true);

        try {
            const response = await apiClient.post('/api/auth/bookings', {
                propertyId: listingId,
                startDate: start.toISOString(),
                endDate: end.toISOString(),
                totalPrice,
                guestCount
            });

            if (response.data.success) {
                setSuccess(true);
                setUserActiveReservation({
                    startDate: start,
                    endDate: end
                });
                // Redirect to bookings list after a short delay
                setTimeout(() => {
                    router.push('/bookings');
                    router.refresh();
                }, 2000);
            } else {
                setError(response.data.error || 'Failed to create booking.');
            }
        } catch (err: any) {
            setError(err.response?.data?.error || 'An error occurred during booking. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <section className="rounded-3xl border border-ink-200 bg-surface p-6 shadow-xl shadow-ink-900/5">
                <div className="flex items-baseline justify-between border-b border-ink-100 pb-4">
                    <p className="text-3xl font-bold text-ink-900">
                        ${pricePerNight}
                        <span className="ml-1 text-sm font-medium text-ink-500">/ night</span>
                    </p>

                    <p className="text-xs font-semibold text-brand-600 bg-brand-50 px-2.5 py-1 rounded-full">
                        {reservationCount > 0
                            ? `${reservationCount} reservation${reservationCount > 1 ? "s" : ""}`
                            : "New property"}
                    </p>
                </div>

                {userActiveReservation && (
                    <div className="mt-4 rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/50 to-emerald-100/30 p-4 shadow-sm">
                        <div className="flex items-start gap-3">
                            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white shadow-sm">
                                <CalendarCheck2 className="h-4 w-4" />
                            </span>
                            <div>
                                <p className="text-xs font-bold uppercase tracking-[0.12em] text-emerald-800">
                                    Your Reservation Active
                                </p>
                                <p className="mt-1 text-xs text-emerald-700">
                                    {new Date(userActiveReservation.startDate).toLocaleDateString()} -{" "}
                                    {new Date(userActiveReservation.endDate).toLocaleDateString()}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                <form onSubmit={handleReserve} className="mt-5 space-y-4">
                    <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase tracking-[0.08em] text-ink-500">Check-in</label>
                            <input
                                type="date"
                                min={minCheckInDate}
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="w-full rounded-xl border border-ink-200 px-3 py-2 text-sm text-ink-800 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                                required
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase tracking-[0.08em] text-ink-500">Check-out</label>
                            <input
                                type="date"
                                min={minCheckOutDate}
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="w-full rounded-xl border border-ink-200 px-3 py-2 text-sm text-ink-800 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                                required
                                disabled={!startDate}
                            />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-[0.08em] text-ink-500">Guests</label>
                        <select
                            value={guestCount}
                            onChange={(e) => setGuestCount(Number(e.target.value))}
                            className="w-full rounded-xl border border-ink-200 px-3 py-2.5 text-sm text-ink-800 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 bg-white"
                        >
                            {Array.from({ length: maxGuests }, (_, idx) => idx + 1).map((num) => (
                                <option key={num} value={num}>
                                    {num} guest{num > 1 ? 's' : ''}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Error & Success Messages */}
                    {error && (
                        <div className="flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-800">
                            <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
                            <span>{error}</span>
                        </div>
                    )}

                    {success && (
                        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-800 border border-emerald-100">
                            <Sparkles className="h-4 w-4 shrink-0 text-emerald-600 animate-pulse" />
                            <span>Booking confirmed! Redirecting to dashboard...</span>
                        </div>
                    )}

                    {/* Pricing breakdown */}
                    {nights > 0 && (
                        <div className="space-y-2.5 border-t border-ink-100 pt-4 text-sm text-ink-600">
                            <div className="flex justify-between">
                                <span className="underline">${pricePerNight} x {nights} night{nights > 1 ? 's' : ''}</span>
                                <span>${basePrice}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="underline">Cleaning fee</span>
                                <span>${cleaningFee}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="underline">StayScape service fee</span>
                                <span>${serviceFee}</span>
                            </div>
                            <div className="flex justify-between border-t border-ink-100 pt-3 text-base font-bold text-ink-950">
                                <span>Total before taxes</span>
                                <span>${totalPrice}</span>
                            </div>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={isLoading || success}
                        className="w-full rounded-xl bg-brand-500 px-4 py-3 font-semibold text-white transition hover:bg-brand-600 disabled:opacity-75 shadow-sm text-sm"
                    >
                        {!isLoggedIn 
                            ? 'Sign in to reserve' 
                            : isLoading 
                                ? 'Processing reservation...' 
                                : success 
                                    ? 'Booked!' 
                                    : 'Reserve stay'}
                    </button>
                </form>

                <p className="mt-4 text-center text-xs text-ink-400">Hosted by {hostName}</p>
            </section>

            {/* Mobile Booking Bar */}
            <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ink-200 bg-surface/95 px-4 py-3 shadow-[0_-8px_24px_-18px_rgba(15,23,42,0.35)] backdrop-blur md:px-6 lg:hidden">
                <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3">
                    <p className="text-sm text-ink-700">
                        <span className="text-base font-bold text-ink-900">${pricePerNight}</span>
                        <span className="ml-1">/ night</span>
                    </p>
                    <button
                        onClick={handleReserve}
                        className="inline-flex rounded-xl bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
                    >
                        {isLoggedIn ? "Book this stay" : "Sign in to book"}
                    </button>
                </div>
            </div>
        </aside>
    );
}
