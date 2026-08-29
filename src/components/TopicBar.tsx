import { useApp } from "../state";
import { topics } from "../data/topics";
import { ShuffleIcon } from "./Icons";

export function TopicBar({ onShuffle }: { onShuffle: () => void }) {
  const { topic, setTopic } = useApp();

  return (
    <div className="topicbar">
      <div className="chips">
        <button
          className={`chip ${topic === "all" ? "on" : ""}`}
          onClick={() => setTopic("all")}
        >
          🔥 全部
        </button>
        {topics.map((t) => (
          <button
            key={t.id}
            className={`chip ${topic === t.id ? "on" : ""}`}
            onClick={() => setTopic(t.id)}
          >
            {t.emoji} {t.name}
          </button>
        ))}
      </div>
      <button className="shuffle" onClick={onShuffle} title="换一批">
        <ShuffleIcon />
        换一批
      </button>
    </div>
  );
}
