'use client';

import { createContext, useContext, useSyncExternalStore } from 'react';

export const ExplorerContext = createContext(null);

/** The explorer and its actions. See src/explorer/createExplorer.js. */
export const useExplorer = () => useContext(ExplorerContext);

/**
 * Read part of the explorer's state and re-render only when that part changes.
 * The selector must return something already in the state, not a new object: state => state.view
 */
export function useExplorerState(selector) {
  const explorer = useExplorer();
  return useSyncExternalStore(explorer.subscribe, () => selector(explorer.getState()));
}
