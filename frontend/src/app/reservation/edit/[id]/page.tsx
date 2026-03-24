'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { DatePicker } from '@mui/x-date-pickers';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { Dayjs } from 'dayjs';
import { CircularProgress, Box } from '@mui/material';

interface Reservation {
  _id: string;
  user: { _id: string; name: string; email: string };
  coop: { _id: string; name: string };
  date: string;
  start_time: string;
  end_time: string;
  status: 'pending' | 'checked_in' | 'no_show';
}

export default function EditReservationPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session, status } = useSession();
  const reservationId = params.id as string;

  const [reservation, setReservation] = useState<Reservation | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [bookDate, setBookDate] = useState<Dayjs | null>(null);
  const [startTime, setStartTime] = useState('08');
  const [endTime, setEndTime] = useState('09');

  // Check auth and fetch reservation
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
      return;
    }

    if (status === 'authenticated' && session?.user?.token) {
      fetchReservation();
    }
  }, [status, session, reservationId]);

  const fetchReservation = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `https://be-coop.vercel.app/api/v1/reservations/${reservationId}`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${session?.user?.token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch reservation');
      }

      const data = await response.json();
      const res = data.data;

      console.log('Reservation data:', res);

      // Just load the reservation - authorization will be checked on the PUT request
      setReservation(res);
      
      if (res.date) {
        setBookDate(dayjs(res.date));
      }
      
      if (res.start_time) {
        try {
          const startHour = new Date(res.start_time).getHours().toString().padStart(2, '0');
          setStartTime(startHour);
        } catch (e) {
          console.error('Error parsing start_time:', e);
        }
      }
      
      if (res.end_time) {
        try {
          const endHour = new Date(res.end_time).getHours().toString().padStart(2, '0');
          setEndTime(endHour);
        } catch (e) {
          console.error('Error parsing end_time:', e);
        }
      }
    } catch (error) {
      console.error('Error fetching reservation:', error);
      alert('Failed to load reservation');
      router.push('/mybooking');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!bookDate || !startTime || !endTime) {
      alert('Please fill in all fields');
      return;
    }

    const today = dayjs().startOf('day');
    if (bookDate.startOf('day').isBefore(today)) {
      alert('Booking date must be today or later.');
      return;
    }

    const startHour = parseInt(startTime);
    const endHour = parseInt(endTime);
    if (endHour <= startHour) {
      alert('End time must be after start time.');
      return;
    }

    try {
      setIsSubmitting(true);

      const dateTimeStart = bookDate
        .clone()
        .hour(startHour)
        .minute(0);
      const dateTimeEnd = bookDate
        .clone()
        .hour(endHour)
        .minute(0);

      const response = await fetch(
        `https://be-coop.vercel.app/api/v1/reservations/${reservationId}`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${session?.user?.token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            date: bookDate.format('YYYY-MM-DD'),
            start_time: dateTimeStart.toISOString(),
            end_time: dateTimeEnd.toISOString(),
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update reservation');
      }

      alert('Reservation updated successfully!');
      router.push('/mybooking');
    } catch (error) {
      console.error('Error updating reservation:', error);
      const errorMsg = error instanceof Error ? error.message : 'Failed to update reservation';
      alert(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (status === 'loading' || loading) {
    return (
      <Box className="min-h-screen bg-slate-300 flex items-center justify-center">
        <CircularProgress />
      </Box>
    );
  }

  if (!reservation) {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-300 flex items-center justify-center p-5 pt-20">
      <div className="bg-white w-full max-w-md rounded-[3rem] p-10 shadow-lg">
        <h1 className="text-3xl font-bold text-center mb-2 text-black">
          Edit Reservation
        </h1>
        <p className="text-center text-sm text-gray-500 mb-8">
          {reservation.coop.name}
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="bg-[#f0f0f0] rounded-3xl p-6 flex flex-col gap-4">
            <div className="text-sm font-semibold text-gray-700">Update Date & Time</div>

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
                    textField: { size: 'small', fullWidth: true },
                  }}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-2 mt-3">
                  Start Time
                </label>
                <select
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {Array.from({ length: 24 }, (_, i) => {
                    const hour = i.toString().padStart(2, '0');
                    return (
                      <option key={hour} value={hour}>
                        {hour}:00
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-2 mt-3">
                  End Time
                </label>
                <select
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {Array.from({ length: 24 }, (_, i) => {
                    const hour = i.toString().padStart(2, '0');
                    return (
                      <option key={hour} value={hour}>
                        {hour}:00
                      </option>
                    );
                  })}
                </select>
              </div>
            </LocalizationProvider>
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
            onClick={() => router.push('/mybooking')}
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
