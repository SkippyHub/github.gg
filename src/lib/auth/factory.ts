import { AuthInterface } from './types';
import { useProdAuthAdapter } from './prod-adapter';
import { useDevAuthAdapter } from './dev-adapter';

// Factory function that returns the auth hook
export function useAuth(): AuthInterface {
  // Use development auth if NEXT_PUBLIC_USE_DEV_AUTH is true
  if (process.env.NEXT_PUBLIC_USE_DEV_AUTH === 'true') {
    return useDevAuthAdapter();
  }
  
  return useProdAuthAdapter();
}

// Export adapters for direct use if needed
export { useProdAuthAdapter } from './prod-adapter';
export { useDevAuthAdapter } from './dev-adapter';
