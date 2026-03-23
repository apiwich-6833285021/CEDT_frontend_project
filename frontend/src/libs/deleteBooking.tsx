export default async function deleteBooking(
  token: string,
  bookingId: string
): Promise<void> {
  const response = await fetch(
    `https://be-coop.vercel.app/api/v1/reservations/${bookingId}`,
    {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    }
  );
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || data.msg || 'Failed to delete booking');
  }
}