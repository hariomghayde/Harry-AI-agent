import React, { useState } from "react";
import { EmailMessage } from "../types";
import { Mail, Send, Sparkles, AlertCircle, CheckCircle2, Clock, Filter, Search, Copy, Check, RefreshCw, PenTool, FileText, ArrowRight } from "lucide-react";

interface MailAgentProps {
  emails: EmailMessage[];
  setEmails: React.Dispatch<React.SetStateAction<EmailMessage[]>>;
}

export const MailAgent: React.FC<MailAgentProps> = ({ emails, setEmails }) => {
  const [selectedId, setSelectedId] = useState<string>(emails[0]?.id || "");
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>("All");
  const [searchTerm, setSearchTerm] = useState("");
  
  // AI Operations State
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [selectedTone, setSelectedTone] = useState<string>("Professional");
  const [customPrompt, setCustomPrompt] = useState("");
  const [copied, setCopied] = useState(false);

  // New Email Composer Modal
  const [isComposing, setIsComposing] = useState(false);
  const [composePrompt, setComposePrompt] = useState("");
  const [composeSubject, setComposeSubject] = useState("");
  const [generatedCompose, setGeneratedCompose] = useState<{ subject: string; emailBody: string } | null>(null);

  const selectedEmail = emails.find((e) => e.id === selectedId) || emails[0];

  const filteredEmails = emails.filter((email) => {
    const matchesCategory = activeCategoryFilter === "All" || email.category === activeCategoryFilter;
    const matchesSearch =
      email.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      email.sender.toLowerCase().includes(searchTerm.toLowerCase()) ||
      email.snippet.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleSelectEmail = (email: EmailMessage) => {
    setSelectedId(email.id);
    if (email.unread) {
      setEmails((prev) =>
        prev.map((e) => (e.id === email.id ? { ...e, unread: false } : e))
      );
    }
  };

  const handleGenerateReply = async () => {
    if (!selectedEmail) return;
    setLoadingAction("reply");

    try {
      const res = await fetch("/api/agent/mail/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reply",
          emailContent: selectedEmail.body,
          subject: selectedEmail.subject,
          sender: selectedEmail.sender,
          tone: selectedTone,
          userPrompt: customPrompt || "Acknowledge points and provide helpful response",
        }),
      });

      const data = await res.json();
      if (data.reply) {
        setEmails((prev) =>
          prev.map((e) =>
            e.id === selectedEmail.id
              ? {
                  ...e,
                  replyDraft: data.reply,
                  aiActionItems: data.suggestedActions || e.aiActionItems,
                }
              : e
          )
        );
      }
    } catch (err) {
      console.error("Failed to generate AI email reply", err);
    } finally {
      setLoadingAction(null);
    }
  };

  const handleSummarize = async () => {
    if (!selectedEmail) return;
    setLoadingAction("summarize");

    try {
      const res = await fetch("/api/agent/mail/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "summarize",
          emailContent: selectedEmail.body,
          subject: selectedEmail.subject,
          sender: selectedEmail.sender,
        }),
      });

      const data = await res.json();
      if (data.summary) {
        setEmails((prev) =>
          prev.map((e) =>
            e.id === selectedEmail.id
              ? {
                  ...e,
                  aiSummary: data.summary,
                  aiActionItems: data.actionItems || data.keyPoints,
                }
              : e
          )
        );
      }
    } catch (err) {
      console.error("Failed to generate summary", err);
    } finally {
      setLoadingAction(null);
    }
  };

  const handleComposeOutreach = async () => {
    if (!composePrompt.trim()) return;
    setLoadingAction("compose");

    try {
      const res = await fetch("/api/agent/mail/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "compose",
          userPrompt: composePrompt,
          subject: composeSubject,
          tone: selectedTone,
        }),
      });

      const data = await res.json();
      if (data.emailBody) {
        setGeneratedCompose({
          subject: data.subject || composeSubject,
          emailBody: data.emailBody,
        });
      }
    } catch (err) {
      console.error("Failed to compose outreach", err);
    } finally {
      setLoadingAction(null);
    }
  };

  const handleCopyReply = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Top Banner / Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/5 backdrop-blur-xl border border-white/10 text-white p-6 rounded-3xl shadow-2xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-indigo-500/20 text-indigo-300 rounded-xl border border-indigo-400/30">
              <Mail className="w-5 h-5 text-cyan-400" />
            </span>
            <h2 className="text-xl font-bold tracking-tight text-white">AI Mail Protocol</h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-300">
            Autonomous inbox triage, AI drafting, sentiment detection, and executive summaries.
          </p>
        </div>

        <button
          onClick={() => setIsComposing(true)}
          className="flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm rounded-xl transition-all duration-200 shadow-lg shadow-indigo-500/25 border border-indigo-400/30 cursor-pointer"
        >
          <PenTool className="w-4 h-4 text-cyan-300" />
          <span>Compose AI Email</span>
        </button>
      </div>

      {/* Main Mail Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Email List (5 cols) */}
        <div className="lg:col-span-5 bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 shadow-xl overflow-hidden flex flex-col h-[700px]">
          {/* Header & Filters */}
          <div className="p-4 border-b border-white/10 space-y-3 bg-white/5">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Search emails, senders..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-cyan-400/60 text-white placeholder-slate-400"
              />
            </div>

            {/* Category Filter Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {["All", "Urgent", "Action Required", "FYI", "Promotions"].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategoryFilter(cat)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                    activeCategoryFilter === cat
                      ? "bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 shadow-sm"
                      : "bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Email Item Cards List */}
          <div className="flex-1 overflow-y-auto divide-y divide-white/5">
            {filteredEmails.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-sm">
                No emails match your filter.
              </div>
            ) : (
              filteredEmails.map((email) => {
                const isSelected = email.id === selectedEmail?.id;
                return (
                  <div
                    key={email.id}
                    onClick={() => handleSelectEmail(email)}
                    className={`p-4 cursor-pointer transition-all duration-150 relative ${
                      isSelected
                        ? "bg-indigo-600/20 border-l-4 border-indigo-400"
                        : "hover:bg-white/5"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2">
                        <img
                          src={email.avatar}
                          alt={email.sender}
                          className="w-7 h-7 rounded-full object-cover border border-white/20"
                        />
                        <span
                          className={`text-xs sm:text-sm font-semibold truncate ${
                            email.unread ? "text-white font-bold" : "text-slate-300"
                          }`}
                        >
                          {email.sender}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400 shrink-0">{email.date}</span>
                    </div>

                    <h4
                      className={`text-xs sm:text-sm mb-1 truncate ${
                        email.unread ? "font-bold text-white" : "font-medium text-slate-300"
                      }`}
                    >
                      {email.subject}
                    </h4>

                    <p className="text-xs text-slate-400 line-clamp-2 mb-2">
                      {email.snippet}
                    </p>

                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md ${
                          email.category === "Urgent"
                            ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                            : email.category === "Action Required"
                            ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                            : "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
                        }`}
                      >
                        {email.category}
                      </span>

                      {email.replyDraft && (
                        <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/20 px-1.5 py-0.5 rounded border border-emerald-500/30 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Draft Ready
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Selected Email Detail & AI Assistant Panel (7 cols) */}
        <div className="lg:col-span-7 bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 shadow-xl overflow-hidden flex flex-col h-[700px]">
          {selectedEmail ? (
            <div className="flex flex-col h-full overflow-y-auto">
              {/* Email Detail Top Section */}
              <div className="p-6 border-b border-white/10 space-y-4 bg-white/5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span
                      className={`text-xs font-mono font-semibold px-2.5 py-1 rounded-md inline-block mb-2 ${
                        selectedEmail.category === "Urgent"
                          ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                          : "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
                      }`}
                    >
                      {selectedEmail.category}
                    </span>
                    <h3 className="text-lg font-bold text-white leading-snug">
                      {selectedEmail.subject}
                    </h3>
                  </div>
                  <span className="text-xs text-slate-400 shrink-0">{selectedEmail.date}</span>
                </div>

                <div className="flex items-center gap-3">
                  <img
                    src={selectedEmail.avatar}
                    alt={selectedEmail.sender}
                    className="w-10 h-10 rounded-full object-cover border border-white/20"
                  />
                  <div>
                    <div className="font-semibold text-sm text-white">
                      {selectedEmail.sender}
                    </div>
                    <div className="text-xs text-slate-400">
                      {selectedEmail.email}
                    </div>
                  </div>
                </div>

                {/* Email Content Body */}
                <div className="bg-white/5 p-4 rounded-2xl border border-white/10 text-xs sm:text-sm text-slate-200 whitespace-pre-wrap leading-relaxed shadow-inner">
                  {selectedEmail.body}
                </div>
              </div>

              {/* AI Agent Toolbar & Actions Panel */}
              <div className="p-6 space-y-6 flex-1 bg-white/5">
                {/* Action Buttons Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-cyan-400 animate-pulse" />
                    <h4 className="font-bold text-sm text-white">
                      AI Mail Assistant
                    </h4>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Tone Selector */}
                    <label className="text-xs font-medium text-slate-400">Tone:</label>
                    <select
                      value={selectedTone}
                      onChange={(e) => setSelectedTone(e.target.value)}
                      className="text-xs font-semibold bg-slate-900/80 border border-white/15 rounded-xl px-2.5 py-1.5 text-slate-200 focus:outline-none"
                    >
                      <option value="Professional">Professional</option>
                      <option value="Empathetic">Empathetic & Warm</option>
                      <option value="Urgent">Direct & Urgent</option>
                      <option value="Concise">Concise Bulleted</option>
                    </select>

                    <button
                      onClick={handleSummarize}
                      disabled={loadingAction === "summarize"}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/20 text-slate-200 border border-white/10 rounded-xl text-xs font-medium transition cursor-pointer"
                    >
                      {loadingAction === "summarize" ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <FileText className="w-3.5 h-3.5 text-cyan-400" />
                      )}
                      Summarize
                    </button>
                  </div>
                </div>

                {/* Custom Prompt Input & AI Reply Trigger */}
                <div className="space-y-3">
                  <label className="text-xs font-medium text-slate-300 block">
                    Custom Instructions for AI Draft (Optional):
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g., Accept call tomorrow at 2 PM, confirm 99.9% SLA..."
                      value={customPrompt}
                      onChange={(e) => setCustomPrompt(e.target.value)}
                      className="flex-1 text-xs sm:text-sm px-3.5 py-2 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-cyan-400/60 text-white placeholder-slate-400"
                    />
                    <button
                      onClick={handleGenerateReply}
                      disabled={loadingAction === "reply"}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs sm:text-sm rounded-xl transition flex items-center gap-1.5 shadow-lg shadow-indigo-500/25 border border-indigo-400/30 cursor-pointer"
                    >
                      {loadingAction === "reply" ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 text-cyan-300" />
                          Draft AI Reply
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* AI Summary Display if generated */}
                {selectedEmail.aiSummary && (
                  <div className="p-4 bg-indigo-950/40 rounded-2xl border border-indigo-500/30 space-y-2">
                    <div className="flex items-center gap-2 text-cyan-300 font-bold text-xs">
                      <FileText className="w-4 h-4 text-cyan-400" />
                      AI Executive Summary:
                    </div>
                    <p className="text-xs text-slate-200 leading-relaxed">
                      {selectedEmail.aiSummary}
                    </p>
                    {selectedEmail.aiActionItems && selectedEmail.aiActionItems.length > 0 && (
                      <div className="pt-2 border-t border-indigo-800/50">
                        <span className="text-[11px] font-semibold text-cyan-300 block mb-1">
                          Extracted Action Items:
                        </span>
                        <ul className="list-disc list-inside text-xs text-slate-300 space-y-0.5">
                          {selectedEmail.aiActionItems.map((item, i) => (
                            <li key={i}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {/* AI Generated Draft Box */}
                {selectedEmail.replyDraft ? (
                  <div className="p-4 bg-white/5 rounded-2xl border border-cyan-500/30 shadow-lg space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs font-bold text-cyan-300">
                        <Sparkles className="w-4 h-4" />
                        AI Response Draft ({selectedTone} Tone)
                      </div>
                      <button
                        onClick={() => handleCopyReply(selectedEmail.replyDraft!)}
                        className="text-xs text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                      >
                        {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        {copied ? "Copied" : "Copy"}
                      </button>
                    </div>

                    <textarea
                      value={selectedEmail.replyDraft}
                      onChange={(e) => {
                        const val = e.target.value;
                        setEmails((prev) =>
                          prev.map((item) =>
                            item.id === selectedEmail.id ? { ...item, replyDraft: val } : item
                          )
                        );
                      }}
                      rows={6}
                      className="w-full text-xs sm:text-sm p-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none text-slate-100 font-sans"
                    />

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] text-slate-400">
                        Ready to send or edit before dispatching.
                      </span>
                      <button
                        onClick={() => {
                          alert(`Email sent successfully to ${selectedEmail.sender}!`);
                          setEmails((prev) =>
                            prev.map((item) =>
                              item.id === selectedEmail.id ? { ...item, replyDraft: undefined } : item
                            )
                          );
                        }}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs rounded-xl transition flex items-center gap-1.5 shadow-md shadow-emerald-500/20 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        Send Reply
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-8 text-center border-2 border-dashed border-white/10 rounded-2xl">
                    <Sparkles className="w-8 h-8 text-cyan-400 mx-auto mb-2 opacity-60" />
                    <p className="text-xs sm:text-sm text-slate-400">
                      Click <strong>"Draft AI Reply"</strong> above to let Gemini compose a response automatically.
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="p-12 text-center text-slate-400 text-sm">
              Select an email from the left pane to view and process.
            </div>
          )}
        </div>
      </div>

      {/* Compose AI Email Modal */}
      {isComposing && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#0a0c1f] rounded-3xl border border-white/15 shadow-2xl max-w-xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2 text-white font-bold text-base">
                <PenTool className="w-5 h-5 text-cyan-400" />
                Compose AI Email
              </div>
              <button
                onClick={() => {
                  setIsComposing(false);
                  setGeneratedCompose(null);
                }}
                className="text-slate-400 hover:text-white text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Recipient Subject / Topic:
                </label>
                <input
                  type="text"
                  placeholder="e.g. Cold Outreach for AI Automation Platform"
                  value={composeSubject}
                  onChange={(e) => setComposeSubject(e.target.value)}
                  className="w-full text-xs sm:text-sm px-3.5 py-2 bg-white/5 border border-white/10 rounded-xl focus:outline-none text-white placeholder-slate-400"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Describe what you want the AI to write:
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g., Pitch our OmniAgent software to a prospective client, highlighting WhatsApp and voice call automation benefits."
                  value={composePrompt}
                  onChange={(e) => setComposePrompt(e.target.value)}
                  className="w-full text-xs sm:text-sm p-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none text-white placeholder-slate-400"
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <label className="text-xs text-slate-400">Tone:</label>
                  <select
                    value={selectedTone}
                    onChange={(e) => setSelectedTone(e.target.value)}
                    className="text-xs bg-slate-900 border border-white/15 rounded-xl px-2 py-1 text-white"
                  >
                    <option value="Professional">Professional</option>
                    <option value="Persuasive">Persuasive Sales</option>
                    <option value="Friendly">Friendly</option>
                  </select>
                </div>

                <button
                  onClick={handleComposeOutreach}
                  disabled={loadingAction === "compose"}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-md shadow-indigo-500/25"
                >
                  {loadingAction === "compose" ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
                  )}
                  Generate Email Body
                </button>
              </div>

              {generatedCompose && (
                <div className="pt-3 border-t border-white/10 space-y-2">
                  <div className="font-bold text-xs text-slate-200">
                    Subject: {generatedCompose.subject}
                  </div>
                  <textarea
                    rows={6}
                    value={generatedCompose.emailBody}
                    onChange={(e) =>
                      setGeneratedCompose({ ...generatedCompose, emailBody: e.target.value })
                    }
                    className="w-full text-xs p-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none text-white"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => handleCopyReply(generatedCompose.emailBody)}
                      className="px-3 py-1.5 bg-white/10 text-xs font-medium rounded-xl text-white cursor-pointer"
                    >
                      Copy
                    </button>
                    <button
                      onClick={() => {
                        alert("Custom AI Email Sent!");
                        setIsComposing(false);
                        setGeneratedCompose(null);
                      }}
                      className="px-4 py-1.5 bg-emerald-600 text-white text-xs font-medium rounded-xl cursor-pointer"
                    >
                      Dispatch Email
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
