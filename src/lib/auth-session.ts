// authSession.ts

let accessToken: string | null = null;

export const authSession = {
  getToken: () => accessToken,

  setToken(token: string | null) {
    accessToken = token;
  },

  clear() {
    accessToken = null;
  },
};