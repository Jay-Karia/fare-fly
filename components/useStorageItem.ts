import { useCallback, useEffect, useState } from 'react';

interface StorageLike<T> {
  getValue(): Promise<T>;
  setValue(value: T): Promise<void>;
  watch(cb: (newValue: T, oldValue: T) => void): () => void;
}

/** Reactive view of a WXT storage item: [value, setValue, ready]. */
export function useStorageItem<T>(item: StorageLike<T>, initial: T): [T, (v: T) => Promise<void>, boolean] {
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    item.getValue().then((v) => {
      if (!alive) return;
      setValue(v);
      setReady(true);
    });
    const unwatch = item.watch((v) => alive && setValue(v));
    return () => {
      alive = false;
      unwatch();
    };
  }, [item]);

  const set = useCallback((v: T) => item.setValue(v), [item]);
  return [value, set, ready];
}
