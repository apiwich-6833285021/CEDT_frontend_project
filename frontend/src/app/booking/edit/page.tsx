'use client';

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Select, MenuItem } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";
import { useAppDispatch, useAppSelector } from "@/redux/store";
import  updateBooking  from "@/redux/features/bookSlice"; 
import { useSession } from "next-auth/react";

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

    const [nameLastname, setNameLastname] = useState("");
    const [contactNumber, setContactNumber] = useState("");
    const [venue, setVenue] = useState("");
    const [bookDate, setBookDate] = useState<Dayjs | null>(null);

    useEffect(() => {
        if (bookingIndex >= 0 && bookingIndex < allBookings.length) {
            const existingBooking = allBookings[bookingIndex];
            
            // เช็คสิทธิ์: ถ้าไม่ใช่เจ้าของ และ ไม่ใช่ Admin ให้เด้งกลับ
            if (session?.user?.role !== "admin" && existingBooking.userEmail !== session?.user?.email) {
                alert("You do not have permission to edit this booking.");
                router.push("/mybooking");
                return;
            }

            setNameLastname(existingBooking.nameLastname);
            setContactNumber(existingBooking.tel);
            setVenue(existingBooking.venue);
            setBookDate(dayjs(existingBooking.bookDate));
        } else {
            // ถ้าหาไม่เจอ ให้กลับหน้า mybooking
            router.push("/mybooking");
        }
    }, [bookingIndex, allBookings, session, router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!nameLastname || !contactNumber || !venue || !bookDate) {
            alert("Please fill in all fields.");
            return;
        }

        const today = dayjs().startOf('day');
        if (bookDate.startOf('day').isBefore(today)) {
            alert("Booking date cannot be in the past.");
            return;
        }

        try {
            const existingBooking = allBookings[bookingIndex];
            const backendUrl = 'https://a08-venue-explorer-backend.vercel.app/api/v1';
            
            const response = await fetch(
                `${backendUrl}/coop/${existingBooking.coopId}/reservations/${existingBooking._id}`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        nameLastname,
                        contactNumber,
                        venue,
                        date: bookDate.format("YYYY-MM-DD"),
                    }),
                }
            );

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to update reservation');
            }

            alert("Booking updated successfully!");
            router.push("/mybooking");
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Error updating booking');
            console.error('Error:', err);
        }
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
                                className="bg-white rounded-lg"
                                slotProps={{ textField: { size: 'small' } }}
                                disablePast
                            />
                        </LocalizationProvider>

                        <Select 
                            displayEmpty
                            value={venue}
                            onChange={(e) => setVenue(e.target.value)}
                            className="bg-white rounded-lg h-10"
                        >
                            <MenuItem disabled value=""><em>Select a Venue</em></MenuItem>
                            <MenuItem value="samyan">Co-cp Samyan</MenuItem>
                            <MenuItem value="greatroom">The Great Room</MenuItem>
                            <MenuItem value="glowfish">Glowfish Sathorn</MenuItem>
                        </Select>
                    </div>
                    <button 
                        type="submit"
                        className="mt-6 w-full bg-blue-500 text-white font-semibold py-3 rounded-full hover:bg-blue-600 transition"
                    >
                        Save Changes
                    </button>
                </form>
            </div>
        </div>
    );
}