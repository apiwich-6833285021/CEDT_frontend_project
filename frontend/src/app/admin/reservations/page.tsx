'use client';

import React, { useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { CircularProgress, Box } from '@mui/material';
import AdminReservationList from '@/components/AdminReservationList';

export default function AdminReservationsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // Check if user is admin
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
      return;
    }
    if (status === 'authenticated' && session?.user?.role !== 'admin') {
      router.push('/');
      return;
    }
  }, [status, session, router]);

  if (status === 'loading') {
    return (
      <Box className="min-h-screen bg-slate-300 flex items-center justify-center">
        <CircularProgress />
      </Box>
    );
  }

  if (status === 'unauthenticated' || session?.user?.role !== 'admin') {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-300 flex items-start justify-center p-5 pt-20 pb-10">
      <div className="w-full max-w-6xl p-10 min-h-[400px]">
        <h1 className="text-3xl font-bold text-center mb-8 text-black">Manage Reservations</h1>
        <AdminReservationList />
      </div>
    </div>
  );
}
