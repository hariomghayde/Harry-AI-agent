import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Helper to initialize Gemini client safely
function getAIClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// ----------------------------------------------------
// 1. MAIL AGENT ENDPOINTS
// ----------------------------------------------------
app.post("/api/agent/mail/process", async (req, res) => {
  try {
    const { action, emailContent, subject, sender, tone = "professional", userPrompt } = req.body;
    const ai = getAIClient();

    if (!ai) {
      // Fallback response if key is missing
      if (action === "reply") {
        return res.json({
          reply: `Hi ${sender || "there"},\n\nThank you for reaching out regarding "${subject || "your email"}". I have received your message and will review the details right away.\n\nBest regards,\nAI Mail Assistant`,
          suggestedActions: ["Schedule Follow-up", "Mark as Resolved", "Forward to Support"],
          category: "Action Required",
          sentiment: "neutral"
        });
      }
      if (action === "summarize") {
        return res.json({
          summary: `Summary of "${subject}": Request received from ${sender}. Needs review and confirmation.`,
          keyPoints: ["Sender requested information", "Follow-up required within 24 hours"],
          actionItems: ["Draft response", "Verify account details"]
        });
      }
      if (action === "compose") {
        return res.json({
          emailBody: `Subject: ${subject || "Follow-up"}\n\nDear recipient,\n\n${userPrompt || "I hope this message finds you well. I am writing to follow up on our recent discussion."}\n\nWarm regards,\nOmniAgent Assistant`,
          subject: subject || "Follow-up Request"
        });
      }
    }

    if (action === "reply") {
      const response = await ai!.models.generateContent({
        model: "gemini-3.6-flash",
        contents: `You are an executive AI Email Agent. Craft a ${tone} email reply.
Subject: ${subject}
From: ${sender}
Original Email: "${emailContent}"
User Guidance/Prompt: "${userPrompt || "Respond politely and address key concerns"}"

Return JSON matching this format:
{
  "reply": "The complete crafted email body",
  "subject": "Re: ${subject}",
  "suggestedActions": ["Action 1", "Action 2"],
  "category": "Urgent" | "Action Required" | "FYI" | "Low Priority",
  "sentiment": "positive" | "neutral" | "concerned" | "urgent"
}`,
        config: {
          responseMimeType: "application/json",
        }
      });

      const parsed = JSON.parse(response.text || "{}");
      return res.json(parsed);
    } else if (action === "summarize") {
      const response = await ai!.models.generateContent({
        model: "gemini-3.6-flash",
        contents: `Analyze and summarize this email thread concisely for an executive dashboard:
Subject: ${subject}
From: ${sender}
Content: "${emailContent}"

Return JSON matching:
{
  "summary": "1-2 sentence executive summary",
  "keyPoints": ["Bullet point 1", "Bullet point 2"],
  "actionItems": ["Action item 1", "Action item 2"],
  "sentiment": "positive" | "neutral" | "negative",
  "urgencyScore": "High" | "Medium" | "Low"
}`,
        config: {
          responseMimeType: "application/json",
        }
      });
      return res.json(JSON.parse(response.text || "{}"));
    } else if (action === "compose") {
      const response = await ai!.models.generateContent({
        model: "gemini-3.6-flash",
        contents: `Compose a complete professional email based on this requirement:
Instruction: "${userPrompt}"
Tone: ${tone}
Desired Subject context: ${subject || "New Message"}

Return JSON matching:
{
  "subject": "Clear engaging subject line",
  "emailBody": "Full email body with proper greeting and sign-off",
  "category": "Outreach" | "Follow-up" | "Announcement" | "Support"
}`,
        config: {
          responseMimeType: "application/json",
        }
      });
      return res.json(JSON.parse(response.text || "{}"));
    }

    res.status(400).json({ error: "Invalid action" });
  } catch (error: any) {
    console.error("Mail Agent Error:", error);
    res.status(500).json({ error: error.message || "Failed to process Mail Agent request" });
  }
});


