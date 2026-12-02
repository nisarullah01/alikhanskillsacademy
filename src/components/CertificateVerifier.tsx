import React, { useEffect, useState } from 'react';
import { Search, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { verifyCertificateById } from '../firebase';
import { CertificateRecord } from '../types/academy';
import { CertificateCard } from './CertificateCard';

interface CertificateVerifierProps {
  initialCertId?: string;
}

export function CertificateVerifier({ initialCertId = '' }: CertificateVerifierProps) {
  const [certId, setCertId] = useState(initialCertId.toUpperCase());
  const [searching, setSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [result, setResult] = useState<CertificateRecord | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const runLookup = async (idToLookup: string) => {
    setErrorMsg(null);
    const trimmed = idToLookup.trim().toUpperCase();
    if (trimmed.length < 6) {
      setErrorMsg('Enter a valid Certificate ID (for example, AKSA-DIT-2026-4819).');
      return;
    }

    setSearching(true);
    try {
      const record = await verifyCertificateById(trimmed);
      setResult(record);
      setHasSearched(true);
    } catch {
      setErrorMsg('Verification lookup encountered an issue. Please check the ID format and try again.');
    } finally {
      setSearching(false);
    }
  };

  useEffect(() => {
    if (initialCertId && initialCertId.trim().length >= 6) {
      const normalized = initialCertId.trim().toUpperCase();
      setCertId(normalized);
      void runLookup(normalized);
    }
  }, [initialCertId]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    await runLookup(certId);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-6">
      <div className="max-w-2xl">
        <h3 className="font-display text-2xl font-bold text-slate-900">
          Public Certificate Verification Registry
        </h3>
        <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
          Employers and institutions can verify any graduate credential issued by Ali Khan Skills
          Academy using the unique Certificate Serial Number printed on the diploma.
        </p>
      </div>

      <form onSubmit={handleVerify} className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <label htmlFor="verify-cert-input" className="sr-only">
            Certificate Serial Number
          </label>
          <input
            id="verify-cert-input"
            type="text"
            maxLength={40}
            value={certId}
            onChange={(e) => setCertId(e.target.value.toUpperCase())}
            placeholder="Enter Certificate ID (e.g., AKSA-DIT-2026-4819)"
            className="w-full px-4 py-2.5 font-mono text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
          />
        </div>
        <button
          type="submit"
          disabled={searching}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
        >
          <Search className="w-4 h-4" />
          {searching ? 'Checking Registry...' : 'Verify Credential'}
        </button>
      </form>

      {errorMsg && (
        <div className="flex items-center gap-2.5 text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3">
          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {hasSearched && !errorMsg && result && (
        <div className="space-y-4 pt-2">
          <div className="flex items-center gap-2.5 text-sm text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-3">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>
              Official Record Found: Credential <strong className="font-mono">{result.certificateNumber}</strong> is registered to{' '}
              <strong>{result.recipientName}</strong>.
            </span>
          </div>
          <CertificateCard certificate={result} />
        </div>
      )}

      {hasSearched && !errorMsg && !result && (
        <div className="flex items-center gap-2.5 text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-4 py-3">
          <AlertTriangle className="w-4 h-4 text-slate-500 shrink-0" />
          <span>
            No certificate record matched <span className="font-mono font-medium">{certId}</span>.
            Confirm the exact ID including hyphens and year code.
          </span>
        </div>
      )}
    </div>
  );
}
