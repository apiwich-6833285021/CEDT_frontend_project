import getVenues from '@/libs/getVenues';
import getVenue from '@/libs/getVenue';

describe('User View Product (Venues)', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('should fetch list of venues successfully', async () => {
    const mockVenues = {
      success: true,
      data: [
        { _id: 'v1', name: 'Space A', address: 'Bangkok', tel: '021234567', opentime: '08:00', closetime: '20:00' },
        { _id: 'v2', name: 'Space B', address: 'Chiang Mai', tel: '053123456', opentime: '09:00', closetime: '18:00' },
      ],
    };

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => mockVenues,
    } as Response);

    const result = await getVenues();
    expect(result.data).toHaveLength(2);
    expect(result.data[0].name).toBe('Space A');
  });

  it('should throw error when venues fetch fails', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      json: async () => ({}),
    } as Response);

    await expect(getVenues()).rejects.toThrow('Failed to fetch coops');
  });

  it('should fetch a single venue by id', async () => {
    const mockVenue = {
      success: true,
      data: { _id: 'v1', name: 'Space A', address: 'Bangkok' },
    };

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => mockVenue,
    } as Response);

    const result = await getVenue('v1');
    expect(result.data._id).toBe('v1');
    expect(result.data.name).toBe('Space A');
  });

  it('should throw error when venue id not found', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      json: async () => ({}),
    } as Response);

    await expect(getVenue('invalid-id')).rejects.toThrow('Failed to fetch venue');
  });
});
