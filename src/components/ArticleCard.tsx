import { Link } from "react-router-dom";
import type { Article } from "../types";
import { topicMap } from "../data/topics";
import { useApp } from "../state";
import { HeartIcon, BookmarkIcon, ClockIcon } from "./Icons";

export function ArticleCard({ article }: { article: Article }) {
  const { liked, toggleLike, saved, toggleSave } = useApp();
  const isLiked = liked.has(article.id);
  const isSaved = saved.has(article.id);
  const topic = topicMap[article.topic];
  const likeCount = article.likes + (isLiked ? 1 : 0);

  return (
    <article className={`card topic-${article.topic}`}>
      <Link to={`/a/${article.id}`} className="card-body">
        <div className="card-top">
          <span className="topic-tag">
            {topic.emoji} {topic.name}
          </span>
          <span className="read-time">
            <ClockIcon /> {article.readMinutes} 分钟
          </span>
        </div>
        <h3 className="card-title">{article.title}</h3>
        <p className="card-hook">{article.hook}</p>
        <div className="card-tags">
          {article.tags.map((tag) => (
            <span key={tag} className="tag">
              #{tag}
            </span>
          ))}
        </div>
      </Link>

      <div className="card-actions">
        <button
          className={`act ${isLiked ? "liked" : ""}`}
          onClick={() => toggleLike(article.id)}
          aria-pressed={isLiked}
          aria-label="点赞"
        >
          <HeartIcon filled={isLiked} size={18} />
          <span>{likeCount}</span>
        </button>
        <button
          className={`act ${isSaved ? "saved" : ""}`}
          onClick={() => toggleSave(article.id)}
          aria-pressed={isSaved}
          aria-label="收藏"
        >
          <BookmarkIcon filled={isSaved} size={18} />
          <span>{isSaved ? "已收藏" : "收藏"}</span>
        </button>
      </div>
    </article>
  );
}
