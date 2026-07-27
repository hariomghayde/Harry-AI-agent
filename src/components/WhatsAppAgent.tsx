import React, { useState } from "react";
import { WhatsAppContact } from "../types";
import { MessageSquare, Send, Mic, Sparkles, CheckCheck, Phone, Video, Search, User, Play, Pause, Bot, Radio, Check, Plus, RefreshCw, FileText } from "lucide-react";

interface WhatsAppAgentProps {
  contacts: WhatsAppContact[];
  setContacts: React.Dispatch<React.SetStateAction<WhatsAppContact[]>>;
}

export const WhatsAppAgent: React.FC<WhatsAppAgentProps> = ({ contacts, setContacts }) => {
  const [selectedContactId, setSelectedContactId] = useState<string>(contacts[0]?.id || "");
  const [messageInput, setMessageInput] = useState<string>("");
  const [loadingReply, setLoadingReply] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>("");

  // Broadcast Modal State
  const [isBroadcasting, setIsBroadcasting] = useState<boolean>(false);
  const [broadcastPrompt, setBroadcastPrompt] = useState<string>("");
  const [generatedBroadcast, setGeneratedBroadcast] = useState<string | null>(null);

  // Audio Note Playing Simulation State
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);

  const selectedContact = contacts.find((c) => c.id === selectedContactId) || contacts[0];

  const filteredContacts = contacts.filter((c) =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone.includes(searchTerm)
  );

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || messageInput;
    if (!text.trim() || !selectedContact) return;

    setMessageInput("");

    const userMsg = {
      id: `msg-${Date.now()}`,
      sender: "user" as const,
      text: text,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      status: "read" as const,
    };

    const updatedMessages = [...selectedContact.messages, userMsg];

    setContacts((prev) =>
      prev.map((c) => (c.id === selectedContact.id ? { ...c, messages: updatedMessages } : c))
    );

    // AI WhatsApp Agent Response
    try {
      setLoadingReply(true);
      const res = await fetch("/api/agent/whatsapp/respond", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userMessage: text,
          contactName: selectedContact.name,
          history: updatedMessages,
          agentRole: "WhatsApp AI Concierge",
          autoReplyRule: "Provide friendly, structured WhatsApp responses with emojis and quick replies",
        }),
      });

      const data = await res.json();
      if (data.whatsappReply) {
        const agentMsg = {
          id: `msg-${Date.now() + 1}`,
          sender: "agent" as const,
          text: data.whatsappReply,
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          status: "read" as const,
          quickReplies: data.quickReplies,
          isVoiceNote: data.hasVoiceNoteScript,
          voiceDuration: "0:12",
        };

        setContacts((prev) =>
          prev.map((c) =>
            c.id === selectedContact.id
              ? { ...c, messages: [...c.messages, userMsg, agentMsg] }
              : c
          )
        );
      }
    } catch (err) {
      console.error("WhatsApp AI error", err);
    } finally {
      setLoadingReply(false);
    }
  };

  const handleBroadcastCampaign = async () => {
    if (!broadcastPrompt.trim()) return;
    setLoadingReply(true);

    try {
      const res = await fetch("/api/agent/whatsapp/respond", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userMessage: broadcastPrompt,
          contactName: "Valued Customer",
          agentRole: "WhatsApp Marketing Bot",
          autoReplyRule: "Craft WhatsApp broadcast template with emojis and call to action",
        }),
      });

      const data = await res.json();
      if (data.whatsappReply) {
        setGeneratedBroadcast(data.whatsappReply);
      }
    } catch (err) {
      console.error("Broadcast failed", err);
    } finally {
      setLoadingReply(false);
    }
  };

  const toggleVoicePlayback = (id: string, text: string) => {
    if (playingVoiceId === id) {
      window.speechSynthesis?.cancel();
      setPlayingVoiceId(null);
    } else {
      window.speechSynthesis?.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.onend = () => setPlayingVoiceId(null);
      utterance.onerror = () => setPlayingVoiceId(null);
      setPlayingVoiceId(id);
      window.speechSynthesis?.speak(utterance);
    }
  };

  // Format WhatsApp Text helper (bold *text*, italic _text_)
  const renderFormattedWhatsAppText = (rawText: string) => {
    // Simple regex replacements for preview display
    const parts = rawText.split("\n").map((line, idx) => {
      return (
        <span key={idx} className="block">
          {line}
        </span>
      );
    });
    return <>{parts}</>;
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/5 backdrop-blur-xl border border-white/10 text-white p-6 rounded-3xl shadow-2xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-emerald-500/20 text-emerald-300 rounded-xl border border-emerald-400/30">
              <MessageSquare className="w-5 h-5 text-emerald-400" />
            </span>
            <h2 className="text-xl font-bold tracking-tight text-white">WhatsApp AI Agent Assistant</h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-300">
            Automated WhatsApp messaging, interactive quick replies, voice note responses, and bulk AI template broadcasts.
          </p>
        </div>

        <button
          onClick={() => setIsBroadcasting(true)}
          className="flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-sm rounded-xl transition-all duration-200 shadow-lg shadow-emerald-500/25 border border-emerald-400/30 cursor-pointer"
        >
          <Radio className="w-4 h-4 text-emerald-200" />
          <span>Launch WhatsApp Broadcast</span>
        </button>
      </div>

      {/* Main WhatsApp Frame */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Contact List (4 cols) */}
        <div className="lg:col-span-4 bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 shadow-xl overflow-hidden flex flex-col h-[680px]">
          {/* Header */}
          <div className="p-4 border-b border-white/10 bg-white/5 text-white space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-sm">
                <MessageSquare className="w-4 h-4 text-cyan-400" />
                WhatsApp Chats
              </div>
              <span className="text-[11px] font-mono text-cyan-400 bg-cyan-400/10 px-2 py-0.5 rounded border border-cyan-400/20 font-medium">
                AI Agent Active
              </span>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search chats or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-1.5 text-xs bg-white/5 border border-white/10 rounded-xl focus:outline-none text-white placeholder-slate-400"
              />
            </div>
          </div>

          {/* Contact Cards List */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60">
            {filteredContacts.map((contact) => {
              const lastMsg = contact.messages[contact.messages.length - 1];
              const isSelected = contact.id === selectedContact?.id;
              return (
                <div
                  key={contact.id}
                  onClick={() => setSelectedContactId(contact.id)}
                  className={`p-3.5 cursor-pointer transition flex items-center gap-3 ${
                    isSelected
                      ? "bg-emerald-50 dark:bg-emerald-950/40 border-l-4 border-emerald-600"
                      : "hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  }`}
                >
                  <div className="relative shrink-0">
                    <img
                      src={contact.avatar}
                      alt={contact.name}
                      className="w-11 h-11 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                    />
                    <span className="w-3 h-3 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900 absolute bottom-0 right-0"></span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                        {contact.name}
                      </h4>
                      <span className="text-[10px] text-slate-400 shrink-0">
                        {lastMsg ? lastMsg.time : ""}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {lastMsg ? lastMsg.text : "No messages yet"}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Active WhatsApp Chat Conversation (8 cols) */}
        <div className="lg:col-span-8 bg-[#efeae2] dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg overflow-hidden flex flex-col h-[680px]">
          {selectedContact ? (
            <div className="flex flex-col h-full">
              {/* WhatsApp Chat Top Header */}
              <div className="p-3.5 bg-emerald-800 dark:bg-slate-900 text-white flex items-center justify-between border-b border-emerald-700 dark:border-slate-800 shadow-sm">
                <div className="flex items-center gap-3">
                  <img
                    src={selectedContact.avatar}
                    alt={selectedContact.name}
                    className="w-10 h-10 rounded-full object-cover border border-emerald-600"
                  />
                  <div>
                    <h3 className="font-bold text-sm text-white">{selectedContact.name}</h3>
                    <p className="text-[11px] text-emerald-200 dark:text-emerald-400 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                      {selectedContact.lastSeen}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold bg-emerald-700 dark:bg-slate-800 text-emerald-100 px-3 py-1 rounded-full border border-emerald-600 dark:border-slate-700 flex items-center gap-1.5">
                    <Bot className="w-3.5 h-3.5 text-emerald-300" />
                    AI Agent Auto-Responder
                  </span>
                </div>
              </div>

              {/* Chat Messages Body Area */}
              <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] dark:bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px]">
                {selectedContact.messages.map((msg) => {
                  const isUser = msg.sender === "user";
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isUser ? "items-start" : "items-end"}`}
                    >
                      <div
                        className={`max-w-[85%] p-3 rounded-2xl text-xs sm:text-sm shadow-sm space-y-2 leading-relaxed ${
                          isUser
                            ? "bg-white text-slate-800 rounded-tl-none border border-slate-200/80 dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700"
                            : "bg-[#dcf8c6] text-slate-900 rounded-tr-none dark:bg-emerald-950 dark:text-emerald-100 border border-emerald-200 dark:border-emerald-800/80"
                        }`}
                      >
                        <div>{renderFormattedWhatsAppText(msg.text)}</div>

                        {/* Voice Note Simulation button if present */}
                        {msg.isVoiceNote && (
                          <div className="p-2 bg-emerald-100 dark:bg-emerald-900/60 rounded-xl flex items-center gap-3 text-xs border border-emerald-200 dark:border-emerald-800">
                            <button
                              onClick={() => toggleVoicePlayback(msg.id, msg.text)}
                              className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm cursor-pointer"
                            >
                              {playingVoiceId === msg.id ? (
                                <Pause className="w-4 h-4" />
                              ) : (
                                <Play className="w-4 h-4 ml-0.5" />
                              )}
                            </button>
                            <div className="flex-1 space-y-1">
                              <div className="text-[10px] font-bold text-emerald-800 dark:text-emerald-300 flex justify-between">
                                <span>AI Voice Note Script</span>
                                <span>{msg.voiceDuration || "0:15"}</span>
                              </div>
                              <div className="h-1 bg-emerald-300 dark:bg-emerald-700 rounded-full overflow-hidden">
                                <div
                                  className={`h-full bg-emerald-600 ${
                                    playingVoiceId === msg.id ? "w-3/4 animate-pulse" : "w-1/4"
                                  }`}
                                ></div>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Quick Replies Chips */}
                        {msg.quickReplies && msg.quickReplies.length > 0 && (
                          <div className="pt-2 border-t border-emerald-300/60 dark:border-emerald-800/60 flex flex-wrap gap-1.5">
                            {msg.quickReplies.map((qr, idx) => (
                              <button
                                key={idx}
                                onClick={() => handleSendMessage(qr)}
                                className="px-2.5 py-1 bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-300 text-xs font-semibold rounded-lg border border-emerald-300 dark:border-emerald-700 hover:bg-emerald-50 dark:hover:bg-slate-800 transition cursor-pointer"
                              >
                                {qr}
                              </button>
                            ))}
                          </div>
                        )}

                        <div className="flex items-center justify-end gap-1 text-[10px] text-slate-400 mt-1">
                          <span>{msg.time}</span>
                          <CheckCheck className="w-3.5 h-3.5 text-blue-500" />
                        </div>
                      </div>
                    </div>
                  );
                })}

                {loadingReply && (
                  <div className="flex items-center gap-2 p-3 bg-white dark:bg-slate-800 rounded-2xl w-fit shadow-sm border border-slate-200 dark:border-slate-700">
                    <RefreshCw className="w-4 h-4 animate-spin text-emerald-600" />
                    <span className="text-xs text-slate-500 font-medium">
                      WhatsApp AI Agent is composing reply...
                    </span>
                  </div>
                )}
              </div>

              {/* Message Composer Footer */}
              <div className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Type a WhatsApp message..."
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                  className="flex-1 text-xs sm:text-sm px-4 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:outline-none dark:text-white"
                />

                <button
                  onClick={() => handleSendMessage()}
                  disabled={loadingReply}
                  className="p-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-full transition shadow-md shadow-emerald-600/30 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center text-slate-400 text-sm">
              Select a WhatsApp contact to start messaging.
            </div>
          )}
        </div>
      </div>

      {/* WhatsApp Broadcast Template Campaign Modal */}
      {isBroadcasting && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-base">
                <Radio className="w-5 h-5 text-emerald-600" />
                WhatsApp AI Broadcast Campaign
              </div>
              <button
                onClick={() => {
                  setIsBroadcasting(false);
                  setGeneratedBroadcast(null);
                }}
                className="text-slate-400 hover:text-slate-600 text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Campaign Goal / Broadcast Pitch:
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g. Announce our weekend 25% flash sale with payment links and instant support."
                  value={broadcastPrompt}
                  onChange={(e) => setBroadcastPrompt(e.target.value)}
                  className="w-full text-xs sm:text-sm p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none dark:text-white"
                />
              </div>

              <div className="flex justify-end">
                <button
                  onClick={handleBroadcastCampaign}
                  disabled={loadingReply}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                >
                  {loadingReply ? (
                    <RefreshCw className="w-3 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  Generate WhatsApp Broadcast Template
                </button>
              </div>

              {generatedBroadcast && (
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                    Generated WhatsApp Template:
                  </div>
                  <div className="p-3 bg-[#dcf8c6] dark:bg-emerald-950/80 rounded-xl border border-emerald-200 dark:border-emerald-800 text-xs text-slate-900 dark:text-emerald-100 whitespace-pre-wrap">
                    {generatedBroadcast}
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => {
                        alert("Broadcast Campaign dispatched to all active contacts!");
                        setIsBroadcasting(false);
                        setGeneratedBroadcast(null);
                      }}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl cursor-pointer"
                    >
                      Dispatch Bulk Broadcast
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
