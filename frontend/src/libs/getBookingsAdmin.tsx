export default async function getBookingsAdmin(token: string) {
  const response = await fetch(
    `https://be-coop.vercel.app/api/v1/reservations?all=true`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    }
  );
  if (!response.ok) throw new Error('Failed to fetch all reservations');
  return response.json();
}
