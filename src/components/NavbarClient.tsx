'use client';

import { useAuth } from '@/lib/auth/factory';
import { SignInButton } from './SignInButton';
import { DevSignInButton } from './DevSignInButton';
import { UserNav } from './profile/UserNav';

export function NavbarClient() {
  const { user, isSignedIn, signOut } = useAuth();
  const isDevMode = process.env.NEXT_PUBLIC_USE_DEV_AUTH === 'true';

  return (
    <>
      {isSignedIn ? (
        <UserNav user={user} onSignOut={signOut} />
      ) : (
        isDevMode ? <DevSignInButton /> : <SignInButton />
      )}
    </>
  );
} 