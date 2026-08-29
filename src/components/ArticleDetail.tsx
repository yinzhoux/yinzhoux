import { useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { articles } from "../data/articles";
import { topicMap } from "../data/topics";
import { useApp } from "../state";
import { Markdown } from "./Markdown";
import { HeartIcon, BookmarkIcon, BackIcon, ClockIcon } from "./Icons";

export function ArticleDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { liked, toggleLike, saved, toggleSave } = useApp();

  const article = articles.find((a) => a.id === id);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [id]);

  if (!article) {
    return (
      <div className="empty">
        <p>找不到这篇内容。</p>
        <Link to="/" className="back-home">
          返回首页
        </Link>
      </div>
    );
  }

  const topic = topicMap[article.topic];
  const isLiked = liked.has(article.id);
  const isSaved = saved.has(article.id);
  const likeCount = article.likes + (isLiked ? 1 : 0);

  return (
    <article className={`detail topic-${article.topic}`}>
      <button className="back" onClick={() => navigate(-1)}>
        <BackIcon /> 返回
      </button>

      <div className="detail-head">
        <span className="topic-tag">
          {topic.emoji} {topic.name}
        </span>
        <h1>{article.title}</h1>
        <p className="detail-hook">{article.hook}</p>
        <div className="detail-meta">
          <span className="read-time">
            <ClockIcon /> {article.readMinutes} 分钟读完
          </span>
          <span className="dot">·</span>
          <span>{likeCount} 人觉得有用</span>
        </div>
      </div>

      <Markdown>{article.body}</Markdown>

      {article.furtherReading && article.furtherReading.length > 0 && (
        <aside className="further">
          <h4>🔗 延伸与后续</h4>
          <ul>
            {article.furtherReading.map((f) => (
              <li key={f.label}>
                <b>{f.label}</b>
                <span>{f.note}</span>
              </li>
            ))}
          </ul>
        </aside>
      )}

      <div className="detail-actions">
        <button
          className={`big-act ${isLiked ? "liked" : ""}`}
          onClick={() => toggleLike(article.id)}
        >
          <HeartIcon filled={isLiked} size={22} />
          {isLiked ? "已点赞" : "有用"} · {likeCount}
        </button>
        <button
          className={`big-act ${isSaved ? "saved" : ""}`}
          onClick={() => toggleSave(article.id)}
        >
          <BookmarkIcon filled={isSaved} size={22} />
          {isSaved ? "已收藏" : "收藏"}
        </button>
      </div>
    </article>
  );
}
