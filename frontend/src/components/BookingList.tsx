'use client';

import React, { useState } from 'react';
import { useAppSelector, useAppDispatch } from '@/redux/store';
import { removeBooking } from '@/redux/features/bookSlice';
import { Button, Card, CardContent, CardActions, Typography, Box, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';

export default function BookingList() {
    const dispatch = useAppDispatch();
    const router = useRouter();
    const { data: session } = useSession();
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedBooking, setSelectedBooking] = useState<BookingItem | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    
    const bookItems = useAppSelector((state) => state.bookSlice.bookItems);

    const handleDeleteClick = (booking: BookingItem) => {
        setSelectedBooking(booking);
        setDeleteDialogOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (!selectedBooking) return;

        try {
            setIsDeleting(true);
            
            // If it has an ID, it's from the backend
            if (selectedBooking._id) {
                const response = await fetch(
                    `https://be-coop.vercel.app/api/v1/reservations/${selectedBooking._id}`,
                    {
                        method: 'DELETE',
                        headers: {
                            'Authorization': `Bearer ${session?.user?.token}`,
                            'Content-Type': 'application/json',
                        },
                    }
                );

                if (!response.ok) {
                    throw new Error('Failed to delete reservation');
                }
            }

            // Remove from local state
            dispatch(removeBooking(selectedBooking));
            setDeleteDialogOpen(false);
            setSelectedBooking(null);
            alert('Booking cancelled successfully');
        } catch (error) {
            console.error('Error deleting booking:', error);
            alert('Failed to cancel booking');
        } finally {
            setIsDeleting(false);
        }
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
                            onClick={() => handleDeleteClick(booking)}
                            className="bg-red-500 hover:bg-red-600 text-white px-5 py-2 rounded-full text-sm font-semibold transition"
                        >
                            Cancel Booking
                        </button>
                    </div>
                </div>
            ))}

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteDialogOpen} onClose={() => !isDeleting && setDeleteDialogOpen(false)}>
                <DialogTitle>Cancel Booking?</DialogTitle>
                <DialogContent>
                    <p>
                        Are you sure you want to cancel your booking at{' '}
                        <strong>{selectedBooking?.venue}</strong> on{' '}
                        <strong>{selectedBooking?.bookDate}</strong>?
                    </p>
                </DialogContent>
                <DialogActions>
                    <Button 
                        onClick={() => setDeleteDialogOpen(false)} 
                        color="primary"
                        disabled={isDeleting}
                    >
                        Keep Booking
                    </Button>
                    <Button 
                        onClick={handleDeleteConfirm} 
                        color="error" 
                        variant="contained"
                        disabled={isDeleting}
                    >
                        {isDeleting ? 'Cancelling...' : 'Cancel Booking'}
                    </Button>
                </DialogActions>
            </Dialog>
        </div>
    );
}