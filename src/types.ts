export type TopicId =
  | "generative"
  | "variational"
  | "transformer"
  | "optimization"
  | "representation"
  | "theory";

export interface Topic {
  id: TopicId;
  name: string;
  emoji: string;
}

export interface Article {
  id: string;
  title: string;
  /** 一句话钩子，展示在卡片上 */
  hook: string;
  topic: TopicId;
  tags: string[];
  readMinutes: number;
  likes: number;
  /** 正文，Markdown（支持 $...$ 与 $$...$$ 数学公式） */
  body: string;
  /** 延伸/后续工作 */
  furtherReading?: { label: string; note: string }[];
}
