export default async function updateBooking(
  token: string,
  bookingId: string,
  bookingDate: string
): Promise<void> {
  const response = await fetch(
    `https://be-coop.vercel.app/api/v1/coops/bookings/${bookingId}`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ bookingDate }),
    }
  );
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || data.msg || 'Failed to update booking');
  }
}