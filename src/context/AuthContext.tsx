"use client";

import type { User } from "@supabase/supabase-js";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  AUTH_NEXT_LOGIN_RECOVERY,
  AUTH_NEXT_LOGIN_VERIFIED,
  customerAuthCallbackRedirect,
} from "@/lib/auth-redirects";
import { formatAuthError } from "@/lib/auth-errors";
import { ensureUserProfile, getUserProfile } from "@/lib/store-service";
import type { UserProfile } from "@/types/store";
import { createClient } from "@/utils/supabase/client";

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  emailVerified: boolean;
}

export interface RegisterResult {
  profile: UserProfile | null;
  needsEmailConfirmation: boolean;
}

interface AuthContextValue {
  user: AuthUser | null;
  profile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  signInUser: (email: string, password: string) => Promise<UserProfile>;
  registerUser: (
    name: string,
    email: string,
    password: string
  ) => Promise<RegisterResult>;
  signInWithGoogle: (options?: { requireAdmin?: boolean }) => Promise<void>;
  signInAdmin: (email: string, password: string) => Promise<UserProfile>;
  sendResetEmail: (email: string) => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
  resendVerification: () => Promise<void>;
  resendSignupConfirmation: (email: string) => Promise<void>;
  refreshProfile: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function mapSupabaseUser(u: User | null): AuthUser | null {
  if (!u) return null;
  return {
    uid: u.id,
    email: u.email ?? null,
    displayName:
      (u.user_metadata?.full_name as string | undefined) ||
      (u.user_metadata?.name as string | undefined) ||
      null,
    emailVerified: Boolean(u.email_confirmed_at),
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const supabase = useMemo(() => createClient(), []);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadOrCreateProfile = useCallback(
    async (sbUser: User): Promise<UserProfile | null> => {
      try {
        let prof = await getUserProfile(sbUser.id);
        if (!prof && sbUser.email) {
          const isGoogle = sbUser.app_metadata?.provider === "google";
          prof = await ensureUserProfile({
            uid: sbUser.id,
            email: sbUser.email,
            displayName:
              (sbUser.user_metadata?.full_name as string | undefined) ||
              (sbUser.user_metadata?.name as string | undefined),
            authProvider: isGoogle ? "google" : "password",
            photoURL: sbUser.user_metadata?.avatar_url as string | undefined,
          });
        }
        return prof;
      } catch {
        return null;
      }
    },
    []
  );

  useEffect(() => {
    let active = true;

    const syncSession = async (sbUser: User | null) => {
      if (!active) return;
      if (!sbUser) {
        setUser(null);
        setProfile(null);
        setLoading(false);
        return;
      }
      const prof = await loadOrCreateProfile(sbUser);
      if (!active) return;
      if (prof?.disabled) {
        await supabase.auth.signOut();
        setUser(null);
        setProfile(null);
      } else {
        setUser(mapSupabaseUser(sbUser));
        setProfile(
          prof ?? {
            uid: sbUser.id,
            email: (sbUser.email || "").toLowerCase(),
            displayName:
              (sbUser.user_metadata?.full_name as string | undefined) ||
              sbUser.email?.split("@")[0] ||
              "Player",
            role: "user",
            createdAt: sbUser.created_at,
            updatedAt: sbUser.created_at,
          }
        );
      }
      setLoading(false);
    };

    supabase.auth.getUser().then(({ data }) => {
      void syncSession(data.user ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      void syncSession(session?.user ?? null);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase, loadOrCreateProfile]);

  const refreshProfile = useCallback(async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) return;
    const fresh = await getUserProfile(data.user.id);
    if (fresh) setProfile(fresh);
  }, [supabase]);

  const signInUser = useCallback(
    async (email: string, password: string) => {
      const cleanEmail = email.trim().toLowerCase();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });
      if (error || !data.user) {
        throw new Error(formatAuthError(error));
      }
      const prof = await loadOrCreateProfile(data.user);
      if (prof?.disabled) {
        await supabase.auth.signOut();
        throw new Error(
          "This account has been suspended. Please contact support."
        );
      }
      const finalProfile: UserProfile = prof ?? {
        uid: data.user.id,
        email: cleanEmail,
        displayName:
          (data.user.user_metadata?.full_name as string | undefined) ||
          cleanEmail.split("@")[0] ||
          "Player",
        role: "user",
        createdAt: data.user.created_at,
        updatedAt: data.user.created_at,
      };
      setUser(mapSupabaseUser(data.user));
      setProfile(finalProfile);
      return finalProfile;
    },
    [supabase, loadOrCreateProfile]
  );

  const registerUser = useCallback(
    async (
      name: string,
      email: string,
      password: string
    ): Promise<RegisterResult> => {
      const cleanEmail = email.trim().toLowerCase();
      const cleanName = name.trim();

      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: { full_name: cleanName },
          emailRedirectTo: customerAuthCallbackRedirect(
            AUTH_NEXT_LOGIN_VERIFIED
          ),
        },
      });
      if (error || !data.user) {
        throw new Error(formatAuthError(error));
      }

