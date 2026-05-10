"use client";
import { useState } from "react";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [results, setResults] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/analyze", { method: "POST", body: formData });
    const data = await res.json();
    setResults(data);
    setLoading(false);
  };

  return (
    <main className="min-h-screen bg-gray-50 p-8 font-sans">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-12">
          <h1 className="text-4xl font-bold text-slate-900">DocVerify AI</h1>
          <p className="text-slate-500 mt-2">Upload a document to detect anomalies and font tampering</p>
        </header>

        
        <div className="bg-white border-2 border-dashed border-slate-200 rounded-xl p-12 text-center mb-8">
          <input 
            type="file" 
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
          <button 
            onClick={handleUpload}
            disabled={loading || !file}
            className="mt-6 bg-blue-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-blue-700 disabled:bg-slate-300 transition-all"
          >
            {loading ? "Analyzing Document..." : "Start Forensic Scan"}
          </button>
        </div>

        
        {results && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in duration-500">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 col-span-3">
              <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Final Risk Score</h2>
              <p className={`text-6xl font-black ${results.final_percentage > 50 ? 'text-red-500' : 'text-green-500'}`}>
                {results.final_percentage}%
              </p>
            </div>
            
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
              <h3 className="font-bold text-slate-700">Font Analysis</h3>
              <div className="w-full bg-gray-200 h-2 mt-4 rounded-full">
                <div className="bg-blue-500 h-2 rounded-full" style={{width: `${results.font_score}%`}}></div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
              <h3 className="font-bold text-slate-700">Grammar Check</h3>
              <div className="w-full bg-gray-200 h-2 mt-4 rounded-full">
                <div className="bg-purple-500 h-2 rounded-full" style={{width: `${results.grammar_score}%`}}></div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
              <h3 className="font-bold text-slate-700">Expert Reasoning</h3>
              <p className="text-sm text-slate-600 mt-2">{results.reasoning}</p>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}