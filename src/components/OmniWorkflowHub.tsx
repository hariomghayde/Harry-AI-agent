import React, { useState } from "react";
import { OmniWorkflow } from "../types";
import { Cpu, Mail, Phone, MessageSquare, Sparkles, ArrowRight, Play, CheckCircle2, RefreshCw, Zap } from "lucide-react";

interface OmniWorkflowHubProps {
  workflows: OmniWorkflow[];
  setWorkflows: React.Dispatch<React.SetStateAction<OmniWorkflow[]>>;
}

export const OmniWorkflowHub: React.FC<OmniWorkflowHubProps> = ({
  workflows,
  setWorkflows,
}) => {
  const [selectedWfId, setSelectedWfId] = useState<string>(workflows[0]?.id || "");
  const [goalInput, setGoalInput] = useState<string>("Onboard new customer with complete multi-channel support");
  const [custName, setCustName] = useState<string>("Jessica Alba");
  const [custEmail, setCustEmail] = useState<string>("jessica@acmecorp.com");
  const [custPhone, setCustPhone] = useState<string>("+1 (555) 777-8899");

  const [loadingOrchestration, setLoadingOrchestration] = useState<boolean>(false);
  const [orchestratedResult, setOrchestratedResult] = useState<any>(null);

  const selectedWorkflow = workflows.find((w) => w.id === selectedWfId) || workflows[0];

  const handleOrchestrate = async () => {
    setLoadingOrchestration(true);
    try {
      const res = await fetch("/api/agent/workflow/orchestrate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goal: goalInput,
          customerData: {
            name: custName,
            email: custEmail,
            phone: custPhone,
          },
        }),
      });

      const data = await res.json();
      setOrchestratedResult(data);

      setWorkflows((prev) =>
        prev.map((w) =>
          w.id === selectedWorkflow?.id
            ? {
                ...w,
                goal: goalInput,
                customerName: custName,
                customerEmail: custEmail,
                customerPhone: custPhone,
                lastRun: "Just now",
                results: data,
              }
            : w
        )
      );
    } catch (err) {
      console.error("Workflow orchestration error", err);
    } finally {
      setLoadingOrchestration(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/5 backdrop-blur-xl border border-white/10 text-white p-6 rounded-3xl shadow-2xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-purple-500/20 text-purple-300 rounded-xl border border-purple-400/30">
              <Cpu className="w-5 h-5 text-cyan-400" />
            </span>
            <h2 className="text-xl font-bold tracking-tight text-white">Omni-Channel Agent Orchestrator</h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-300">
            Synchronize Mail, Voice Call, and WhatsApp agent execution into unified multi-channel workflows.
          </p>
        </div>

        <button
          onClick={handleOrchestrate}
          disabled={loadingOrchestration}
          className="flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm rounded-xl transition-all duration-200 shadow-lg shadow-indigo-500/25 border border-indigo-400/30 cursor-pointer"
        >
          {loadingOrchestration ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <Zap className="w-4 h-4 text-cyan-300" />
          )}
          <span>Orchestrate Campaign</span>
        </button>
      </div>

      {/* Main Container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Workflows & Trigger Inputs (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Saved Workflows */}
          <div className="bg-white/5 backdrop-blur-xl p-5 rounded-3xl border border-white/10 shadow-xl space-y-3">
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              <Cpu className="w-4 h-4 text-cyan-400" />
              Pre-built Workflow Templates
            </h3>

            <div className="space-y-2">
              {workflows.map((wf) => (
                <button
                  key={wf.id}
                  onClick={() => {
                    setSelectedWfId(wf.id);
                    setGoalInput(wf.goal);
                    setCustName(wf.customerName);
                    setCustEmail(wf.customerEmail);
                    setCustPhone(wf.customerPhone);
                    if (wf.results) setOrchestratedResult(wf.results);
                  }}
                  className={`w-full text-left p-3.5 rounded-2xl border transition space-y-1 cursor-pointer ${
                    wf.id === selectedWorkflow?.id
                      ? "bg-indigo-600/20 border-indigo-400 text-white shadow-md"
                      : "bg-white/5 border-white/10 hover:bg-white/10 text-slate-200"
                  }`}
                >
                  <div className="font-bold text-xs sm:text-sm text-white">
                    {wf.title}
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-2">
                    {wf.description}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Configuration Form */}
          <div className="bg-white/5 backdrop-blur-xl p-5 rounded-3xl border border-white/10 shadow-xl space-y-4">
            <h3 className="font-bold text-sm text-white">
              Target Customer & Campaign Goal
            </h3>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Customer Name:
                </label>
                <input
                  type="text"
                  value={custName}
                  onChange={(e) => setCustName(e.target.value)}
                  className="w-full text-xs sm:text-sm p-2.5 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-cyan-400/60"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Email:
                  </label>
                  <input
                    type="email"
                    value={custEmail}
                    onChange={(e) => setCustEmail(e.target.value)}
                    className="w-full text-xs sm:text-sm p-2.5 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-cyan-400/60"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Phone / WhatsApp:
                  </label>
                  <input
                    type="text"
                    value={custPhone}
                    onChange={(e) => setCustPhone(e.target.value)}
                    className="w-full text-xs sm:text-sm p-2.5 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-cyan-400/60"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Campaign Objective:
                </label>
                <textarea
                  rows={3}
                  value={goalInput}
                  onChange={(e) => setGoalInput(e.target.value)}
                  className="w-full text-xs sm:text-sm p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl dark:text-white focus:outline-none"
                />
              </div>

              <button
                onClick={handleOrchestrate}
                disabled={loadingOrchestration}
                className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs sm:text-sm rounded-xl transition shadow-md shadow-purple-600/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                {loadingOrchestration ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                Generate Synchronized Strategy
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Multi-Channel Execution Cards (7 cols) */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-600" />
                Synchronized Multi-Channel Plan
              </h3>
              <p className="text-xs text-slate-500">
                Generated by Gemini for Mail, WhatsApp, and Voice Call channels.
              </p>
            </div>

            {orchestratedResult && (
              <button
                onClick={() => alert("Multi-Channel Campaign Dispatched successfully across Mail, WhatsApp & Voice Agents!")}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                Dispatch All 3 Channels
              </button>
            )}
          </div>

          {orchestratedResult ? (
            <div className="space-y-4">
              {/* Strategy Plan Intro */}
              <div className="p-3.5 bg-purple-50 dark:bg-purple-950/40 rounded-xl border border-purple-200 dark:border-purple-800/60 text-xs text-purple-950 dark:text-purple-200 font-medium">
                <strong>Strategy Overview:</strong> {orchestratedResult.plan}
              </div>

              {/* Step 1: Mail Agent */}
              <div className="p-4 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-blue-600 dark:text-blue-400">
                    <Mail className="w-4 h-4" />
                    Channel 1: Mail Agent
                  </div>
                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-100 dark:bg-emerald-950 px-2 py-0.5 rounded">
                    Ready
                  </span>
                </div>
                <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Subject: {orchestratedResult.emailStep?.subject}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 whitespace-pre-wrap">
                  {orchestratedResult.emailStep?.body}
                </p>
              </div>

              {/* Step 2: WhatsApp Agent */}
              <div className="p-4 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    <MessageSquare className="w-4 h-4" />
                    Channel 2: WhatsApp Agent
                  </div>
                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-100 dark:bg-emerald-950 px-2 py-0.5 rounded">
                    Ready
                  </span>
                </div>
                <p className="text-xs text-slate-800 dark:text-slate-200 bg-[#dcf8c6] dark:bg-emerald-950/80 p-2.5 rounded-lg border border-emerald-200 dark:border-emerald-800 whitespace-pre-wrap">
                  {orchestratedResult.whatsappStep?.message}
                </p>
              </div>

              {/* Step 3: Voice Call Agent */}
              <div className="p-4 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-teal-600 dark:text-teal-400">
                    <Phone className="w-4 h-4" />
                    Channel 3: Voice Phone Agent
                  </div>
                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-100 dark:bg-emerald-950 px-2 py-0.5 rounded">
                    Ready
                  </span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 italic">
                  "{orchestratedResult.callStep?.script}"
                </p>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center text-slate-400 text-sm space-y-2">
              <Sparkles className="w-8 h-8 text-purple-400 mx-auto opacity-50" />
              <p>Configure customer details on the left and click <strong>"Generate Synchronized Strategy"</strong>.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
