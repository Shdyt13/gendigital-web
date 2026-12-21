import { createContext, useContext, useState, type ReactNode } from 'react';

const SESSION_KEY = 'gendigital_admin_session_v1';

// Kredensial CMS Admin Gendigital.id
const ADMIN_USERNAME = 'Gendigital';
const ADMIN_PASSWORD = 'logingendigital!';

interface AdminSession {
  username: string;
  token: string;
  loggedInAt: string;
}

interface AdminAuthContextValue {
  isAuthenticated: boolean;
  username: string | null;
  login: (username: string, password: string, remember?: boolean) => boolean;
  logout: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

function encodeBasicToken(user: string, pass: string): string {
  return btoa(`${user}:${pass}`);
}

function readStoredSession(): AdminSession | null {
  try {
    const raw =
      window.sessionStorage.getItem(SESSION_KEY) ?? window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AdminSession;
    if (parsed?.username && parsed?.token) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function getAdminAuthHeader(): Record<string, string> {
  const session = readStoredSession();
  if (!session?.token) return {};
  return { Authorization: `Basic ${session.token}` };
}

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AdminSession | null>(() => readStoredSession());

  function login(username: string, password: string, remember = false): boolean {
    const cleanUser = username.trim();
    if (cleanUser !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
      return false;
    }

    const nextSession: AdminSession = {
      username: cleanUser,
      token: encodeBasicToken(cleanUser, password),
      loggedInAt: new Date().toISOString(),
    };

    try {
      window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
      if (remember) {
        window.localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
      } else {
        window.localStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // Abaikan jika storage diblokir browser
    }

    setSession(nextSession);
    return true;
  }

  function logout() {
    try {
      window.sessionStorage.removeItem(SESSION_KEY);
      window.localStorage.removeItem(SESSION_KEY);
    } catch {
      // Abaikan
    }
    setSession(null);
  }

  return (
    <AdminAuthContext.Provider
      value={{
        isAuthenticated: Boolean(session),
        username: session?.username ?? null,
        login,
        logout,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used inside AdminAuthProvider');
  }
  return ctx;
}
