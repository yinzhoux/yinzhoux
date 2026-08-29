import type { Topic } from "../types";

export const topics: Topic[] = [
  { id: "generative", name: "生成模型", emoji: "🎨" },
  { id: "variational", name: "变分推断", emoji: "🎲" },
  { id: "transformer", name: "Transformer", emoji: "🧩" },
  { id: "representation", name: "表示学习", emoji: "🧭" },
  { id: "optimization", name: "优化与目标", emoji: "📉" },
  { id: "theory", name: "理论分析", emoji: "📐" },
];

export const topicMap: Record<string, Topic> = Object.fromEntries(
  topics.map((t) => [t.id, t])
);
