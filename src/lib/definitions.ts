export type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: string[];
};

export type Document = {
  id: string;
  name: string;
  url: string;
};