      // If Confirm Email is ON in Supabase, session will be null until verified
      if (!data.session) {
        return { profile: null, needsEmailConfirmation: true };
      }

      const prof = await ensureUserProfile({
        uid: data.user.id,
        email: cleanEmail,
        displayName: cleanName,
        authProvider: "password",
      });
      setUser(mapSupabaseUser(data.user));
      setProfile(prof);
      return { profile: prof, needsEmailConfirmation: false };
    },
    [supabase]
  );

  const signInWithGoogle = useCallback(
    async (options?: { requireAdmin?: boolean }) => {
      const origin =
        typeof window !== "undefined" ? window.location.origin : "";
      const callback = new URL("/auth/callback", origin);
      if (options?.requireAdmin) callback.searchParams.set("require_admin", "1");

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: callback.toString(),
          skipBrowserRedirect: true,
          queryParams: { prompt: "select_account" },
        },
      });
      if (error || !data.url) throw new Error(formatAuthError(error));
      window.location.assign(data.url);
    },
    [supabase]
  );

  const signInAdmin = useCallback(
    async (email: string, password: string) => {
      const cleanEmail = email.trim().toLowerCase();

      // Verify against server-side hardcoded .env.local credentials and provision/sync DB admin
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail, password }),
      });
      const check = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        throw new Error(check.error || "Invalid admin email or password.");
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });
      if (error || !data.user) {
        throw new Error(formatAuthError(error));
      }
      const prof = await getUserProfile(data.user.id);
      if (!prof || prof.role !== "admin") {
        await supabase.auth.signOut();
        setUser(null);
        setProfile(null);
        throw new Error(
          "Access denied: admin profile role could not be verified in database."
        );
      }
      if (prof.disabled) {
        await supabase.auth.signOut();
        setUser(null);
        setProfile(null);
        throw new Error("This admin account is disabled.");
      }
      setUser(mapSupabaseUser(data.user));
      setProfile(prof);
      return prof;
    },
    [supabase]
  );

  const sendResetEmail = useCallback(
    async (email: string) => {
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim().toLowerCase(),
        {
          redirectTo: customerAuthCallbackRedirect(AUTH_NEXT_LOGIN_RECOVERY),
        }
      );
      if (error) throw new Error(formatAuthError(error));
    },
    [supabase]
  );

  const updatePassword = useCallback(
    async (password: string) => {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw new Error(formatAuthError(error));
    },
    [supabase]
  );

  const resendVerification = useCallback(async () => {
    if (!user?.email) return;
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: user.email,
      options: {
        emailRedirectTo: customerAuthCallbackRedirect(
          AUTH_NEXT_LOGIN_VERIFIED
        ),
      },
    });
    if (error) throw new Error(formatAuthError(error));
  }, [supabase, user]);

  const resendSignupConfirmation = useCallback(
    async (email: string) => {
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail) return;
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: cleanEmail,
        options: {
          emailRedirectTo: customerAuthCallbackRedirect(
            AUTH_NEXT_LOGIN_VERIFIED
          ),
        },
      });
      if (error) throw new Error(formatAuthError(error));
    },
    [supabase]
  );

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
  }, [supabase]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      loading,
      isAdmin: profile?.role === "admin",
      signInUser,
      registerUser,
      signInWithGoogle,
      signInAdmin,
      sendResetEmail,
      updatePassword,
      resendVerification,
      resendSignupConfirmation,
      refreshProfile,
      logout,
    }),
    [
      user,
      profile,
      loading,
      signInUser,
      registerUser,
      signInWithGoogle,
      signInAdmin,
      sendResetEmail,
      updatePassword,
      resendVerification,
      resendSignupConfirmation,
      refreshProfile,
      logout,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
