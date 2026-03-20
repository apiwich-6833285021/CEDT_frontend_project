import React from 'react';
import BookingList from '@/components/BookingList'; // ตรวจสอบ path ให้ตรงกับโปรเจกต์คุณด้วยนะครับ

export default function MyBooking() {
    return (
        <div className="min-h-screen bg-slate-300 flex items-start justify-center p-5 pt-20 pb-10">          
            <div className="w-full max-w-2xl p-10 min-h-[400px]">
                <h1 className="text-3xl font-bold text-center mb-8 text-black">My Venue Bookings</h1>
                <BookingList />
            </div>
        </div>
    );
}