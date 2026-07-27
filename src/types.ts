export type ChannelType = "mail" | "call" | "whatsapp" | "omni" | "settings";

export interface EmailMessage {
  id: string;
  sender: string;
  email: string;
  avatar: string;
  subject: string;
  snippet: string;
  body: string;
  date: string;
  unread: boolean;
  category: "Urgent" | "Action Required" | "FYI" | "Promotions";
  aiSummary?: string;
  aiActionItems?: string[];
  replyDraft?: string;
}

export interface CallLog {
  id: string;
  callerName: string;
  phone: string;
  avatar: string;
  time: string;
  duration: string;
  type: "inbound" | "outbound" | "missed";
  persona: string;
  transcript: { speaker: "user" | "agent"; text: string; timestamp: string }[];
  summary?: string;
  keyTakeaways?: string[];
  actionItems?: string[];
}

export interface WhatsAppContact {
  id: string;
  name: string;
  phone: string;
  avatar: string;
  unreadCount: number;
  lastSeen: string;
  messages: {
    id: string;
    sender: "user" | "agent";
    text: string;
    time: string;
    status: "sent" | "delivered" | "read";
    quickReplies?: string[];
    isVoiceNote?: boolean;
    voiceDuration?: string;
  }[];
}

export interface AgentPersona {
  id: string;
  name: string;
  channel: "mail" | "call" | "whatsapp" | "all";
  role: string;
  systemInstruction: string;
  tone: string;
  autoReplyEnabled: boolean;
  activeVoice: string;
}

export interface OmniWorkflow {
  id: string;
  title: string;
  description: string;
  goal: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  lastRun?: string;
  results?: {
    plan: string;
    emailStep: { subject: string; body: string };
    whatsappStep: { message: string };
    callStep: { script: string };
  };
}
