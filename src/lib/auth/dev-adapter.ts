'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { trpc } from '@/lib/trpc/client';
import { toast } from 'sonner';
import { AuthInterface, User, DevUser, DEV_USERS } from './types';

// Development authentication adapter that works without GitHub OAuth
export function useDevAuthAdapter(): AuthInterface {
  const [session, setSession] = useState<{ user: DevUser } | null>(null);
  const [isPending, setIsPending] = useState(false);
  const router = useRouter();
  const utils = trpc.useUtils();

  // Load session from localStorage on mount
  useEffect(() => {
    const savedSession = localStorage.getItem('dev-auth-session');
    if (savedSession) {
      try {
        const parsed = JSON.parse(savedSession);
        // Check if session is still valid (not expired)
        if (parsed.expiresAt && Date.now() < parsed.expiresAt) {
          setSession(parsed);
        } else {
          localStorage.removeItem('dev-auth-session');
        }
      } catch (error) {
        localStorage.removeItem('dev-auth-session');
      }
    }
  }, []);

  const handleSignIn = async (callbackURL?: string): Promise<void> => {
    setIsPending(true);
    try {
      // For development, we'll use the first dev user
      const devUser = DEV_USERS[0];
      const sessionData = {
        user: devUser,
        expiresAt: Date.now() + (7 * 24 * 60 * 60 * 1000) // 7 days
      };
      
      setSession(sessionData);
      localStorage.setItem('dev-auth-session', JSON.stringify(sessionData));
      
      toast.success(`Signed in as ${devUser.name} (Development Mode)`);
      
      // Navigate to callback URL or home
      const redirectTo = callbackURL || '/';
      router.push(redirectTo);
    } catch (err) {
      console.error("Dev sign in failed:", err);
      toast.error("Sign in failed. Please try again.");
    } finally {
      setIsPending(false);
    }
  };

  const handleSignOut = async (): Promise<void> => {
    try {
      setSession(null);
      localStorage.removeItem('dev-auth-session');
      utils.invalidate();
      router.push('/');
      router.refresh();
      toast.success("Signed out successfully");
    } catch (err) {
      console.error("Dev sign out failed:", err);
      toast.error("Sign out failed. Please try again.");
    }
  };

  // Convert DevUser to User interface
  const convertToUser = (devUser: DevUser): User => ({
    id: devUser.id,
    email: devUser.email,
    name: devUser.name,
    image: devUser.image,
    githubUsername: devUser.githubUsername,
  });

  return {
    user: session?.user ? convertToUser(session.user) : null,
    isSignedIn: !!session,
    isLoading: isPending,
    signIn: handleSignIn,
    signOut: handleSignOut,
  };
}
