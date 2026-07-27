import { EmailMessage, CallLog, WhatsAppContact, AgentPersona, OmniWorkflow } from "../types";

export const initialEmails: EmailMessage[] = [
  {
    id: "mail-1",
    sender: "Sarah Jenkins",
    email: "sarah.jenkins@techcorp.io",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    subject: "Urgent: Q3 Enterprise Contract Review & Onboarding Timeline",
    snippet: "Hi Team, Following up on our call yesterday regarding the enterprise license terms...",
    body: `Hi Team,\n\nFollowing up on our call yesterday regarding the enterprise license terms. We are looking to finalize the deal before Friday's executive committee meeting.\n\nCould you please review the attached SLA terms and confirm if the custom AI agent deployment SLA can be guaranteed at 99.9% uptime?\n\nAlso, we would like to schedule a quick 15-minute call tomorrow at 2:00 PM EST to address security compliance.\n\nLooking forward to your swift response!\n\nBest regards,\nSarah Jenkins\nVP of Operations | TechCorp`,
    date: "10:42 AM",
    unread: true,
    category: "Urgent",
  },
  {
    id: "mail-2",
    sender: "Michael Chang",
    email: "m.chang@innovatex.org",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    subject: "Partnership Inquiry: Integration with WhatsApp Business API",
    snippet: "Hello, I came across your OmniAgent platform and would love to discuss a potential co-marketing...",
    body: `Hello,\n\nI came across your OmniAgent platform and was really impressed by the seamless mail and call orchestration. Our company specializes in WhatsApp marketing automation for retail brands.\n\nWe would love to explore an integration or API partnership. Would you be open to a demo exchange next week?\n\nBest,\nMichael Chang\nHead of Business Development`,
    date: "Yesterday",
    unread: true,
    category: "Action Required",
  },
  {
    id: "mail-3",
    sender: "Elena Rostova",
    email: "elena@designcraft.co",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    subject: "Feedback on New AI Voice Call Script",
    snippet: "The voice call agent handled our customer calls wonderfully yesterday! A few minor notes...",
    body: `Hi there,\n\nThe voice call agent handled our customer calls wonderfully yesterday! The tone was incredibly warm and human-like.\n\nA few minor notes: Can we shorten the intro greeting by about 3 seconds so callers get straight to the point?\n\nThanks for the great work!\nElena`,
    date: "Jul 25",
    unread: false,
    category: "FYI",
  },
];

export const initialCallLogs: CallLog[] = [
  {
    id: "call-1",
    callerName: "David Miller",
    phone: "+1 (555) 234-5678",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    time: "Today, 11:15 AM",
    duration: "2m 45s",
    type: "inbound",
    persona: "Customer Support Agent",
    transcript: [
      { speaker: "user", text: "Hi, I'm calling to check the status of my order #88492.", timestamp: "00:02" },
      { speaker: "agent", text: "Hello David! I can certainly check order #88492 for you. One moment while I pull up your record.", timestamp: "00:08" },
      { speaker: "user", text: "Great, thank you.", timestamp: "00:15" },
      { speaker: "agent", text: "Your order has been dispatched via FedEx Express and is scheduled for delivery tomorrow before 3 PM.", timestamp: "00:22" },
      { speaker: "user", text: "That's super fast! Can you send me the tracking link via WhatsApp?", timestamp: "00:30" },
      { speaker: "agent", text: "Absolutely! I have just queued a WhatsApp message with your tracking link and receipt details. Is there anything else I can help with?", timestamp: "00:38" },
    ],
    summary: "David inquired about order #88492 status. AI Agent confirmed FedEx delivery scheduled for tomorrow and automatically sent tracking via WhatsApp.",
    keyTakeaways: ["Order #88492 in transit", "Delivery tomorrow < 3 PM", "WhatsApp notification dispatched"],
    actionItems: ["Monitor FedEx delivery status", "Send delivery confirmation notification tomorrow"],
  },
  {
    id: "call-2",
    callerName: "Amanda Croft",
    phone: "+1 (555) 987-6543",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80",
    time: "Yesterday, 4:20 PM",
    duration: "1m 12s",
    type: "inbound",
    persona: "Appointment Scheduler AI",
    transcript: [
      { speaker: "user", text: "Hello, I need to reschedule my consultation with Dr. Vance.", timestamp: "00:02" },
      { speaker: "agent", text: "Hi Amanda! I can help you reschedule. I see your current appointment is Thursday at 10 AM. What day works better for you?", timestamp: "00:10" },
      { speaker: "user", text: "How about Friday morning around 11 AM?", timestamp: "00:18" },
      { speaker: "agent", text: "Friday at 11 AM is available! I have moved your appointment to Friday, July 31st at 11:00 AM.", timestamp: "00:26" },
    ],
    summary: "Amanda rescheduled her consultation with Dr. Vance to Friday at 11:00 AM.",
    keyTakeaways: ["Appointment updated to Friday 11:00 AM"],
    actionItems: ["Updated calendar entry", "Calendar invite sent via email"],
  },
];

