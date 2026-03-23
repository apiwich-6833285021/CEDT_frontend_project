import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/authOptions';
import { redirect } from 'next/navigation';
import ReservationList from '@/components/ReservationList';

export default async function MyBooking() {
    const session = await getServerSession(authOptions);

    if (!session) {
        redirect('/login');
    }

    const isAdmin = session.user?.role === 'admin';

    return (
        <div className="min-h-screen bg-slate-300 flex items-start justify-center p-5 pt-20 pb-10">          
            <div className="w-full max-w-2xl p-10 min-h-[400px]">
                <h1 className="text-3xl font-bold text-center mb-8 text-black">
                    {isAdmin ? 'All Venue Reservations' : 'My Venue Reservations'}
                </h1>
                <ReservationList token={session.user.token} />
            </div>
        </div>
    );
}