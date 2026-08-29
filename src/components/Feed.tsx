import { useMemo, useState } from "react";
import { articles } from "../data/articles";
import { useApp } from "../state";
import { ArticleCard } from "./ArticleCard";
import { TopicBar } from "./TopicBar";

function matchesQuery(text: string, q: string) {
  return text.toLowerCase().includes(q.toLowerCase());
}

export function Feed() {
  const { topic, query } = useApp();
  const [seed, setSeed] = useState(0);

  const list = useMemo(() => {
    const q = query.trim();
    let result = articles.filter((a) => {
      const topicOk = topic === "all" || a.topic === topic;
      const queryOk =
        !q ||
        matchesQuery(a.title, q) ||
        matchesQuery(a.hook, q) ||
        a.tags.some((t) => matchesQuery(t, q));
      return topicOk && queryOk;
    });

    if (seed > 0) {
      // 用 seed 做一个确定性打乱，制造“换一批”的刷新感
      result = [...result].sort((a, b) => {
        const ha = (a.id.charCodeAt(0) * 31 + seed) % 97;
        const hb = (b.id.charCodeAt(0) * 31 + seed) % 97;
        return ha - hb;
      });
    }
    return result;
  }, [topic, query, seed]);

  return (
    <section className="feed-wrap">
      <TopicBar onShuffle={() => setSeed((s) => s + 1)} />

      {list.length === 0 ? (
        <div className="empty">
          <p>没有匹配的内容。</p>
          <span>换个关键词，或者点「全部」看看所有知识卡片。</span>
        </div>
      ) : (
        <div className="feed">
          {list.map((a) => (
            <ArticleCard key={a.id} article={a} />
          ))}
        </div>
      )}
    </section>
  );
}