export const initialWhatsAppContacts: WhatsAppContact[] = [
  {
    id: "wa-1",
    name: "Alex Rivera (VIP Client)",
    phone: "+1 (555) 432-1098",
    avatar: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80",
    unreadCount: 1,
    lastSeen: "Online",
    messages: [
      { id: "m1", sender: "user", text: "Hey! Did you get a chance to check the proposal I emailed earlier?", time: "10:14 AM", status: "read" },
      { id: "m2", sender: "agent", text: "Hi *Alex*! 👋 Yes, our AI Email Agent processed your proposal! We noticed you requested a 10% volume discount for Q4.", time: "10:15 AM", status: "read", quickReplies: ["Approve 10% Discount", "Schedule Discussion Call", "Send Revised Quote"] },
      { id: "m3", sender: "user", text: "Awesome! Can you send me a revised quote right here?", time: "10:18 AM", status: "read" }
    ]
  },
  {
    id: "wa-2",
    name: "Priya Sharma",
    phone: "+1 (555) 876-5432",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
    unreadCount: 0,
    lastSeen: "Today at 09:30 AM",
    messages: [
      { id: "p1", sender: "user", text: "Hi, what are your business operating hours?", time: "09:28 AM", status: "read" },
      { id: "p2", sender: "agent", text: "Hello *Priya*! Our physical offices are open *Mon-Fri, 9 AM - 6 PM EST*. However, our AI Agents operate *24/7* for instant assistance! ⚡", time: "09:29 AM", status: "read", quickReplies: ["Book an Appointment 📅", "Ask AI Support 🤖", "Get Location 📍"] }
    ]
  }
];

export const initialPersonas: AgentPersona[] = [
  {
    id: "p-mail",
    name: "Executive Mail Assistant",
    channel: "mail",
    role: "Email Triage & Executive Communication",
    systemInstruction: "You are an executive email agent. Always be concise, polite, professional, and highlight action items.",
    tone: "Professional",
    autoReplyEnabled: true,
    activeVoice: "Kore"
  },
  {
    id: "p-call",
    name: "Voice Phone Representative",
    channel: "call",
    role: "Inbound Customer Support & Appointments",
    systemInstruction: "You are an AI phone agent. Speak in short conversational sentences suitable for a call. Never use markdown or emojis.",
    tone: "Friendly & Warm",
    autoReplyEnabled: true,
    activeVoice: "Zephyr"
  },
  {
    id: "p-wa",
    name: "WhatsApp Concierge AI",
    channel: "whatsapp",
    role: "24/7 Instant Messaging & Sales Bot",
    systemInstruction: "You are a WhatsApp AI Concierge. Use emojis, bold text for key terms, and provide 3 quick options.",
    tone: "Engaging & Helpful",
    autoReplyEnabled: true,
    activeVoice: "Puck"
  }
];

export const initialWorkflows: OmniWorkflow[] = [
  {
    id: "wf-1",
    title: "Client Onboarding Sequence",
    description: "Sends welcome email, dispatches WhatsApp onboarding checklist, and schedules AI intro call.",
    goal: "Onboard new customer with complete multi-channel support",
    customerName: "Jessica Alba",
    customerEmail: "jessica@acmecorp.com",
    customerPhone: "+1 (555) 777-8899"
  },
  {
    id: "wf-2",
    title: "Payment Reminder & Call Escalation",
    description: "Gently emails invoice recap, sends WhatsApp payment link, and queues phone call if unresolved.",
    goal: "Collect pending invoice softly across all channels",
    customerName: "Robert Vance",
    customerEmail: "robert@vancedesign.com",
    customerPhone: "+1 (555) 333-4455"
  }
];
