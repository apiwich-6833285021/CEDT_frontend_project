'use client';

import React from 'react';
import { useAppSelector, useAppDispatch } from '@/redux/store';
import { removeBooking } from '@/redux/features/bookSlice';
import { Button, Card, CardContent, CardActions, Typography, Box } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { useRouter } from 'next/navigation';

export default function BookingList() {
    const dispatch = useAppDispatch();
    const router = useRouter(); //
    const bookItems = useAppSelector((state) => state.bookSlice.bookItems);

    const handleRemoveBooking = (booking: BookingItem) => {
        dispatch(removeBooking(booking));
    };

    if (bookItems.length === 0) {
        return (
            <Box className="w-full flex flex-col items-center justify-center py-10">
                <Typography variant="h6" className="text-gray-500">
                    No Venue Booking
                </Typography>
            </Box>
        );
    }

    return (
        <div className="w-full space-y-6">
            {bookItems.map((booking: any, index: number) => (
                <div key={index} className="bg-white rounded-3xl p-6 shadow-md border border-gray-100 relative">
                    
                    <div className="space-y-4">
                        <div>
                            <p className="text-lg font-bold text-gray-800">
                                Name: <span className="font-normal text-gray-600">{booking.nameLastname}</span>
                            </p>
                            <p className="text-lg font-bold text-gray-800">
                                Contact Number: <span className="font-normal text-gray-600">{booking.tel}</span>
                            </p>
                        </div>

                        <div className="bg-[#f0f0f0] rounded-2xl p-4 mt-4">
                            <p className="font-bold text-gray-800">
                                Venue: <span className="font-normal text-gray-600">{booking.venue}</span>
                            </p>
                            <p className="font-bold text-gray-800 mt-1">
                                Booking Date: <span className="font-normal text-gray-600">{booking.bookDate}</span>
                            </p>
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <button
                            onClick={() => router.push(`/booking/edit?id=${index}`)}
                            className="bg-blue-500 hover:bg-blue-600 text-white px-5 py-2 rounded-full text-sm font-semibold transition"
                        >
                            Edit Booking
                        </button>
                        
                        <button
                            onClick={() => handleRemoveBooking(booking)}
                            className="bg-red-500 hover:bg-red-600 text-white px-5 py-2 rounded-full text-sm font-semibold transition"
                        >
                            Cancel Booking
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
}