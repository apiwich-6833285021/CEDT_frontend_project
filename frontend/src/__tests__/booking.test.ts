import getBookings from '@/libs/getBookings';
import updateBooking from '@/libs/updateBooking';
import deleteBooking from '@/libs/deleteBooking';
import getBookingsAdmin from '@/libs/getBookingsAdmin';

const TOKEN = 'user-token';
const ADMIN_TOKEN = 'admin-token';
const BOOKING_ID = 'booking-123';

// ─────────────────────────────────────────────────────────────
// User View Own Booking
// ─────────────────────────────────────────────────────────────
describe('User View Own Booking', () => {
  beforeEach(() => jest.resetAllMocks());

  it('should fetch user own reservations', async () => {
    const mockData = {
      success: true,
      data: [
        { _id: BOOKING_ID, coopSpace: 'v1', date: '2026-04-01', status: 'pending' },
      ],
    };

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => mockData,
    } as Response);

    const result = await getBookings(TOKEN);
    expect(result.data).toHaveLength(1);
    expect(result.data[0]._id).toBe(BOOKING_ID);
  });

  it('should send Authorization header', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: [] }),
    } as Response);

    await getBookings(TOKEN);
    expect(fetch).toHaveBeenCalledWith(
      'https://be-coop.vercel.app/api/v1/reservations',
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: `Bearer ${TOKEN}` }),
      })
    );
  });

  it('should throw error on unauthorized', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      json: async () => ({}),
    } as Response);

    await expect(getBookings('')).rejects.toThrow('Failed to fetch reservations');
  });
});

// ─────────────────────────────────────────────────────────────
// User Edit Own Booking
// ─────────────────────────────────────────────────────────────
describe('User Edit Own Booking', () => {
  beforeEach(() => jest.resetAllMocks());

  it('should update booking successfully', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({}),
    } as Response);

    await expect(
      updateBooking(TOKEN, BOOKING_ID, '2026-04-10')
    ).resolves.not.toThrow();
  });

  it('should call fetch with PUT method and booking id', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({}),
    } as Response);

    await updateBooking(TOKEN, BOOKING_ID, '2026-04-10');

    expect(fetch).toHaveBeenCalledWith(
      `https://be-coop.vercel.app/api/v1/reservations/${BOOKING_ID}`,
      expect.objectContaining({ method: 'PUT' })
    );
  });

  it('should throw error when update fails', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ message: 'Not authorized to edit this booking' }),
    } as Response);

    await expect(updateBooking(TOKEN, BOOKING_ID, '2026-04-10')).rejects.toThrow(
      'Not authorized to edit this booking'
    );
  });
});

// ─────────────────────────────────────────────────────────────
// User Delete Own Booking
// ─────────────────────────────────────────────────────────────
describe('User Delete Own Booking', () => {
  beforeEach(() => jest.resetAllMocks());

  it('should delete booking successfully', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({}),
    } as Response);

    await expect(deleteBooking(TOKEN, BOOKING_ID)).resolves.not.toThrow();
  });

  it('should call fetch with DELETE method and booking id', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({}),
    } as Response);

    await deleteBooking(TOKEN, BOOKING_ID);

    expect(fetch).toHaveBeenCalledWith(
      `https://be-coop.vercel.app/api/v1/reservations/${BOOKING_ID}`,
      expect.objectContaining({ method: 'DELETE' })
    );
  });

  it('should throw error when delete fails', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ message: 'Booking not found' }),
    } as Response);

    await expect(deleteBooking(TOKEN, 'invalid-id')).rejects.toThrow('Booking not found');
  });
});

// ─────────────────────────────────────────────────────────────
// Admin View Any Booking
// ─────────────────────────────────────────────────────────────
describe('Admin View Any Booking', () => {
  beforeEach(() => jest.resetAllMocks());

  it('should fetch all reservations for admin', async () => {
    const mockData = {
      success: true,
      data: [
        { _id: 'b1', user: 'u1', status: 'pending' },
        { _id: 'b2', user: 'u2', status: 'checked_in' },
      ],
    };

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => mockData,
    } as Response);

    const result = await getBookingsAdmin(ADMIN_TOKEN);
    expect(result.data).toHaveLength(2);
  });

  it('should call fetch with ?all=true query', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: [] }),
    } as Response);

    await getBookingsAdmin(ADMIN_TOKEN);

    expect(fetch).toHaveBeenCalledWith(
      'https://be-coop.vercel.app/api/v1/reservations?all=true',
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: `Bearer ${ADMIN_TOKEN}` }),
      })
    );
  });

  it('should throw error when non-admin tries to fetch all bookings', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      json: async () => ({}),
    } as Response);

    await expect(getBookingsAdmin(TOKEN)).rejects.toThrow('Failed to fetch all reservations');
  });
});

// ─────────────────────────────────────────────────────────────
// Admin Edit Any Booking
// ─────────────────────────────────────────────────────────────
describe('Admin Edit Any Booking', () => {
  beforeEach(() => jest.resetAllMocks());

  it('should allow admin to update any booking', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({}),
    } as Response);

    await expect(
      updateBooking(ADMIN_TOKEN, BOOKING_ID, '2026-05-01')
    ).resolves.not.toThrow();
  });

  it('should throw error when booking id does not exist', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ message: 'Booking not found' }),
    } as Response);

    await expect(updateBooking(ADMIN_TOKEN, 'nonexistent', '2026-05-01')).rejects.toThrow(
      'Booking not found'
    );
  });
});

// ─────────────────────────────────────────────────────────────
// Admin Delete Any Booking
// ─────────────────────────────────────────────────────────────
describe('Admin Delete Any Booking', () => {
  beforeEach(() => jest.resetAllMocks());

  it('should allow admin to delete any booking', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({}),
    } as Response);

    await expect(deleteBooking(ADMIN_TOKEN, BOOKING_ID)).resolves.not.toThrow();
  });

  it('should throw error when booking id does not exist', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ message: 'Booking not found' }),
    } as Response);

    await expect(deleteBooking(ADMIN_TOKEN, 'nonexistent')).rejects.toThrow('Booking not found');
  });
});
