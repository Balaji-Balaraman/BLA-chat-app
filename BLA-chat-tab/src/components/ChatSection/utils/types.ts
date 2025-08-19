// components/Chat/types.ts
// types.ts
// ./types.ts
export type Message = {
  // Use role everywhere; sender is deprecated
  role: "user" | "assistant" | "system" | "agent";
  created_on?: string;
  text?: any;
  data?: any;
  type?: "text" | "card";
  files?: { name: string; url: string; type: string }[];
  message_index?: number;
  // New fields from API response
  message_id?: string;
  conversation_id?: string;
  response_type?: string;
  content?: any;
  // Back-compat only (avoid using in UI)
  sender?: string;
  metadata_in?: string;
};

export type BidRow = {
  countryFlag: string;
  audience: string;
  ir: string;
  loi: string;
  source: string;
  complete: number;
  cpi: number;
  total: number;
  confidence: string;
  profit: string;
};

export interface FileAttachment {
  name: string;
  url?: string;
  file?: File;
}
