import React, { useState, useEffect, useRef } from "react";
import { CallLog } from "../types";
import { Phone, PhoneOff, Mic, MicOff, Volume2, Sparkles, User, FileText, CheckCircle2, Play, Clock, Bot, RefreshCw, AlertCircle } from "lucide-react";

interface CallAgentProps {
  callLogs: CallLog[];
  setCallLogs: React.Dispatch<React.SetStateAction<CallLog[]>>;
}

export const CallAgent: React.FC<CallAgentProps> = ({ callLogs, setCallLogs }) => {
  const [activeCall, setActiveCall] = useState<boolean>(false);
  const [selectedPersona, setSelectedPersona] = useState<string>("Customer Support Agent");
  const [callerNameInput, setCallerNameInput] = useState<string>("Alex Rivera");
  const [callObjective, setCallObjective] = useState<string>("Assist customer with inquiry and process request");

  // Call duration counter
  const [callSeconds, setCallSeconds] = useState<number>(0);
  const timerRef = useRef<any>(null);

  // Live Call Conversation State
  const [currentTranscript, setCurrentTranscript] = useState<{ speaker: "user" | "agent"; text: string; timestamp: string }[]>([]);
  const [userInputText, setUserInputText] = useState<string>("");
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isAiSpeaking, setIsAiSpeaking] = useState<boolean>(false);
  const [lastAiAction, setLastAiAction] = useState<string | null>(null);

  // Post Call Summary
  const [selectedLogId, setSelectedLogId] = useState<string>(callLogs[0]?.id || "");
  const [loadingSummary, setLoadingSummary] = useState<boolean>(false);

  const selectedLog = callLogs.find((log) => log.id === selectedLogId) || callLogs[0];

  // Speech Recognition setup if supported
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (activeCall) {
      setCallSeconds(0);
      timerRef.current = setInterval(() => {
        setCallSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [activeCall]);

  const formatCallTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Helper to trigger Text-To-Speech audio
  const speakText = (text: string) => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.onstart = () => setIsAiSpeaking(true);
    utterance.onend = () => setIsAiSpeaking(false);
    utterance.onerror = () => setIsAiSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const handleStartCall = () => {
    setActiveCall(true);
    setCallSeconds(0);
    const initialGreeting = `Hello ${callerNameInput}! Thank you for calling. I am your AI ${selectedPersona}. How can I assist you today?`;
    const timestamp = formatCallTime(0);
    
    const initialTurn = [{ speaker: "agent" as const, text: initialGreeting, timestamp }];
    setCurrentTranscript(initialTurn);
    speakText(initialGreeting);
  };

  const handleEndCall = async () => {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    setActiveCall(false);
    setIsListening(false);

    if (currentTranscript.length > 1) {
      // Save call log
      const newLog: CallLog = {
        id: `call-${Date.now()}`,
        callerName: callerNameInput,
        phone: "+1 (555) 900-1234",
        avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
        time: "Just now",
        duration: formatCallTime(callSeconds),
        type: "inbound",
        persona: selectedPersona,
        transcript: currentTranscript,
      };

      setCallLogs((prev) => [newLog, ...prev]);
      setSelectedLogId(newLog.id);

      // Auto call summary
      try {
        setLoadingSummary(true);
        const res = await fetch("/api/agent/call/summarize", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            history: currentTranscript,
            callerName: callerNameInput,
            agentPersona: selectedPersona,
          }),
        });
        const data = await res.json();
        if (data.callSummary) {
          setCallLogs((prev) =>
            prev.map((log) =>
              log.id === newLog.id
                ? {
                    ...log,
                    summary: data.callSummary,
                    keyTakeaways: data.keyTakeaways,
                    actionItems: data.actionItems,
                  }
                : log
            )
          );
        }
      } catch (e) {
        console.error("Call summary error", e);
      } finally {
        setLoadingSummary(false);
      }
    }
  };

  const handleSendUtterance = async (textToSend?: string) => {
    const utterance = textToSend || userInputText;
    if (!utterance.trim()) return;

    setUserInputText("");
    const timestamp = formatCallTime(callSeconds);

    const updatedTranscript = [
      ...currentTranscript,
      { speaker: "user" as const, text: utterance, timestamp },
    ];
    setCurrentTranscript(updatedTranscript);

    // Request AI response turn
    try {
      setIsAiSpeaking(true);
      const res = await fetch("/api/agent/call/respond", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userUtterance: utterance,
          history: updatedTranscript,
          agentPersona: selectedPersona,
          callerName: callerNameInput,
          callObjective: callObjective,
        }),
      });

      const data = await res.json();
      if (data.agentSpeech) {
        const agentTurn = {
          speaker: "agent" as const,
          text: data.agentSpeech,
          timestamp: formatCallTime(callSeconds + 1),
        };
        setCurrentTranscript((prev) => [...prev, agentTurn]);
        speakText(data.agentSpeech);

        if (data.actionTriggered) {
          setLastAiAction(data.actionTriggered);
        }
      }
    } catch (err) {
      console.error("Failed AI call turn", err);
      setIsAiSpeaking(false);
    }
  };

  // Toggle Web Speech mic if supported
  const toggleMicListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Microphone recognition is not natively available in this browser window. You can type spoken phrases directly into the call box!");
      return;
    }

    if (isListening) {
      if (recognitionRef.current) recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = "en-US";

        recognition.onstart = () => setIsListening(true);
        recognition.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setIsListening(false);
          handleSendUtterance(transcript);
        };
        recognition.onerror = () => setIsListening(false);
        recognition.onend = () => setIsListening(false);

        recognitionRef.current = recognition;
        recognition.start();
      } catch (err) {
        console.error(err);
        setIsListening(false);
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/5 backdrop-blur-xl border border-white/10 text-white p-6 rounded-3xl shadow-2xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-emerald-500/20 text-emerald-300 rounded-xl border border-emerald-400/30">
              <Phone className="w-5 h-5 text-emerald-400" />
            </span>
            <h2 className="text-xl font-bold tracking-tight text-white">AI Voice Call Agent Simulator</h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-300">
            Interactive phone call assistant with live speech synthesis, conversational intelligence, and automated transcript analysis.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {!activeCall ? (
            <button
              onClick={handleStartCall}
              className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm rounded-xl transition shadow-lg shadow-emerald-500/25 border border-emerald-400/30 cursor-pointer"
            >
              <Phone className="w-4 h-4 fill-white" />
              <span>Start Call Simulation</span>
            </button>
          ) : (
            <button
              onClick={handleEndCall}
              className="flex items-center gap-2 px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm rounded-xl transition shadow-lg shadow-rose-600/30 cursor-pointer animate-pulse"
            >
              <PhoneOff className="w-4 h-4" />
              <span>End Call ({formatCallTime(callSeconds)})</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Grid: Call Console (Left 6 cols) & Call Logs / Analytics (Right 6 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Live Call Interface Console */}
        <div className="lg:col-span-6 bg-white/5 backdrop-blur-xl text-white rounded-3xl border border-white/10 shadow-2xl overflow-hidden flex flex-col h-[680px] relative">
          {activeCall ? (
            /* Active Call Screen */
            <div className="flex flex-col h-full">
              {/* Call Top Bar */}
              <div className="p-4 bg-slate-950/80 border-b border-slate-800/80 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
                  Active Voice Session
                </div>
                <div className="text-sm font-mono font-bold text-slate-300">
                  {formatCallTime(callSeconds)}
                </div>
              </div>

              {/* Central Voice Spectrum / Orb */}
              <div className="p-6 text-center bg-gradient-to-b from-slate-950/60 to-slate-900/90 border-b border-slate-800 flex flex-col items-center justify-center space-y-3">
                <div className="relative">
                  {/* Animated pulsating circles */}
                  <div
                    className={`w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 ${
                      isAiSpeaking
                        ? "bg-gradient-to-tr from-emerald-500 via-teal-400 to-indigo-500 scale-110 shadow-lg shadow-emerald-500/50"
                        : "bg-slate-800 border-2 border-emerald-500/50"
                    }`}
                  >
                    <Bot className="w-10 h-10 text-white" />
                  </div>
                  {isAiSpeaking && (
                    <span className="absolute -bottom-2 bg-emerald-500 text-slate-950 text-[10px] font-bold px-2 py-0.5 rounded-full animate-bounce">
                      Speaking...
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="font-bold text-base text-white">{selectedPersona}</h3>
                  <p className="text-xs text-slate-400">Caller: {callerNameInput}</p>
                </div>

                {lastAiAction && (
                  <span className="text-[11px] font-medium text-emerald-400 bg-emerald-950/80 px-3 py-1 rounded-full border border-emerald-800/60 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Action: {lastAiAction}
                  </span>
                )}
              </div>

              {/* Transcript Scroll Area */}
              <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-950/40">
                {currentTranscript.map((turn, index) => (
                  <div
                    key={index}
                    className={`flex flex-col ${
                      turn.speaker === "user" ? "items-end" : "items-start"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400 mb-1">
                      <span>{turn.speaker === "user" ? callerNameInput : selectedPersona}</span>
                      <span>•</span>
                      <span>{turn.timestamp}</span>
                    </div>

                    <div
                      className={`max-w-[85%] p-3 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                        turn.speaker === "user"
                          ? "bg-indigo-600 text-white rounded-br-none"
                          : "bg-slate-800 text-emerald-100 rounded-bl-none border border-slate-700/80"
                      }`}
                    >
                      {turn.text}
                    </div>
                  </div>
                ))}
              </div>

              {/* Call Controls / Spoken Input Bar */}
              <div className="p-4 bg-slate-950 border-t border-slate-800 space-y-3">
                <div className="flex items-center gap-2">
                  <button
                    onClick={toggleMicListening}
                    className={`p-2.5 rounded-xl text-white transition cursor-pointer ${
                      isListening
                        ? "bg-rose-600 animate-pulse"
                        : "bg-slate-800 hover:bg-slate-700 border border-slate-700"
                    }`}
                    title="Microphone input"
                  >
                    {isListening ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5 text-slate-400" />}
                  </button>

                  <input
                    type="text"
                    placeholder={isListening ? "Listening to your voice..." : "Type spoken response (e.g. 'Can I book Friday at 3 PM?')..."}
                    value={userInputText}
                    onChange={(e) => setUserInputText(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSendUtterance()}
                    className="flex-1 text-xs sm:text-sm px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-white placeholder-slate-500"
                  />

                  <button
                    onClick={() => handleSendUtterance()}
                    className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl transition cursor-pointer"
                  >
                    Speak
                  </button>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                    Audio output active
                  </span>
                  <button
                    onClick={handleEndCall}
                    className="text-rose-400 hover:text-rose-300 font-semibold cursor-pointer"
                  >
                    End Call
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Setup & Call Configuration Screen */
            <div className="p-6 space-y-6 overflow-y-auto">
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Bot className="w-5 h-5 text-emerald-400" />
                  Configure AI Call Persona
                </h3>
                <p className="text-xs text-slate-400">
                  Select caller details and persona before initiating the phone session.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    AI Agent Voice Persona:
                  </label>
                  <select
                    value={selectedPersona}
                    onChange={(e) => setSelectedPersona(e.target.value)}
                    className="w-full text-xs sm:text-sm p-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="Customer Support Agent">Customer Support Agent (Friendly & Helpful)</option>
                    <option value="Appointment Scheduler AI">Appointment Scheduler AI (Efficient & Direct)</option>
                    <option value="Technical Sales Rep">Technical Sales Rep (Persuasive & Informative)</option>
                    <option value="Executive Assistant">Executive Assistant (Polite & Precise)</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-300 block mb-1">
                      Caller Name:
                    </label>
                    <input
                      type="text"
                      value={callerNameInput}
                      onChange={(e) => setCallerNameInput(e.target.value)}
                      className="w-full text-xs sm:text-sm p-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-300 block mb-1">
                      Call Goal / Scenario:
                    </label>
                    <input
                      type="text"
                      value={callObjective}
                      onChange={(e) => setCallObjective(e.target.value)}
                      className="w-full text-xs sm:text-sm p-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* Pre-set Quick Scenarios */}
                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-2">
                    Quick Call Scenarios:
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      onClick={() => {
                        setSelectedPersona("Customer Support Agent");
                        setCallObjective("Check order tracking status and offer WhatsApp confirmation");
                        handleStartCall();
                      }}
                      className="p-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-left transition text-xs space-y-1 cursor-pointer"
                    >
                      <div className="font-bold text-emerald-400">Order Inquiry Call</div>
                      <div className="text-[11px] text-slate-400">Order tracking & delivery details</div>
                    </button>

                    <button
                      onClick={() => {
                        setSelectedPersona("Appointment Scheduler AI");
                        setCallObjective("Reschedule consultation appointment to Friday morning");
                        handleStartCall();
                      }}
                      className="p-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-left transition text-xs space-y-1 cursor-pointer"
                    >
                      <div className="font-bold text-teal-400">Appointment Booking</div>
                      <div className="text-[11px] text-slate-400">Reschedule calendar slot</div>
                    </button>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 text-center">
                <button
                  onClick={handleStartCall}
                  className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm rounded-xl transition shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Phone className="w-4 h-4 fill-white" />
                  Launch Live AI Call
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Call History & Gemini Transcript Summarizer (6 cols) */}
        <div className="lg:col-span-6 bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 shadow-xl overflow-hidden flex flex-col h-[680px]">
          {/* Header */}
          <div className="p-4 border-b border-white/10 bg-white/5 flex items-center justify-between">
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-cyan-400" />
              Call History & AI Summaries
            </h3>
            <span className="text-xs font-mono text-cyan-400 bg-cyan-400/10 px-2.5 py-0.5 rounded border border-cyan-400/20">
              {callLogs.length} Sessions Logged
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {selectedLog ? (
              <div className="space-y-4">
                {/* Log Selector Tabs */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                  {callLogs.map((log) => (
                    <button
                      key={log.id}
                      onClick={() => setSelectedLogId(log.id)}
                      className={`p-2.5 rounded-xl text-xs font-medium border text-left transition shrink-0 cursor-pointer ${
                        log.id === selectedLog.id
                          ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-900 dark:text-emerald-300 font-bold"
                          : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span>{log.callerName}</span>
                        <span className="text-[10px] opacity-60">({log.duration})</span>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Selected Log Header */}
                <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200 dark:border-slate-700/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <img
                        src={selectedLog.avatar}
                        alt={selectedLog.callerName}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                      <div>
                        <div className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
                          {selectedLog.callerName}
                        </div>
                        <div className="text-[11px] text-slate-500">{selectedLog.phone}</div>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded">
                        {selectedLog.persona}
                      </span>
                      <div className="text-[10px] text-slate-400 mt-0.5">{selectedLog.time}</div>
                    </div>
                  </div>
                </div>

                {/* AI Executive Summary Card */}
                {selectedLog.summary ? (
                  <div className="p-4 bg-emerald-50/70 dark:bg-emerald-950/30 rounded-xl border border-emerald-200 dark:border-emerald-800/60 space-y-2">
                    <div className="flex items-center gap-2 text-emerald-900 dark:text-emerald-300 font-bold text-xs">
                      <Sparkles className="w-4 h-4 text-emerald-600" />
                      Gemini Post-Call Summary:
                    </div>
                    <p className="text-xs text-emerald-950 dark:text-emerald-200 leading-relaxed">
                      {selectedLog.summary}
                    </p>

                    {selectedLog.keyTakeaways && selectedLog.keyTakeaways.length > 0 && (
                      <div className="pt-2 border-t border-emerald-200/60 dark:border-emerald-800/50">
                        <span className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 block mb-1">
                          Key Takeaways:
                        </span>
                        <ul className="list-disc list-inside text-xs text-emerald-900 dark:text-emerald-200 space-y-0.5">
                          {selectedLog.keyTakeaways.map((takeaway, i) => (
                            <li key={i}>{takeaway}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-4 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 rounded-xl text-xs text-amber-800 dark:text-amber-300 flex items-center justify-between">
                    <span>Summary not generated yet for this session.</span>
                  </div>
                )}

                {/* Call Transcript Timeline */}
                <div className="space-y-2">
                  <h4 className="font-bold text-xs text-slate-700 dark:text-slate-300">
                    Full Call Transcript:
                  </h4>
                  <div className="bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-200 dark:border-slate-700 max-h-60 overflow-y-auto space-y-2">
                    {selectedLog.transcript.map((t, idx) => (
                      <div key={idx} className="text-xs space-y-0.5">
                        <span className="font-semibold text-slate-900 dark:text-slate-200">
                          {t.speaker === "user" ? selectedLog.callerName : selectedLog.persona}:
                        </span>{" "}
                        <span className="text-slate-600 dark:text-slate-300">{t.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center text-slate-400 text-sm">
                No call logs available yet. Start a call simulation above!
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
