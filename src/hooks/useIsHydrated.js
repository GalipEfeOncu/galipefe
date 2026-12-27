import { useSyncExternalStore } from 'react';

const subscribeToNothing = () => () => {};

/** False while the static HTML is taken over: it knows no query string or hash. */
export default function useIsHydrated() {
    return useSyncExternalStore(subscribeToNothing, () => true, () => false);
}