// ----------------------------------------------------
// 2. VOICE CALL AGENT ENDPOINTS
// ----------------------------------------------------
app.post("/api/agent/call/respond", async (req, res) => {
  try {
    const { userUtterance, history = [], agentPersona = "Customer Service AI", callerName = "Caller", callObjective = "Assist customer and answer questions" } = req.body;
    const ai = getAIClient();

    if (!ai) {
      return res.json({
        agentSpeech: `Hello ${callerName}, thank you for calling. I am your AI Call Assistant. How can I assist you with your request today?`,
        emotion: "friendly",
        detectedIntent: "greeting",
        suggestedNextUtterance: ["I have a question about my booking", "Can I schedule an appointment?", "Speak to a human representative"],
        callStatus: "active",
        actionTriggered: null
      });
    }

    const conversationContext = history
      .map((h: any) => `${h.speaker === "user" ? callerName : agentPersona}: ${h.text}`)
      .join("\n");

    const prompt = `You are an AI Voice Call Agent (${agentPersona}).
Call Objective: ${callObjective}
Caller Name: ${callerName}

Conversation History so far:
${conversationContext}

Caller just said: "${userUtterance}"

Generate a natural, spoken-conversational response as if speaking over a phone call. Keep speech concise, clear, and human-like (1-3 conversational sentences max per turn).

Return JSON matching:
{
  "agentSpeech": "Spoken response text without emojis or markdown tags",
  "emotion": "warm" | "helpful" | "empathetic" | "professional" | "reassuring",
  "detectedIntent": "Brief detected intent",
  "suggestedNextUtterance": ["Option 1", "Option 2", "Option 3"],
  "callStatus": "active" | "completed" | "transferred",
  "actionTriggered": "SCHEDULED_APPOINTMENT" | "SENT_WHATSAPP_CONFIRMATION" | "EMAIL_SUMMARY_QUEUED" | null,
  "actionNote": "Brief note if action triggered, else empty string"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    return res.json(parsed);
  } catch (error: any) {
    console.error("Call Agent Error:", error);
    res.status(500).json({ error: error.message || "Failed to process Call Agent request" });
  }
});

// Post-Call Transcript Summary
app.post("/api/agent/call/summarize", async (req, res) => {
  try {
    const { history = [], callerName = "Caller", agentPersona = "AI Voice Agent" } = req.body;
    const ai = getAIClient();

    if (!ai) {
      return res.json({
        callSummary: `Call with ${callerName} handled by ${agentPersona}. Key queries resolved successfully.`,
        keyTakeaways: ["Caller inquired about services", "Information provided by AI Agent"],
        actionItems: ["Send follow-up WhatsApp message with details", "Log call log to CRM"],
        sentimentScore: "Positive (88/100)"
      });
    }

    const transcript = history
      .map((h: any) => `${h.speaker}: ${h.text}`)
      .join("\n");

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: `Analyze this completed phone call transcript between ${callerName} and AI Agent (${agentPersona}):

Transcript:
${transcript}

Return JSON matching:
{
  "callSummary": "2-sentence structured summary of the call outcome",
  "keyTakeaways": ["Takeaway 1", "Takeaway 2"],
  "actionItems": ["Action 1", "Action 2"],
  "sentimentScore": "Positive (92%)" | "Neutral" | "Needs Followup",
  "recommendedChannel": "WhatsApp" | "Mail" | "No further action required"
}`,
      config: {
        responseMimeType: "application/json"
      }
    });

    return res.json(JSON.parse(response.text || "{}"));
  } catch (error: any) {
    console.error("Call Summary Error:", error);
    res.status(500).json({ error: error.message || "Failed to summarize call" });
  }
});

// ----------------------------------------------------
// 3. WHATSAPP AGENT ENDPOINTS
// ----------------------------------------------------
app.post("/api/agent/whatsapp/respond", async (req, res) => {
  try {
    const { userMessage, contactName = "Client", history = [], agentRole = "WhatsApp Assistant", autoReplyRule = "Helpful customer service" } = req.body;
    const ai = getAIClient();

    if (!ai) {
      return res.json({
        whatsappReply: `Hi *${contactName}*! 👋\n\nThanks for reaching out! I'm your AI WhatsApp Assistant. How can I help you today? \n\n_Type "Menu" for options._`,
        quickReplies: ["View Catalog 🛍️", "Check Order Status 📦", "Talk to Agent 💬"],
        intent: "general_inquiry",
        hasVoiceNoteScript: true,
        voiceNoteScript: `Hi ${contactName}, thanks for messaging us! Let me know what you need help with!`,
        action: "NONE"
      });
    }

    const chatContext = history
      .map((h: any) => `${h.sender === "user" ? contactName : "Agent"}: ${h.text}`)
      .join("\n");

    const prompt = `You are a WhatsApp AI Agent assistant (${agentRole}).
Contact: ${contactName}
Bot Rule/Persona: ${autoReplyRule}

Recent Conversation:
${chatContext}

Contact just sent: "${userMessage}"

Generate a WhatsApp response. Use WhatsApp formatting where appropriate (*bold*, _italic_, ~strikethrough~, \`code\`, emojis).
Include 3 relevant quick reply buttons/chips for the user.
Optionally include a concise voice note script if appropriate for audio message delivery.

Return JSON matching:
{
  "whatsappReply": "Formatted WhatsApp reply text with emojis and formatting",
  "quickReplies": ["Quick reply 1", "Quick reply 2", "Quick reply 3"],
  "intent": "order_inquiry" | "booking" | "support" | "greeting" | "complaint" | "general",
  "voiceNoteScript": "Short natural speech script for a WhatsApp voice note response",
  "suggestedWorkflowAction": "SEND_PAYMENT_LINK" | "SCHEDULE_CALL" | "SEND_EMAIL_QUOTE" | null
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    return res.json(JSON.parse(response.text || "{}"));
  } catch (error: any) {
    console.error("WhatsApp Agent Error:", error);
    res.status(500).json({ error: error.message || "Failed to process WhatsApp request" });
  }
});

// ----------------------------------------------------
// 4. CROSS-CHANNEL OMNI WORKFLOW TRIGGER
// ----------------------------------------------------
app.post("/api/agent/workflow/orchestrate", async (req, res) => {
  try {
    const { goal, customerData } = req.body;
    const ai = getAIClient();

    if (!ai) {
      return res.json({
        plan: "Omni-Channel Execution Strategy",
        emailStep: {
          subject: `Important Update for ${customerData?.name || "Customer"}`,
          body: `Hi ${customerData?.name || "there"},\n\nWe have prepared your requested information. Please check your WhatsApp or join our call for a live walkthrough.`
        },
        whatsappStep: {
          message: `Hi *${customerData?.name || "there"}*! 📱 We've sent you an email summary regarding your request. Need quick answers? Reply here!`
        },
        callStep: {
          script: `Hello ${customerData?.name || "customer"}, this is an automated confirmation call regarding your recent request.`
        },
        executionStatus: "Queued across Email, Call & WhatsApp"
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: `You are an Omni-Channel AI Agent Orchestrator. The user wants to run a cross-channel communication strategy.
Goal: "${goal}"
Customer Info: ${JSON.stringify(customerData || { name: "John Doe", email: "john@example.com", phone: "+123456789" })}

Create a synchronized strategy that generates content across Mail, WhatsApp, and Voice Call.

Return JSON:
{
  "plan": "Concise strategy explanation",
  "emailStep": {
    "subject": "Email Subject",
    "body": "Formatted email body"
  },
  "whatsappStep": {
    "message": "WhatsApp formatted message with emojis and formatting (*bold*)"
  },
  "callStep": {
    "script": "Voice call opening script for phone agent"
  },
  "executionStatus": "Ready for multi-channel dispatch"
}`,
      config: {
        responseMimeType: "application/json"
      }
    });

    return res.json(JSON.parse(response.text || "{}"));
  } catch (error: any) {
    console.error("Orchestration Error:", error);
    res.status(500).json({ error: error.message || "Failed to orchestrate multi-channel agent" });
  }
});

// ----------------------------------------------------
// VITE / STATIC SERVING SETUP
// ----------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
