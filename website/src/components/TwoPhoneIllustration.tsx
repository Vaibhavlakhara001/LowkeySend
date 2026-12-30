/**
 * Calm vector illustration inspired directly by LowkeySend's in-app
 * TwoPhoneTransferGraphic (frontend/lib/widgets/lowkey_graphics.dart).
 */
export function TwoPhoneIllustration({ className = '' }: { className?: string }) {
  return (
    <div
      className={`lk-card p-5 sm:p-6 bg-[var(--surface)] shadow-[var(--shadow-subtle)] ${className}`}
    >
      <div className="flex items-center justify-between gap-2 pb-4 border-b border-[var(--border)]">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--accent-soft)]">
            <img src="/logo.png" alt="" width={20} height={20} className="h-5 w-5 object-contain" aria-hidden="true" />
          </span>
          <span className="text-xs font-semibold text-[var(--text)]">Local Wi-Fi Session</span>
        </div>
        <span className="lk-chip bg-[var(--ok-soft)] text-[var(--ok)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--ok)]" aria-hidden="true" />
          Offline Ready
        </span>
      </div>

      <svg
        viewBox="0 0 360 190"
        className="w-full h-auto mt-4"
        role="img"
        aria-label="Diagram showing two phones transferring original-quality files directly over a local wireless connection with a verified checkmark."
      >
        {/* Flat calm container matching app ilBg */}
        <rect x="6" y="6" width="348" height="178" rx="18" fill="#EBF4F6" />

        {/* Left Phone — Sender */}
        <rect x="34" y="28" width="76" height="134" rx="14" fill="#FFFFFF" stroke="#267885" strokeWidth="2.5" />
        <rect x="59" y="38" width="26" height="4" rx="2" fill="#E2E6ED" />
        <rect x="46" y="52" width="52" height="36" rx="7" fill="#E4F2F4" />
        <path d="M55 78l10-11 9 8 6-6 9 9H55z" fill="#267885" fillOpacity="0.45" />
        <circle cx="60" cy="62" r="3.5" fill="#267885" fillOpacity="0.6" />
        <rect x="46" y="96" width="52" height="12" rx="4" fill="#EDF0F4" />
        <rect x="46" y="114" width="38" height="10" rx="4" fill="#EDF0F4" />
        <rect x="46" y="132" width="52" height="18" rx="6" fill="#267885" />
        <text x="72" y="144" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="600" fontFamily="Inter, sans-serif">
          SEND
        </text>

        {/* Right Phone — Receiver */}
        <rect x="250" y="28" width="76" height="134" rx="14" fill="#FFFFFF" stroke="#267885" strokeWidth="2.5" />
        <rect x="275" y="38" width="26" height="4" rx="2" fill="#E2E6ED" />
        <rect x="262" y="52" width="52" height="36" rx="7" fill="#E5F5ED" />
        <path
          d="M279 70l6.5 6.5L299 63"
          fill="none"
          stroke="#1E875A"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="262" y="96" width="52" height="12" rx="4" fill="#EDF0F4" />
        <rect x="262" y="114" width="42" height="10" rx="4" fill="#EDF0F4" />
        <rect x="262" y="132" width="52" height="18" rx="6" fill="#E5F5ED" />
        <text x="288" y="144" textAnchor="middle" fill="#1E875A" fontSize="8" fontWeight="700" fontFamily="Inter, sans-serif">
          SAVED
        </text>

        {/* Wireless Signal Arcs */}
        <path
          d="M142 66a54 54 0 0 1 76 0"
          fill="none"
          stroke="#267885"
          strokeOpacity="0.45"
          strokeWidth="2.4"
          strokeLinecap="round"
          className="lk-signal-wave"
        />
        <path
          d="M156 80a34 34 0 0 1 48 0"
          fill="none"
          stroke="#267885"
          strokeOpacity="0.65"
          strokeWidth="2.4"
          strokeLinecap="round"
          className="lk-signal-wave"
          style={{ animationDelay: '0.5s' }}
        />

        {/* Direct Transfer Arrow */}
        <path
          d="M134 108h90m-11-9l11 9-11 9"
          fill="none"
          stroke="#267885"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* PIN pill */}
        <rect x="143" y="128" width="74" height="24" rx="8" fill="#FFFFFF" stroke="#E2E6ED" strokeWidth="1.5" />
        <text x="180" y="143" textAnchor="middle" fill="#171A21" fontSize="9.5" fontWeight="600" fontFamily="JetBrains Mono, monospace">
          PIN 4829
        </text>
      </svg>

      <div className="mt-4 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl bg-[var(--bg-subtle)] px-2.5 py-2">
          <p className="text-xs font-semibold text-[var(--text)] tabular-nums">1 MB</p>
          <p className="text-[11px] text-[var(--muted)]">Turbo chunks</p>
        </div>
        <div className="rounded-xl bg-[var(--bg-subtle)] px-2.5 py-2">
          <p className="text-xs font-semibold text-[var(--text)] tabular-nums">:5331</p>
          <p className="text-[11px] text-[var(--muted)]">Browser portal</p>
        </div>
        <div className="rounded-xl bg-[var(--bg-subtle)] px-2.5 py-2">
          <p className="text-xs font-semibold text-[var(--text)] tabular-nums">0 B</p>
          <p className="text-[11px] text-[var(--muted)]">Cloud data used</p>
        </div>
      </div>
    </div>
  );
}
