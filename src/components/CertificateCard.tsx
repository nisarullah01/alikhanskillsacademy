import { useState } from 'react';
import { Award, Check, Copy, Printer, ShieldCheck } from 'lucide-react';
import { CertificateRecord } from '../types/academy';

interface CertificateCardProps {
  certificate: CertificateRecord;
  isPreview?: boolean;
  allowPrint?: boolean;
}

function formatIssuedDate(issuedAt: unknown): string {
  if (!issuedAt) return 'November 2026';
  if (typeof issuedAt === 'string') {
    const d = new Date(issuedAt);
    return Number.isNaN(d.getTime())
      ? issuedAt
      : d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  }
  if (typeof issuedAt === 'object' && issuedAt !== null && 'toDate' in issuedAt) {
    const fn = (issuedAt as { toDate: () => Date }).toDate;
    return fn().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  }
  return 'November 2026';
}

export function CertificateCard({
  certificate,
  isPreview = false,
  allowPrint = false,
}: CertificateCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(certificate.certificateNumber);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="print-only-certificate bg-white border-2 border-slate-900 rounded-xl p-8 md:p-10 relative overflow-hidden">
        {/* Inner formal frame */}
        <div className="border border-slate-200 rounded-lg p-6 md:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-6">
            <div>
              <p className="text-xs font-medium text-slate-500">
                {isPreview ? 'Official Credential Specimen' : 'Verified Academic Credential'}
              </p>
              <h3 className="font-display text-2xl font-bold text-slate-900 mt-1">
                Ali Khan Skills Academy
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Technical &amp; Vocational Training Board · Online &amp; Campus Division
              </p>
            </div>

            <div className="text-right">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>{certificate.status === 'valid' ? 'VERIFIED CREDENTIAL' : 'REVOKED'}</span>
              </div>
              <p className="font-mono text-xs text-slate-700 tabular-nums mt-1">
                ID: {certificate.certificateNumber}
              </p>
            </div>
          </div>

          <div className="py-8 space-y-4">
            <p className="text-sm text-slate-600">This is to certify that</p>
            <p className="font-display text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">
              {certificate.recipientName}
            </p>
            <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
              has successfully completed all practical lab modules and passed the comprehensive
              technical examination for the program:
            </p>
            <p className="font-display text-xl md:text-2xl font-semibold text-blue-700">
              {certificate.courseTitle}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-slate-200 items-end">
            <div>
              <p className="text-xs text-slate-500">Standing &amp; Assessment Score</p>
              <p className="text-sm font-semibold text-slate-900 tabular-nums mt-1">
                {certificate.grade} · {certificate.scorePercent}%
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Date of Issuance</p>
              <p className="text-sm font-medium text-slate-900 tabular-nums mt-1">
                {formatIssuedDate(certificate.issuedAt)}
              </p>
            </div>
            <div className="sm:text-right">
              <div className="inline-flex items-center gap-2 text-slate-900">
                <Award className="w-5 h-5 text-blue-700 shrink-0" />
                <div className="text-left sm:text-right">
                  <p className="text-sm font-semibold text-slate-900">Ali Khan</p>
                  <p className="text-xs text-slate-500">Academy Director &amp; Chief Instructor</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {!isPreview && (
        <div className="no-print flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleCopyId}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-700" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Verification ID Copied' : 'Copy Verification ID'}
          </button>
          {allowPrint && (
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors"
            >
              <Printer className="w-4 h-4" />
              Print or Save PDF
            </button>
          )}
        </div>
      )}
    </div>
  );
}
