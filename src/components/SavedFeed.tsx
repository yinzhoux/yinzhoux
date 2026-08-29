import { Link } from "react-router-dom";
import { articles } from "../data/articles";
import { useApp } from "../state";
import { ArticleCard } from "./ArticleCard";

export function SavedFeed() {
  const { saved } = useApp();
  const list = articles.filter((a) => saved.has(a.id));

  return (
    <section className="feed-wrap">
      <div className="page-title">
        <h2>我的收藏</h2>
        <span>{list.length} 篇稍后细读</span>
      </div>

      {list.length === 0 ? (
        <div className="empty">
          <p>还没有收藏。</p>
          <span>刷到有用的卡片，点一下「收藏」，就会出现在这里。</span>
          <Link to="/" className="back-home">
            去刷知识
          </Link>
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
