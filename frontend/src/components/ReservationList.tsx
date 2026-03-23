'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Box, Typography, CircularProgress } from '@mui/material';

interface Reservation {
  _id: string;
  user: { _id: string; name: string; email: string };
  coop: { _id: string; name: string };
  date: string;
  start_time: string;
  end_time: string;
  status: 'pending' | 'checked_in' | 'no_show';
  createdAt: string;
}

export default function ReservationList({ token }: { token?: string }) {
  const router = useRouter();
  const { data: session } = useSession();
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Use token from prop first, then fall back to session
  const authToken = token || session?.user?.token;

  useEffect(() => {
    if (authToken) {
      fetchReservations();
    } else {
      setLoading(false);
    }
  }, [authToken, session?.user?.role]);

  const fetchReservations = async () => {
    if (!authToken) {
      console.error('No auth token available');
      setLoading(false);
      return;
    }
    
    try {
      setLoading(true);
      // Backend automatically:
      // - Filters to current user's reservations if they're NOT admin
      // - Returns all reservations if they ARE admin
      // So we just use the base URL for both cases
      const response = await fetch('https://be-coop.vercel.app/api/v1/reservations', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Error response:', errorData);
        throw new Error(errorData.message || 'Failed to fetch reservations');
      }

      const data = await response.json();
      setReservations(data.data || []);
    } catch (error) {
      console.error('Error fetching reservations:', error);
      setReservations([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (reservation: Reservation) => {
    setSelectedReservation(reservation);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedReservation) return;

    try {
      setIsDeleting(true);
      const response = await fetch(
        `https://be-coop.vercel.app/api/v1/reservations/${selectedReservation._id}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${authToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to delete reservation');
      }

      setReservations(reservations.filter(r => r._id !== selectedReservation._id));
      setDeleteDialogOpen(false);
      setSelectedReservation(null);
      alert('Reservation cancelled successfully');
    } catch (error) {
      console.error('Error deleting reservation:', error);
      alert('Failed to cancel reservation');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleEditClick = (reservation: Reservation) => {
    router.push(`/reservation/edit/${reservation._id}`);
  };

  if (loading) {
    return (
      <Box className="w-full flex flex-col items-center justify-center py-10">
        <CircularProgress />
      </Box>
    );
  }

  if (!authToken) {
    return (
      <Box className="w-full flex flex-col items-center justify-center py-10">
        <Typography variant="h6" className="text-red-500">
          Not authenticated. Please log in again.
        </Typography>
        <button
          onClick={() => router.push('/login')}
          className="mt-4 px-6 py-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition"
        >
          Go to Login
        </button>
      </Box>
    );
  }

  if (reservations.length === 0) {
    return (
      <Box className="w-full flex flex-col items-center justify-center py-10">
        <Typography variant="h6" className="text-gray-500">
          No Reservations Found
        </Typography>
        <button
          onClick={() => router.push('/booking')}
          className="mt-4 px-6 py-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition"
        >
          Make a Reservation
        </button>
      </Box>
    );
  }

  return (
    <div className="w-full space-y-6">
      {reservations.map((reservation) => (
        <div
          key={reservation._id}
          className="bg-white rounded-3xl p-6 shadow-md border border-gray-100"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <p className="text-sm text-gray-500 font-semibold">Co-working Space</p>
              <p className="text-lg font-medium text-gray-800">{reservation.coop.name}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 font-semibold">Date</p>
              <p className="text-lg font-medium text-gray-800">
                {new Date(reservation.date).toLocaleDateString()}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 font-semibold">Owner</p>
              <p className="text-lg font-medium text-gray-800">{reservation.user.name}</p>
              <p className="text-xs text-gray-600">{reservation.user.email}</p>
            </div>
          </div>

          <div className="bg-[#f0f0f0] rounded-2xl p-4 mb-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500 font-semibold">Start Time</p>
                <p className="text-gray-800">
                  {new Date(reservation.start_time).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
              <div>
                <p className="text-gray-500 font-semibold">End Time</p>
                <p className="text-gray-800">
                  {new Date(reservation.end_time).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            </div>
          </div>

          <div className="flex gap-3 justify-end">
            {(reservation.status === 'pending') && (
              <button
                onClick={() => handleEditClick(reservation)}
                className="bg-blue-500 hover:bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-semibold transition"
              >
                Edit
              </button>
            )}
            <button
              onClick={() => handleDeleteClick(reservation)}
              className="bg-red-500 hover:bg-red-600 text-white px-5 py-2 rounded-lg text-sm font-semibold transition"
            >
              Cancel
            </button>
          </div>
        </div>
      ))}

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => !isDeleting && setDeleteDialogOpen(false)}>
        <DialogTitle>Cancel Reservation?</DialogTitle>
        <DialogContent>
          <p>
            Are you sure you want to cancel your reservation at{' '}
            <strong>{selectedReservation?.coop.name}</strong> on{' '}
            <strong>
              {selectedReservation && new Date(selectedReservation.date).toLocaleDateString()}
            </strong>
            ?
          </p>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setDeleteDialogOpen(false)}
            color="primary"
            disabled={isDeleting}
          >
            Keep Reservation
          </Button>
          <Button
            onClick={handleDeleteConfirm}
            color="error"
            variant="contained"
            disabled={isDeleting}
          >
            {isDeleting ? 'Cancelling...' : 'Cancel Reservation'}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
