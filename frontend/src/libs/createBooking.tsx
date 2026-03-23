export default async function createBooking(
  token: string,
  venueId: string,
  date: string,
  startTime: string,
  endTime: string
): Promise<{ data: any }> {
  const response = await fetch(
    `https://be-coop.vercel.app/api/v1/coops/${venueId}/reservations`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ date, start_time: startTime, end_time: endTime }),
    }
  );
  
  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.message || data.msg || 'Booking failed');
  }
  
  return data;
}