export default async function getBookings(token: string): Promise<BookingItem> {
  const response = await fetch(
    `https://be-coop.vercel.app/api/v1/reservations`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    }
  );
  if (!response.ok) throw new Error('Failed to fetch reservations');
  return response.json();
}