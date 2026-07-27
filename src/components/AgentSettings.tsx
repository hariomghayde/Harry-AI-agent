import React, { useState } from "react";
import { AgentPersona } from "../types";
import { Settings, Bot, Mail, Phone, MessageSquare, Check, Sparkles, Shield, Sliders } from "lucide-react";

interface AgentSettingsProps {
  personas: AgentPersona[];
  setPersonas: React.Dispatch<React.SetStateAction<AgentPersona[]>>;
}

export const AgentSettings: React.FC<AgentSettingsProps> = ({
  personas,
  setPersonas,
}) => {
  const [selectedPersonaId, setSelectedPersonaId] = useState<string>(personas[0]?.id || "");
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  const selectedPersona = personas.find((p) => p.id === selectedPersonaId) || personas[0];

  const handleUpdatePersona = (field: keyof AgentPersona, value: any) => {
    setPersonas((prev) =>
      prev.map((p) => (p.id === selectedPersona.id ? { ...p, [field]: value } : p))
    );
  };

  const handleSave = () => {
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/5 backdrop-blur-xl border border-white/10 text-white p-6 rounded-3xl shadow-2xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-indigo-500/20 text-indigo-300 rounded-xl border border-indigo-400/30">
              <Settings className="w-5 h-5 text-cyan-400" />
            </span>
            <h2 className="text-xl font-bold tracking-tight text-white">AI Agent System Settings & Personas</h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-300">
            Configure system instructions, voice preferences, and auto-response behaviors across Mail, Call, and WhatsApp agents.
          </p>
        </div>

        <button
          onClick={handleSave}
          className="flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm rounded-xl transition-all duration-200 shadow-lg shadow-indigo-500/25 border border-indigo-400/30 cursor-pointer"
        >
          {savedSuccess ? <Check className="w-4 h-4 text-emerald-300" /> : <Sliders className="w-4 h-4 text-cyan-300" />}
          <span>{savedSuccess ? "Settings Saved!" : "Save Configuration"}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Persona List (4 cols) */}
        <div className="lg:col-span-4 bg-white/5 backdrop-blur-xl p-5 rounded-3xl border border-white/10 shadow-xl space-y-3">
          <h3 className="font-bold text-sm text-white flex items-center gap-2">
            <Bot className="w-4 h-4 text-cyan-400" />
            Active Channel Personas
          </h3>

          <div className="space-y-2">
            {personas.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedPersonaId(p.id)}
                className={`w-full text-left p-3.5 rounded-2xl border transition space-y-1 cursor-pointer ${
                  p.id === selectedPersona?.id
                    ? "bg-indigo-600/20 border-indigo-400 text-white shadow-md"
                    : "bg-white/5 border-white/10 hover:bg-white/10 text-slate-300"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs sm:text-sm text-white">
                    {p.name}
                  </span>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-cyan-400/10 text-cyan-300 border border-cyan-400/20 uppercase">
                    {p.channel}
                  </span>
                </div>
                <p className="text-xs text-slate-400">{p.role}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Right Column: Persona Detail & System Rules (8 cols) */}
        <div className="lg:col-span-8 bg-white/5 backdrop-blur-xl p-6 rounded-3xl border border-white/10 shadow-xl space-y-6">
          {selectedPersona && (
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <h3 className="font-bold text-base text-white">
                    {selectedPersona.name} Settings
                  </h3>
                  <p className="text-xs text-slate-400">Channel: {selectedPersona.channel.toUpperCase()}</p>
                </div>

                <div className="flex items-center gap-2">
                  <label className="text-xs font-semibold text-slate-300">
                    Auto-Responder:
                  </label>
                  <input
                    type="checkbox"
                    checked={selectedPersona.autoReplyEnabled}
                    onChange={(e) => handleUpdatePersona("autoReplyEnabled", e.target.checked)}
                    className="w-4 h-4 text-cyan-400 rounded focus:ring-cyan-400 cursor-pointer accent-cyan-400"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Persona Name:
                  </label>
                  <input
                    type="text"
                    value={selectedPersona.name}
                    onChange={(e) => handleUpdatePersona("name", e.target.value)}
                    className="w-full text-xs sm:text-sm p-2.5 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-cyan-400/60"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Role Description:
                  </label>
                  <input
                    type="text"
                    value={selectedPersona.role}
                    onChange={(e) => handleUpdatePersona("role", e.target.value)}
                    className="w-full text-xs sm:text-sm p-2.5 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-cyan-400/60"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    System Instructions for Gemini Agent:
                  </label>
                  <textarea
                    rows={4}
                    value={selectedPersona.systemInstruction}
                    onChange={(e) => handleUpdatePersona("systemInstruction", e.target.value)}
                    className="w-full text-xs sm:text-sm p-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-cyan-400/60 font-sans"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-300 block mb-1">
                      Response Tone:
                    </label>
                    <input
                      type="text"
                      value={selectedPersona.tone}
                      onChange={(e) => handleUpdatePersona("tone", e.target.value)}
                      className="w-full text-xs sm:text-sm p-2.5 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-cyan-400/60"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-300 block mb-1">
                      Preferred TTS Voice:
                    </label>
                    <select
                      value={selectedPersona.activeVoice}
                      onChange={(e) => handleUpdatePersona("activeVoice", e.target.value)}
                      className="w-full text-xs sm:text-sm p-2.5 bg-slate-900 border border-white/15 rounded-xl text-white focus:outline-none"
                    >
                      <option value="Kore">Kore (Warm Female Voice)</option>
                      <option value="Zephyr">Zephyr (Balanced Professional)</option>
                      <option value="Puck">Puck (Friendly Male)</option>
                      <option value="Charon">Charon (Deep Executive)</option>
                      <option value="Fenrir">Fenrir (Authoritative)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Status Info Box */}
              <div className="p-4 bg-white/5 rounded-2xl border border-white/10 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-slate-300">
                  <Shield className="w-4 h-4 text-cyan-400" />
                  <span>Gemini 3.6 Flash Server Engine active. Server-side API Proxy enabled.</span>
                </div>
                <span className="font-bold font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">Connected</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
