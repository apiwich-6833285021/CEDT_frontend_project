'use client';

import React, { useState } from "react";
import { TextField, Select, MenuItem, Button } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";
import { useAppDispatch } from "@/redux/store";
import { addBooking } from "@/redux/features/bookSlice";

export default function Booking() {
    const dispatch = useAppDispatch();
    const [nameLastname, setNameLastname] = useState("");
    const [contactNumber, setContactNumber] = useState("");
    const [venue, setVenue] = useState("");
    const [bookDate, setBookDate] = useState<Dayjs | null>(null);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!nameLastname || !contactNumber || !venue || !bookDate) {
            alert("Please fill in all fields");
            return;
        }

        const today = dayjs().startOf('day');
        if (bookDate.startOf('day').isBefore(today)) {
            alert("Booking date must be today or later. Past dates are not allowed.");
            return;
        }
        
        const bookingItem: BookingItem = {
            nameLastname,
            tel: contactNumber,
            venue,
            bookDate: bookDate.format("YYYY-MM-DD"),
        };

        dispatch(addBooking(bookingItem));
        
        // Reset form
        setNameLastname("");
        setContactNumber("");
        setVenue("");
        setBookDate(null);
        
        alert("Booking saved successfully!");
    };

 return (
        <div className="min-h-screen bg-slate-300 flex items-center justify-center p-5 pt-20">
            
            <div className="bg-white w-full max-w-md rounded-[3rem] p-10 shadow-lg">
                
                <h1 className="text-3xl font-bold text-center mb-8 text-black">Co-working Space Reservation</h1>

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
                            />
                        </LocalizationProvider>

                        <Select 
                            displayEmpty
                            value={venue}
                            onChange={(e) => setVenue(e.target.value)}
                            className="bg-white rounded-lg h-10"
                        >
                            <MenuItem disabled value=""><em>Select Co-Working Space</em></MenuItem>
                            <MenuItem value="samyan">Co-cp Samyan</MenuItem>
                            <MenuItem value="greatroom">The Great Room</MenuItem>
                            <MenuItem value="glowfish">Glowfish Sathorn</MenuItem>
                        </Select>
                    </div>

                    <button 
                        type="submit"
                        className="mt-6 w-full bg-[#2a2a30] text-white font-semibold py-3 rounded-full hover:bg-black transition"
                    >
                        Book your Co-op
                    </button>

                </form>
            </div>
        </div>
    );
}