'use client';

import { useState } from 'react';
import { Check, Copy, MessageSquare, Send } from 'lucide-react';
import { Modal, btnGhost, btnPrimary } from '@/components/admin/cms/ui';
import { formatLeadSummary, waLink, type Lead } from './types';

export function ShareLeadModal({ lead, onClose, onCopied }: { lead: Lead | null; onClose: () => void; onCopied: () => void }) {
  const [copied, setCopied] = useState(false);
  if (!lead) return null;
  const text = formatLeadSummary(lead);
  return (
    <Modal open onClose={onClose} title="Share lead">
      <div className="space-y-4 p-5 text-sm">
        <div className="whitespace-pre-wrap rounded-xl border border-gray-200 bg-gray-50 p-3 font-mono text-xs text-gray-700">{text}</div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={btnPrimary}
            onClick={async () => {
              await navigator.clipboard.writeText(text);
              setCopied(true);
              onCopied();
              setTimeout(() => setCopied(false), 2000);
            }}
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(text)}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700"
          >
            <Send className="h-3.5 w-3.5" /> Share via WhatsApp
          </a>
          {lead.phone && (
            <a href={waLink(lead.phone)} target="_blank" rel="noreferrer" className={btnGhost}>
              <MessageSquare className="h-3.5 w-3.5 text-emerald-600" /> Chat with student
            </a>
          )}
        </div>
      </div>
    </Modal>
  );
}
