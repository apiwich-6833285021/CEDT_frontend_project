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

export default function AdminReservationList() {
  const router = useRouter();
  const { data: session } = useSession();
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const authToken = session?.user?.token;

  useEffect(() => {
    if (authToken) {
      fetchReservations();
    } else {
      setLoading(false);
    }
  }, [authToken]);

  const fetchReservations = async () => {
    if (!authToken) {
      console.error('No auth token available');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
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
      alert('Reservation deleted successfully');
    } catch (error) {
      console.error('Error deleting reservation:', error);
      alert('Failed to delete reservation');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleStatusChange = async (reservation: Reservation, newStatus: string) => {
    try {
      setEditingId(reservation._id);
      const response = await fetch(
        `https://be-coop.vercel.app/api/v1/reservations/${reservation._id}`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${authToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      if (!response.ok) {
        throw new Error('Failed to update reservation');
      }

      setReservations(
        reservations.map(r =>
          r._id === reservation._id ? { ...r, status: newStatus as any } : r
        )
      );
      alert('Reservation status updated successfully');
    } catch (error) {
      console.error('Error updating reservation:', error);
      alert('Failed to update reservation');
    } finally {
      setEditingId(null);
    }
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
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            <div>
              <p className="text-sm text-gray-500 font-semibold">Co-working Space</p>
              <p className="text-lg font-medium text-gray-800">{reservation.coop.name}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 font-semibold">Owner</p>
              <p className="text-lg font-medium text-gray-800">{reservation.user.name}</p>
              <p className="text-xs text-gray-600">{reservation.user.email}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 font-semibold">Date</p>
              <p className="text-lg font-medium text-gray-800">
                {new Date(reservation.date).toLocaleDateString()}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 font-semibold mb-1">Status</p>
              <select
                value={reservation.status}
                onChange={(e) => handleStatusChange(reservation, e.target.value)}
                disabled={editingId === reservation._id}
                className={`px-3 py-1.5 rounded-full text-sm font-semibold cursor-pointer border-0 outline-none shadow-sm disabled:opacity-50 appearance-none transition
                  ${reservation.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : ''}
                  ${reservation.status === 'checked_in' ? 'bg-green-100 text-green-800' : ''}
                  ${reservation.status === 'no_show' ? 'bg-red-100 text-red-800' : ''}
                `}
              >
                <option value="pending">Pending</option>
                <option value="checked_in">Checked In</option>
                <option value="no_show">No Show</option>
              </select>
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
            <button
              onClick={() => handleDeleteClick(reservation)}
              className="bg-red-500 hover:bg-red-600 text-white px-5 py-2 rounded-lg text-sm font-semibold transition"
            >
              Delete
            </button>
          </div>
        </div>
      ))}

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => !isDeleting && setDeleteDialogOpen(false)}>
        <DialogTitle>Confirm Deletion</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete this reservation from{' '}
            <strong>{selectedReservation?.user.name}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)} disabled={isDeleting}>
            Cancel
          </Button>
          <Button
            onClick={handleDeleteConfirm}
            color="error"
            variant="contained"
            disabled={isDeleting}
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
