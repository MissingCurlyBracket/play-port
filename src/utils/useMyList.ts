import { useMemo, useSyncExternalStore } from 'react';
import { myListSnapshot, parseMyList, subscribeToMyList } from './myList.ts';

export default function useMyList() {
  const snapshot = useSyncExternalStore(subscribeToMyList, myListSnapshot);
  return useMemo(() => parseMyList(snapshot), [snapshot]);
}
