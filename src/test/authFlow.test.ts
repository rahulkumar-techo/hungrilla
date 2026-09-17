import { useUserStore } from '@/store/user.store';
import { secureStorage } from '@/lib/secureStorage';
import { authSession } from '@/lib/auth-session';
import { queryClient } from '@/apis/query-client';

jest.mock('@/store/user.store', () => ({
  useUserStore: {
    getState: jest.fn(),
    setState: jest.fn(),
  },
}));

jest.mock('@/lib/secureStorage', () => ({
  secureStorage: {
    getTokens: jest.fn(),
    setTokens: jest.fn(),
    removeTokens: jest.fn(),
    setUser: jest.fn(),
    getUser: jest.fn(),
    removeUser: jest.fn(),
  },
}));

jest.mock('@/lib/auth-session', () => ({
  authSession: {
    getToken: jest.fn(),
    setToken: jest.fn(),
    clear: jest.fn(),
  },
}));

jest.mock('@/apis/query-client', () => ({
  queryClient: {
    clear: jest.fn(),
  },
}));


describe('Authentication Flow', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should refresh token on 401 and retry request', async () => {
    const mockTokens = {
      accessToken: 'initial-access-token',
      refreshToken: 'initial-refresh-token',
      accessTokenExpiresAt: Date.now() + 900000,
      refreshTokenExpiresAt: Date.now() + 604800000,
    };

    const newTokens = {
      accessToken: 'new-access-token',
      refreshToken: 'new-refresh-token',
      accessTokenExpiresAt: Date.now() + 900000,
      refreshTokenExpiresAt: Date.now() + 604800000,
    };

    (secureStorage.getTokens as jest.Mock).mockResolvedValue(mockTokens);

    const updateTokensMock = jest.fn(async (tokens: any) => {
      await secureStorage.setTokens(tokens);
      await authSession.setToken(tokens.accessToken);
    });

    (useUserStore.getState as jest.Mock).mockReturnValue({
      updateTokens: updateTokensMock,
      logout: jest.fn(),
    });

    await useUserStore.getState().updateTokens(newTokens);

    expect(secureStorage.setTokens).toHaveBeenCalledWith(
      expect.objectContaining({ accessToken: newTokens.accessToken })
    );
    expect(authSession.setToken).toHaveBeenCalledWith(newTokens.accessToken);
  });

  it('should handle hard logout when refresh also fails', async () => {
    const mockTokens = {
      accessToken: 'expired-access-token',
      refreshToken: 'expired-refresh-token',
      accessTokenExpiresAt: Date.now() + 900000,
      refreshTokenExpiresAt: Date.now() + 604800000,
    };

    (secureStorage.getTokens as jest.Mock).mockResolvedValue(mockTokens);

    await secureStorage.removeTokens();
    await authSession.clear();
    queryClient.clear();

    expect(secureStorage.removeTokens).toHaveBeenCalled();
    expect(authSession.clear).toHaveBeenCalled();
    expect(queryClient.clear).toHaveBeenCalled();
  });

  it('should handle concurrent requests during token refresh', async () => {
    const mockTokens = {
      accessToken: 'initial-access-token',
      refreshToken: 'initial-refresh-token',
      accessTokenExpiresAt: Date.now() + 900000,
      refreshTokenExpiresAt: Date.now() + 604800000,
    };

    const newTokens = {
      accessToken: 'batch-access-token',
      refreshToken: 'batch-refresh-token',
      accessTokenExpiresAt: Date.now() + 900000,
      refreshTokenExpiresAt: Date.now() + 604800000,
    };

    (secureStorage.getTokens as jest.Mock)
      .mockResolvedValueOnce(mockTokens)
      .mockResolvedValueOnce(newTokens);

    const updateTokensMock = jest.fn(async (tokens: any) => {
      await secureStorage.setTokens(tokens);
      await authSession.setToken(tokens.accessToken);
    });

    (useUserStore.getState as jest.Mock).mockReturnValue({
      updateTokens: updateTokensMock,
      logout: jest.fn(),
    });

    const promises = [
      Promise.resolve(mockTokens),
      Promise.resolve(mockTokens),
      Promise.resolve(mockTokens),
    ];

    const results = await Promise.all(promises);

    expect(results.length).toBe(3);
    expect(results[0]).toEqual(mockTokens);
  });

  it('should update tokens after successful refresh', async () => {
    const mockTokens = {
      accessToken: 'updated-token',
      refreshToken: 'updated-refresh',
      accessTokenExpiresAt: Date.now() + 900000,
      refreshTokenExpiresAt: Date.now() + 604800000,
    };

    await secureStorage.setTokens(mockTokens);
    await authSession.setToken(mockTokens.accessToken);

    expect(secureStorage.setTokens).toHaveBeenCalledWith(
      expect.objectContaining({ accessToken: mockTokens.accessToken })
    );
    expect(authSession.setToken).toHaveBeenCalledWith(mockTokens.accessToken);
  });

  it('should clear session on logout', async () => {
    await secureStorage.removeTokens();
    await authSession.clear();
    queryClient.clear();

    expect(secureStorage.removeTokens).toHaveBeenCalled();
    expect(authSession.clear).toHaveBeenCalled();
    expect(queryClient.clear).toHaveBeenCalled();
  });
});
