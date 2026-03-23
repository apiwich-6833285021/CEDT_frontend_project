import createBooking from '@/libs/createBooking';

const TOKEN = 'user-token';
const VENUE_ID = 'venue-123';
const DATE = '2026-04-01';
const START_TIME = '2026-04-01T08:00:00.000Z';
const END_TIME = '2026-04-01T10:00:00.000Z';

describe('User Create Booking', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('should create booking successfully', async () => {
    const mockBooking = {
      success: true,
      data: { _id: 'b1', coopSpace: VENUE_ID, date: DATE, status: 'pending' },
    };

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => mockBooking,
    } as Response);

    const result = await createBooking(TOKEN, VENUE_ID, DATE, START_TIME, END_TIME);
    expect(result.data.status).toBe('pending');
  });

  it('should send Authorization header with token', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: {} }),
    } as Response);

    await createBooking(TOKEN, VENUE_ID, DATE, START_TIME, END_TIME);

    expect(fetch).toHaveBeenCalledWith(
      `https://be-coop.vercel.app/api/v1/coops/${VENUE_ID}/reservations`,
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ Authorization: `Bearer ${TOKEN}` }),
      })
    );
  });

  it('should throw error when booking fails', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ message: 'Booking failed' }),
    } as Response);

    await expect(
      createBooking(TOKEN, VENUE_ID, DATE, START_TIME, END_TIME)
    ).rejects.toThrow('Booking failed');
  });
});

describe('Check Create Condition', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('should throw error when user exceeds 3 active reservations (server)', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ message: 'You have reached the maximum number of reservations' }),
    } as Response);

    await expect(
      createBooking(TOKEN, VENUE_ID, DATE, START_TIME, END_TIME)
    ).rejects.toThrow('You have reached the maximum number of reservations');
  });

  it('should throw error when booking past date (server)', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ message: 'Cannot book past date' }),
    } as Response);

    await expect(
      createBooking(TOKEN, VENUE_ID, '2020-01-01', START_TIME, END_TIME)
    ).rejects.toThrow('Cannot book past date');
  });

  it('should throw error when end time is before start time (server)', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ message: 'End time must be after start time' }),
    } as Response);

    await expect(
      createBooking(TOKEN, VENUE_ID, DATE, END_TIME, START_TIME)
    ).rejects.toThrow('End time must be after start time');
  });
});
