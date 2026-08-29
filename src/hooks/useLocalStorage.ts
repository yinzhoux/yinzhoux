import { useCallback, useEffect, useState } from "react";

/** 一个把状态持久化到 localStorage 的小 hook，用于点赞/收藏等本地交互。 */
export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // 忽略写入失败（例如隐私模式）
    }
  }, [key, value]);

  return [value, setValue] as const;
}

/** 维护一个 id 集合的开关状态（点赞、收藏都用它）。 */
export function useToggleSet(key: string) {
  const [ids, setIds] = useLocalStorage<string[]>(key, []);
  const set = new Set(ids);

  const toggle = useCallback(
    (id: string) => {
      setIds((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return [...next];
      });
    },
    [setIds]
  );

  return { set, toggle, count: ids.length };
}
