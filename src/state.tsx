import { createContext, useContext, useMemo, type ReactNode } from "react";
import { useToggleSet } from "./hooks/useLocalStorage";
import { useLocalStorage } from "./hooks/useLocalStorage";
import type { TopicId } from "./types";

interface AppState {
  liked: Set<string>;
  toggleLike: (id: string) => void;
  saved: Set<string>;
  toggleSave: (id: string) => void;
  savedCount: number;
  query: string;
  setQuery: (q: string) => void;
  topic: TopicId | "all";
  setTopic: (t: TopicId | "all") => void;
}

const Ctx = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const like = useToggleSet("weizhi:liked");
  const save = useToggleSet("weizhi:saved");
  const [query, setQuery] = useLocalStorage<string>("weizhi:query", "");
  const [topic, setTopic] = useLocalStorage<TopicId | "all">(
    "weizhi:topic",
    "all"
  );

  const value = useMemo<AppState>(
    () => ({
      liked: like.set,
      toggleLike: like.toggle,
      saved: save.set,
      toggleSave: save.toggle,
      savedCount: save.count,
      query,
      setQuery,
      topic,
      setTopic,
    }),
    [like.set, like.toggle, save.set, save.toggle, save.count, query, setQuery, topic, setTopic]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
