import { useEffect, useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import { buildShareUrl, type ProposalConfig } from '../utils/proposalLogic';

interface PersonalizeModalProps {
  open: boolean;
  config: ProposalConfig;
  onClose: () => void;
  onSave: (next: ProposalConfig) => void;
}

export function PersonalizeModal({
  open,
  config,
  onClose,
  onSave,
}: PersonalizeModalProps) {
  const [recipientName, setRecipientName] = useState(config.recipientName);
  const [senderName, setSenderName] = useState(config.senderName);
  const [messageText, setMessageText] = useState(config.paragraphs.join('\n\n'));
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open) {
      setRecipientName(config.recipientName);
      setSenderName(config.senderName);
      setMessageText(config.paragraphs.join('\n\n'));
      setCopied(false);
    }
  }, [open, config]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const parsedParagraphs = messageText
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const trimmedConfig: ProposalConfig = {
    ...config,
    recipientName: recipientName.trim() || 'Raya',
    senderName: senderName.trim() || 'Vizzy',
    paragraphs: parsedParagraphs.length > 0 ? parsedParagraphs : config.paragraphs,
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(trimmedConfig);
    onClose();
  };

  const handleCopyShareLink = async () => {
    const shareUrl = buildShareUrl(
      window.location.origin,
      window.location.pathname,
      trimmedConfig,
    );
    onSave(trimmedConfig);
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      window.history.replaceState(null, '', shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#241319]/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="personalize-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-[#EADCE1] bg-white p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="personalize-title"
              className="font-display text-2xl font-semibold text-[#241319]"
            >
              Personalize Your Note
            </h2>
            <p className="mt-1 text-sm text-[#5C434D]">
              Tailor the names and love letter before sharing this page with her.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close personalize modal"
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#5C434D] transition-colors hover:bg-[#FAF4F6] hover:text-[#241319] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C81E4A]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="recipient-name"
                className="block text-xs font-medium text-[#4A353D]"
              >
                Her name
              </label>
              <input
                id="recipient-name"
                type="text"
                maxLength={48}
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="Raya"
                className="mt-1.5 w-full rounded-lg border border-[#DCC8D0] bg-white px-3.5 py-2.5 text-sm text-[#241319] focus:border-[#C81E4A] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="sender-name"
                className="block text-xs font-medium text-[#4A353D]"
              >
                Your name
              </label>
              <input
                id="sender-name"
                type="text"
                maxLength={48}
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Vizzy"
                className="mt-1.5 w-full rounded-lg border border-[#DCC8D0] bg-white px-3.5 py-2.5 text-sm text-[#241319] focus:border-[#C81E4A] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="love-message"
              className="block text-xs font-medium text-[#4A353D]"
            >
              Your romantic message
            </label>
            <textarea
              id="love-message"
              rows={5}
              maxLength={2400}
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#DCC8D0] bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#241319] focus:border-[#C81E4A] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EFE3E7] pt-5">
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border border-[#DCC8D0] bg-white px-4 py-2 text-xs font-medium text-[#241319] transition-colors hover:bg-[#FAF4F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C81E4A] whitespace-nowrap shrink-0"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#C81E4A]" aria-hidden="true" />
                  <span>Link copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy share link</span>
                </>
              )}
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-[40px] cursor-pointer items-center rounded-lg px-4 py-2 text-xs font-medium text-[#5C434D] transition-colors hover:bg-[#FAF4F6] whitespace-nowrap shrink-0"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex min-h-[40px] cursor-pointer items-center rounded-lg bg-[#C81E4A] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#A6163B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C81E4A] whitespace-nowrap shrink-0"
              >
                Save changes
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
