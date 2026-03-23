import userRegister from '@/libs/userRegister';

describe('User Registration + Validation Check', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('should register successfully and return token', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        token: 'mock-token',
        data: { name: 'Test User', email: 'test@example.com', role: 'user' },
      }),
    } as Response);

    const result = await userRegister('Test User', 'test@example.com', '0812345678', 'password123');
    expect(result.token).toBe('mock-token');
    expect(result.data.email).toBe('test@example.com');
    expect(result.data.role).toBe('user');
  });

  it('should throw error when email already exists', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ message: 'Email already exists' }),
    } as Response);

    await expect(
      userRegister('Test User', 'existing@example.com', '0812345678', 'password123')
    ).rejects.toThrow('Email already exists');
  });

  it('should throw error on missing required fields (server validation)', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ message: 'Please add a name' }),
    } as Response);

    await expect(
      userRegister('', 'test@example.com', '0812345678', 'password123')
    ).rejects.toThrow('Please add a name');
  });

  it('should call fetch with correct body', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ token: 'tok', data: { name: 'A', email: 'a@a.com', role: 'user' } }),
    } as Response);

    await userRegister('A', 'a@a.com', '0800000000', 'pass');

    expect(fetch).toHaveBeenCalledWith(
      'https://be-coop.vercel.app/api/v1/auth/register',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ name: 'A', email: 'a@a.com', tel: '0800000000', password: 'pass', role: 'user' }),
      })
    );
  });
});
