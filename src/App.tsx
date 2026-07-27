import React, { useState } from "react";
import { ChannelType, EmailMessage, CallLog, WhatsAppContact, AgentPersona, OmniWorkflow } from "./types";
import { initialEmails, initialCallLogs, initialWhatsAppContacts, initialPersonas, initialWorkflows } from "./data/mockData";
import { Navigation } from "./components/Navigation";
import { MailAgent } from "./components/MailAgent";
import { CallAgent } from "./components/CallAgent";
import { WhatsAppAgent } from "./components/WhatsAppAgent";
import { OmniWorkflowHub } from "./components/OmniWorkflowHub";
import { AgentSettings } from "./components/AgentSettings";

export default function App() {
  const [activeTab, setActiveTab] = useState<ChannelType>("mail");

  // Global State
  const [emails, setEmails] = useState<EmailMessage[]>(initialEmails);
  const [callLogs, setCallLogs] = useState<CallLog[]>(initialCallLogs);
  const [contacts, setContacts] = useState<WhatsAppContact[]>(initialWhatsAppContacts);
  const [personas, setPersonas] = useState<AgentPersona[]>(initialPersonas);
  const [workflows, setWorkflows] = useState<OmniWorkflow[]>(initialWorkflows);

  const unreadEmailCount = emails.filter((e) => e.unread).length;
  const unreadWaCount = contacts.reduce((acc, c) => acc + c.unreadCount, 0);

  return (
    <div className="min-h-screen bg-[#0a0c1f] text-slate-100 font-sans relative overflow-x-hidden selection:bg-indigo-500 selection:text-white">
      {/* Ambient Glowing Background Lights */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-600/25 rounded-full blur-[130px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-cyan-500/20 rounded-full blur-[130px]"></div>
        <div className="absolute top-[25%] right-[10%] w-[35%] h-[35%] bg-purple-600/20 rounded-full blur-[110px]"></div>
        <div className="absolute bottom-[20%] left-[5%] w-[30%] h-[30%] bg-teal-500/15 rounded-full blur-[100px]"></div>
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Navigation Header */}
        <Navigation
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          unreadEmailCount={unreadEmailCount}
          unreadWaCount={unreadWaCount}
        />

        {/* Main Content View by Channel */}
        <main className="flex-1 py-4 pb-12">
          {activeTab === "mail" && <MailAgent emails={emails} setEmails={setEmails} />}
          {activeTab === "call" && <CallAgent callLogs={callLogs} setCallLogs={setCallLogs} />}
          {activeTab === "whatsapp" && (
            <WhatsAppAgent contacts={contacts} setContacts={setContacts} />
          )}
          {activeTab === "omni" && (
            <OmniWorkflowHub workflows={workflows} setWorkflows={setWorkflows} />
          )}
          {activeTab === "settings" && (
            <AgentSettings personas={personas} setPersonas={setPersonas} />
          )}
        </main>

        {/* Persistent Frosted Glass Footer */}
        <footer className="border-t border-white/10 bg-white/5 backdrop-blur-xl py-4 px-6 text-center text-xs text-slate-400">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"></span>
              <span className="font-semibold text-slate-200">OmniAgent Core</span>
              <span className="text-slate-500">•</span>
              <span className="text-[11px] font-mono text-cyan-400 bg-cyan-400/10 px-2 py-0.5 rounded border border-cyan-400/20">
                Frosted Glass Active
              </span>
            </div>

            <div className="flex items-center gap-4 text-slate-400 text-xs">
              <span className="hover:text-cyan-300 transition">Mail Protocol</span>
              <span>•</span>
              <span className="hover:text-cyan-300 transition">Voice Core</span>
              <span>•</span>
              <span className="hover:text-cyan-300 transition">WhatsApp Sync</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
