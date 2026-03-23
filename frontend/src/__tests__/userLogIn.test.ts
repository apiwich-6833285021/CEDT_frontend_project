import userLogIn from '@/libs/userLogIn';

describe('User Log-in', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('should login successfully and return token', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        token: 'user-token',
        user: { id: '1', name: 'Test', email: 'test@example.com', role: 'user' },
      }),
    } as Response);

    const result = await userLogIn('test@example.com', 'password123');
    expect(result.success).toBe(true);
    expect(result.token).toBe('user-token');
  });

  it('should throw error on wrong credentials', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ message: 'Invalid credentials' }),
    } as Response);

    await expect(userLogIn('wrong@example.com', 'wrongpass')).rejects.toThrow('Failed to log-in');
  });

  it('should call fetch with POST and correct credentials', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, token: 'tok' }),
    } as Response);

    await userLogIn('admin@test.com', 'adminpass');

    expect(fetch).toHaveBeenCalledWith(
      'https://be-coop.vercel.app/api/v1/auth/login',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ email: 'admin@test.com', password: 'adminpass' }),
      })
    );
  });
});

describe('Admin Log-in', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('should return role admin when admin logs in', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        token: 'admin-token',
        user: { id: '99', name: 'Admin', email: 'admin@example.com', role: 'admin' },
      }),
    } as Response);

    const result = await userLogIn('admin@example.com', 'adminpass');
    expect(result.user.role).toBe('admin');
    expect(result.token).toBe('admin-token');
  });
});
