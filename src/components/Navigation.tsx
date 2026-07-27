import React from "react";
import { Mail, PhoneCall, MessageSquare, Cpu, Settings, Sparkles, Bot } from "lucide-react";
import { ChannelType } from "../types";

interface NavigationProps {
  activeTab: ChannelType;
  setActiveTab: (tab: ChannelType) => void;
  unreadEmailCount: number;
  unreadWaCount: number;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  setActiveTab,
  unreadEmailCount,
  unreadWaCount,
}) => {
  const tabs = [
    {
      id: "mail" as ChannelType,
      label: "Mail Agent",
      icon: Mail,
      badge: unreadEmailCount > 0 ? unreadEmailCount : null,
      color: "text-blue-600 bg-blue-50 dark:bg-blue-950/40 dark:text-blue-400",
      activeBg: "bg-blue-600 text-white shadow-sm shadow-blue-500/30",
    },
    {
      id: "call" as ChannelType,
      label: "Voice Call Agent",
      icon: PhoneCall,
      badge: "LIVE",
      color: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-400",
      activeBg: "bg-emerald-600 text-white shadow-sm shadow-emerald-500/30",
    },
    {
      id: "whatsapp" as ChannelType,
      label: "WhatsApp Agent",
      icon: MessageSquare,
      badge: unreadWaCount > 0 ? unreadWaCount : null,
      color: "text-green-600 bg-green-50 dark:bg-green-950/40 dark:text-green-400",
      activeBg: "bg-emerald-700 text-white shadow-sm shadow-emerald-600/30",
    },
    {
      id: "omni" as ChannelType,
      label: "Omni Workflow",
      icon: Cpu,
      badge: "AI",
      color: "text-purple-600 bg-purple-50 dark:bg-purple-950/40 dark:text-purple-400",
      activeBg: "bg-purple-600 text-white shadow-sm shadow-purple-500/30",
    },
    {
      id: "settings" as ChannelType,
      label: "Agent Settings",
      icon: Settings,
      badge: null,
      color: "text-gray-600 bg-gray-50 dark:bg-gray-800 dark:text-gray-300",
      activeBg: "bg-slate-800 text-white shadow-sm",
    },
  ];

  return (
    <header className="sticky top-0 z-40 px-4 pt-3 pb-1">
      <div className="max-w-7xl mx-auto bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3 shadow-2xl shadow-indigo-950/50">
        {/* Brand Logo & Status */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-tr from-indigo-500 to-cyan-400 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/20 shrink-0">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-lg text-white tracking-tight flex items-center gap-2">
                  Nexus AI Core
                </h1>
                <span className="text-[10px] font-mono text-cyan-400 bg-cyan-400/10 px-2 py-0.5 rounded-full border border-cyan-400/20 font-semibold">
                  AUTONOMOUS MODE
                </span>
              </div>
              <p className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                <span className="w-2 h-2 bg-green-500 rounded-full shadow-[0_0_8px_rgba(34,197,94,0.6)]"></span>
                Omni-Channel Voice, Mail & WhatsApp Sync
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <span className="text-xs font-mono text-cyan-400 bg-cyan-400/10 px-2.5 py-1 rounded-full border border-cyan-400/20 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              Gemini 3.6
            </span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 whitespace-nowrap cursor-pointer ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/25 border border-indigo-400/30"
                    : "text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/5"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-cyan-300" : "text-slate-400"}`} />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span
                    className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-full ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-cyan-400/10 text-cyan-300 border border-cyan-400/20"
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Status Badge */}
        <div className="hidden lg:flex items-center gap-2">
          <span className="text-xs font-medium text-slate-300 bg-white/5 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            Gemini Flash Engine
          </span>
        </div>
      </div>
    </header>
  );
};
