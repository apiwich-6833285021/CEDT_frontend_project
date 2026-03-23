'use client';

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Select, MenuItem } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";
import { useAppDispatch, useAppSelector } from "@/redux/store";
import { addBooking } from "@/redux/features/bookSlice"; 
import { useSession } from "next-auth/react";
import getVenues from "@/libs/getVenues";

export default function EditBookingPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-slate-300 flex items-center justify-center">Loading...</div>}>
            <EditBookingForm />
        </Suspense>
    );
}

function EditBookingForm() {
    const dispatch = useAppDispatch();
    const router = useRouter();
    const searchParams = useSearchParams();
    const { data: session } = useSession();
    
    const bookingIndexStr = searchParams.get("id");
    const bookingIndex = bookingIndexStr !== null ? parseInt(bookingIndexStr, 10) : -1;

    const allBookings = useAppSelector((state) => state.bookSlice.bookItems);
    const [venues, setVenues] = useState<VenueItem[]>([]);

    const [nameLastname, setNameLastname] = useState("");
    const [contactNumber, setContactNumber] = useState("");
    const [venueId, setVenueId] = useState("");
    const [bookDate, setBookDate] = useState<Dayjs | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        // Load venues
        const loadVenues = async () => {
            try {
                const data = await getVenues();
                setVenues(data.data || []);
            } catch (error) {
                console.error('Failed to load venues:', error);
            }
        };
        loadVenues();
    }, []);

    useEffect(() => {
        if (bookingIndex >= 0 && bookingIndex < allBookings.length) {
            const existingBooking = allBookings[bookingIndex];
            
            setNameLastname(existingBooking.nameLastname);
            setContactNumber(existingBooking.tel);
            setVenueId(existingBooking.venue);
            setBookDate(dayjs(existingBooking.bookDate));
        } else if (bookingIndex < 0) {
            router.push("/mybooking");
        }
    }, [bookingIndex, allBookings, router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!nameLastname || !contactNumber || !venueId || !bookDate) {
            alert("Please fill in all fields.");
            return;
        }

        const today = dayjs().startOf('day');
        if (bookDate.startOf('day').isBefore(today)) {
            alert("Booking date cannot be in the past.");
            return;
        }

        try {
            setIsSubmitting(true);
            const selectedVenue = venues.find(v => v._id === venueId);
            const venueName = selectedVenue?.name || venueId;

            const updatedBooking: BookingItem = {
                nameLastname,
                tel: contactNumber,
                venue: venueName,
                bookDate: bookDate.format("YYYY-MM-DD"),
            };

            // Update booking in Redux
            dispatch(addBooking(updatedBooking));
            
            alert("Booking updated successfully!");
            router.push("/mybooking");
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Error updating booking');
            console.error('Error:', err);
        } finally {
            setIsSubmitting(false);
        }
    };

    const getVenueName = (id: string) => {
        const venue = venues.find(v => v._id === id);
        return venue?.name || id;
    };

    return (
        <div className="min-h-screen bg-slate-300 flex items-center justify-center p-5 pt-20">
            <div className="bg-white w-full max-w-md rounded-[3rem] p-10 shadow-lg">
                <h1 className="text-3xl font-bold text-center mb-8 text-black">Update Reservation</h1>

                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                    <input 
                        type="text" 
                        placeholder="Name-Lastname" 
                        required
                        value={nameLastname}
                        onChange={(e) => setNameLastname(e.target.value)}
                        className="w-full bg-[#dcdcdc] text-black px-6 py-3 rounded-full outline-none focus:ring-2 focus:ring-gray-400 placeholder-gray-500"
                    />

                    <input 
                        type="tel" 
                        placeholder="Contact-Number" 
                        required
                        value={contactNumber}
                        onChange={(e) => setContactNumber(e.target.value)}
                        className="w-full bg-[#dcdcdc] text-black px-6 py-3 rounded-full outline-none focus:ring-2 focus:ring-gray-400 placeholder-gray-500"
                    />

                    <div className="bg-[#f0f0f0] rounded-3xl p-6 mt-2 flex flex-col gap-5">
                        <div className="text-sm font-semibold text-gray-700">Select Date & Venue</div>
                        
                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                            <DatePicker 
                                value={bookDate}
                                onChange={(date) => setBookDate(date)}
                                className="bg-white rounded-lg w-full"
                                slotProps={{ textField: { size: 'small', fullWidth: true } }}
                                disablePast
                            />
                        </LocalizationProvider>

                        <Select 
                            displayEmpty
                            value={venueId}
                            onChange={(e) => setVenueId(e.target.value)}
                            className="bg-white rounded-lg h-10 w-full"
                        >
                            <MenuItem disabled value=""><em>Select Co-Working Space</em></MenuItem>
                            {venues.map((venue) => (
                                <MenuItem key={venue._id} value={venue._id}>
                                    {venue.name}
                                </MenuItem>
                            ))}
                        </Select>
                    </div>

                    <button 
                        type="submit"
                        disabled={isSubmitting}
                        className="mt-6 w-full bg-[#2a2a30] text-white font-semibold py-3 rounded-full hover:bg-black transition disabled:opacity-50"
                    >
                        {isSubmitting ? 'Updating...' : 'Update Reservation'}
                    </button>
                    
                    <button 
                        type="button"
                        onClick={() => router.push("/mybooking")}
                        disabled={isSubmitting}
                        className="w-full bg-gray-400 text-white font-semibold py-3 rounded-full hover:bg-gray-500 transition disabled:opacity-50"
                    >
                        Cancel
                    </button>
                </form>
            </div>
        </div>
    );
}