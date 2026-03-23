'use client';

import React, { useState, useEffect } from "react";
import { DatePicker } from "@mui/x-date-pickers";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import getVenues from "@/libs/getVenues";
import createBooking from "@/libs/createBooking";

export default function Booking() {
    const router = useRouter();
    const { data: session, status } = useSession();
    const [venues, setVenues] = useState<VenueItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [userBookingCount, setUserBookingCount] = useState(0);
    
    const [venueId, setVenueId] = useState("");
    const [bookDate, setBookDate] = useState<Dayjs | null>(null);
    const [startTime, setStartTime] = useState("08"); // Default 8:00 AM
    const [endTime, setEndTime] = useState("09"); // Default 9:00 AM

    // Check auth and redirect if not logged in
    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
        }
    }, [status, router]);

    // Load venues and user's current bookings
    useEffect(() => {
        const load = async () => {
            try {
                setLoading(true);
                const venuesData = await getVenues();
                setVenues(venuesData.data || []);

                // Get user's current bookings to check 3-limit
                // Note: We request ?own=true to get only current user's reservations,
                // even if they're admin (admins should see only their own count on booking page)
                if (session?.user?.token) {
                    const response = await fetch(
                        'https://be-coop.vercel.app/api/v1/reservations?own=true',
                        {
                            method: 'GET',
                            headers: {
                                'Authorization': `Bearer ${session.user.token}`,
                                'Content-Type': 'application/json',
                            },
                        }
                    );
                    if (response.ok) {
                        const bookingsData = await response.json();
                        const pendingCount = (bookingsData.data || []).filter(
                            (b: any) => b.status === 'pending' || b.status === 'checked_in'
                        ).length;
                        setUserBookingCount(pendingCount);
                    }
                }
            } catch (error) {
                console.error('Failed to load data:', error);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [session?.user?.token]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!venueId || !bookDate || !startTime || !endTime) {
            alert("Please fill in all fields");
            return;
        }

        // Check 3-reservation limit (applies to all users including admins)
        if (userBookingCount >= 3) {
            alert("You can only have up to 3 active reservations. Please cancel one first.");
            return;
        }

        const today = dayjs().startOf('day');
        if (bookDate.startOf('day').isBefore(today)) {
            alert("Booking date must be today or later.");
            return;
        }

        // Validate times
        const startHour = parseInt(startTime);
        const endHour = parseInt(endTime);
        if (endHour <= startHour) {
            alert("End time must be after start time.");
            return;
        }

        try {
            setIsSubmitting(true);

            // Create datetime for date + time
            const dateTimeStart = bookDate.clone().hour(startHour).minute(0);
            const dateTimeEnd = bookDate.clone().hour(endHour).minute(0);

            await createBooking(
                session?.user?.token || '',
                venueId,
                bookDate.format('YYYY-MM-DD'),
                dateTimeStart.toISOString(),
                dateTimeEnd.toISOString()
            );

            alert("Booking created successfully!");
            router.push("/mybooking");
        } catch (error) {
            console.error('Booking error:', error);
            const errorMsg = error instanceof Error ? error.message : 'Failed to create booking';
            alert(errorMsg);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (status === 'loading' || loading) {
        return (
            <div className="min-h-screen bg-slate-300 flex items-center justify-center">
                <div className="text-gray-700 font-semibold">Loading...</div>
            </div>
        );
    }

    if (status === 'unauthenticated') {
        return null;
    }

    return (
        <div className="min-h-screen bg-slate-300 flex items-center justify-center p-5 pt-20">
            <div className="bg-white w-full max-w-md rounded-[3rem] p-10 shadow-lg">
                <h1 className="text-3xl font-bold text-center mb-2 text-black">
                    Co-working Space Reservation
                </h1>
                <p className="text-center text-sm text-gray-500 mb-8">
                    Active reservations: {`${userBookingCount}/3`}
                </p>

                {userBookingCount >= 3 && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-6">
                        You have reached the maximum of 3 active reservations.
                    </div>
                )}

                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Select Co-Working Space
                        </label>
                        <select
                            value={venueId}
                            onChange={(e) => setVenueId(e.target.value)}
                            disabled={loading}
                            className="w-full bg-white text-gray-700 px-4 py-3 rounded-xl border border-gray-200 shadow-sm outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition appearance-none cursor-pointer"
                        >
                            <option value="">
                                {loading ? 'Loading...' : 'Select a venue'}
                            </option>
                            {venues.map((venue) => (
                                <option key={venue._id} value={venue._id}>
                                    {venue.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="bg-[#f0f0f0] rounded-3xl p-6 flex flex-col gap-4">
                        <div className="text-sm font-semibold text-gray-700">Select Date & Time</div>

                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 mb-2">
                                    Date
                                </label>
                                <DatePicker
                                    value={bookDate}
                                    onChange={(date) => setBookDate(date)}
                                    disablePast
                                    slotProps={{
                                        textField: { size: 'small', fullWidth: true }
                                    }}
                                />
                            </div>
                        </LocalizationProvider>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 mb-2">
                                    Start Time
                                </label>
                                <select
                                    value={startTime}
                                    onChange={(e) => setStartTime(e.target.value)}
                                    className="w-full bg-white text-gray-700 px-3 py-2.5 rounded-xl border border-gray-200 shadow-sm outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition appearance-none cursor-pointer"
                                >
                                    {Array.from({ length: 24 }, (_, i) => {
                                        const hour = String(i).padStart(2, '0');
                                        return (
                                            <option key={hour} value={hour}>
                                                {hour}:00
                                            </option>
                                        );
                                    })}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-600 mb-2">
                                    End Time
                                </label>
                                <select
                                    value={endTime}
                                    onChange={(e) => setEndTime(e.target.value)}
                                    className="w-full bg-white text-gray-700 px-3 py-2.5 rounded-xl border border-gray-200 shadow-sm outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition appearance-none cursor-pointer"
                                >
                                    {Array.from({ length: 24 }, (_, i) => {
                                        const hour = String(i).padStart(2, '0');
                                        return (
                                            <option key={hour} value={hour}>
                                                {hour}:00
                                            </option>
                                        );
                                    })}
                                </select>
                            </div>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isSubmitting || (session?.user?.role !== 'admin' && userBookingCount >= 3)}
                        className="mt-6 w-full bg-[#2a2a30] text-white font-semibold py-3 rounded-full hover:bg-black transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? 'Creating...' : 'Submit'}
                    </button>
                </form>
            </div>
        </div>
    );
}