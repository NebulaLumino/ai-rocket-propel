"use client";

import { useState } from "react";

const ACCENT = "cyan";

const SYSTEM_PROMPT = `You are an expert rocket propulsion engineer and chemical systems specialist. Generate comprehensive rocket propulsion specifications and Isp efficiency calculator reports including: propellant pair analysis (LOX/LH2, LOX/RP-1, hypergolic, solid, methane-based), specific impulse (Isp) calculations at sea level and vacuum, thrust-to-weight ratio analysis, chamber pressure and nozzle expansion ratio design, delta-v budget for stage design, mass fraction optimization, engine cycle analysis (gas-generator, staged combustion, expander, pressure-fed), regeneration and cooling system design, propellant feed system (turbo-pump vs pressure-fed), performance trade-offs, and comparison with current commercial engines (Merlin, Raptor, RS-25, Vinci). Format output with markdown sections, formula tables, and performance comparisons.`;

function buildUserPrompt(form: Record<string, string>): string {
  return `Generate a detailed rocket propulsion specification and Isp efficiency calculator report for:

**Engine Name / Designation:** ${form.engineName || "Raptor 3 — Full Flow Staged Combustion"}
**Propellant Type:** ${form.propellant || "Liquid methane (CH4) + Liquid oxygen (LOX)"}
**Thrust Class:** ${form.thrustClass || "Medium (100-500 kN)"}
**Chamber Pressure (MPa):** ${form.chamberPressure || "15"}
**Nozzle Expansion Ratio:** ${form.expansionRatio || "40:1"}
**Application:** ${form.application || "Super-Heavy class first stage + Starship upper stage"}
**Target Isp (vacuum, seconds):** ${form.targetIsp || "380"}
**Engine Cycle:** ${form.cycle || "Full-flow staged combustion"}
**Number of Engines:** ${form.numEngines || "33"}
**Development Status:** ${form.status || "Operational / Production"}`;
}

async function queryAI(form: Record<string, string>): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY || process.env.NEXT_PUBLIC_OPENAI_API_KEY;
  const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: buildUserPrompt(form) },
      ],
      temperature: 0.7,
      max_tokens: 3000,
    }),
  });
  if (!response.ok) throw new Error(`API error: ${response.status}`);
  const data = await response.json();
  return data.choices?.[0]?.message?.content || "No response generated.";
}

export default function RocketPropelPage() {
  const [form, setForm] = useState({
    engineName: "",
    propellant: "",
    thrustClass: "",
    chamberPressure: "",
    expansionRatio: "",
    application: "",
    targetIsp: "",
    cycle: "",
    numEngines: "",
    status: "",
  });
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setOutput("");
    try {
      const result = await queryAI(form);
      setOutput(result);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = `w-full bg-gray-800/60 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition`;
  const labelClass = `block text-sm font-medium text-gray-300 mb-1`;

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white p-6">
      <div className="max-w-5xl mx-auto">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-1">
            🚀 <span className="text-cyan-400">AI Rocket Propulsion</span> Spec & Isp Efficiency Calculator
          </h1>
          <p className="text-gray-400 text-sm">
            Generate comprehensive rocket engine specifications with Isp analysis, propellant comparison, and performance optimization reports.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={handleSubmit} className="bg-gray-900/70 border border-gray-800 rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-semibold text-cyan-300 mb-2">Engine Parameters</h2>
            <div>
              <label className={labelClass}>Engine Name / Designation</label>
              <input name="engineName" value={form.engineName} onChange={handleChange} placeholder="Raptor 3" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Propellant Type</label>
              <select name="propellant" value={form.propellant} onChange={handleChange} className={inputClass}>
                <option value="">Select...</option>
                <option value="Liquid methane (CH4) + Liquid oxygen (LOX)">LOX / Methane</option>
                <option value="Liquid hydrogen (LH2) + Liquid oxygen (LOX)">LOX / LH2</option>
                <option value="RP-1 (kerosene) + Liquid oxygen (LOX)">LOX / RP-1</option>
                <option value="Liquid hydrogen (LH2)">LH2 only (nuclear thermal)</option>
                <option value="Hypergolic (MMH/N2O4)">Hypergolic (MMH/N2O4)</option>
                <option value="Solid rocket propellant">Solid</option>
                <option value="ION (Xenon)">Electric / Ion (Xenon)</option>
                <option value="Water / Steam">Steam / Water</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Thrust Class</label>
              <select name="thrustClass" value={form.thrustClass} onChange={handleChange} className={inputClass}>
                <option value="">Select...</option>
                <option value="Micro (< 1 kN)">Micro (&lt; 1 kN)</option>
                <option value="Small (1-50 kN)">Small (1-50 kN)</option>
                <option value="Medium (100-500 kN)">Medium (100-500 kN)</option>
                <option value="Large (500-2000 kN)">Large (500-2000 kN)</option>
                <option value="Super-Large (> 2000 kN)">Super-Large (&gt; 2000 kN)</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Chamber Pressure (MPa)</label>
              <input name="chamberPressure" type="text" value={form.chamberPressure} onChange={handleChange} placeholder="15" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Nozzle Expansion Ratio</label>
              <input name="expansionRatio" type="text" value={form.expansionRatio} onChange={handleChange} placeholder="40:1" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Application</label>
              <input name="application" value={form.application} onChange={handleChange} placeholder="Super-Heavy first stage" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Target Isp (vacuum, seconds)</label>
              <input name="targetIsp" type="text" value={form.targetIsp} onChange={handleChange} placeholder="380" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Engine Cycle</label>
              <select name="cycle" value={form.cycle} onChange={handleChange} className={inputClass}>
                <option value="">Select...</option>
                <option value="Full-flow staged combustion">Full-flow staged combustion</option>
                <option value="Gas-generator">Gas-generator</option>
                <option value="Expander cycle">Expander cycle</option>
                <option value="Pressure-fed">Pressure-fed</option>
                <option value="Tap-off cycle">Tap-off cycle</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Number of Engines</label>
              <input name="numEngines" type="text" value={form.numEngines} onChange={handleChange} placeholder="33" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Development Status</label>
              <select name="status" value={form.status} onChange={handleChange} className={inputClass}>
                <option value="">Select...</option>
                <option value="Concept / Paper design">Concept / Paper design</option>
                <option value="Prototype testing">Prototype testing</option>
                <option value="Operational / Production">Operational / Production</option>
                <option value="Retired">Retired</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-cyan-600 hover:bg-cyan-500 disabled:bg-cyan-800 text-white font-semibold py-3 px-6 rounded-lg transition"
            >
              {loading ? "Calculating Isp Efficiency..." : "Generate Propulsion Spec"}
            </button>
            {error && <p className="text-red-400 text-sm">{error}</p>}
          </form>

          <div className="bg-gray-900/70 border border-gray-800 rounded-xl p-6">
            <h2 className="text-lg font-semibold text-cyan-300 mb-4">Propulsion Spec Output</h2>
            {output ? (
              <div className="prose prose-invert prose-sm max-w-none text-gray-200 whitespace-pre-wrap overflow-auto max-h-[600px]">
                {output}
              </div>
            ) : (
              <p className="text-gray-500 text-sm italic">Your propulsion specification will appear here...</p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
