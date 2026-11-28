import React, { useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Clock,
  Phone,
  ShieldAlert,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import type { DuplicationAlert, InteractionAlert } from '../types_pillguard';

interface Props {
  duplications: DuplicationAlert[];
  interactions: InteractionAlert[];
}

export const MobileHazardsView: React.FC<Props> = ({
  duplications,
  interactions,
}) => {
  const [showEmergencyGuide, setShowEmergencyGuide] = useState(false);
  const totalIssues = duplications.length + interactions.length;

  if (totalIssues === 0) {
    return (
      <div style={{ padding: '20px 16px', textAlign: 'center' }}>
        <div
          style={{
            width: 60,
            height: 60,
            borderRadius: '50%',
            background: 'var(--emerald-light)',
            color: 'var(--emerald)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '20px auto 14px',
          }}
        >
          <ShieldCheck size={32} />
        </div>
        <div style={{ fontWeight: 900, fontSize: '1.1rem', color: 'var(--text-primary)' }}>
          Table Safe &amp; Verified
        </div>
        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 4, lineHeight: 1.5 }}>
          No duplicate chemical salts or dangerous drug clashes detected among active strips.
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '0 16px 20px' }}>
      {/* Title */}
      <div style={{ marginBottom: 14 }}>
        <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--danger)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          Clinical Safety Guardrails
        </div>
        <div style={{ fontWeight: 900, fontSize: '1.2rem', color: 'var(--text-primary)' }}>
          {totalIssues} {totalIssues === 1 ? 'Hazard Detected' : 'Hazards Detected'}
        </div>
      </div>

      {/* 1. Salt Duplications & Toxicity Meter */}
      {duplications.map((dup, idx) => {
        const isToxic = dup.total_combined_strength_mg >= 1000;
        const pct = Math.min(100, Math.round((dup.total_combined_strength_mg / 2000) * 100));

        return (
          <div key={idx} className="app-card app-card-danger">
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 10,
                    background: 'var(--danger-light)',
                    color: 'var(--danger)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <AlertOctagon size={18} />
                </div>
                <div>
                  <div style={{ fontSize: '0.66rem', fontWeight: 800, color: 'var(--danger)', textTransform: 'uppercase' }}>
                    {dup.severity} OVERDOSE
                  </div>
                  <div style={{ fontWeight: 900, fontSize: '0.96rem', color: 'var(--text-primary)' }}>
                    Duplicate: {dup.salt_name}
                  </div>
                </div>
              </div>

              <div
                style={{
                  background: 'var(--danger-light)',
                  color: 'var(--danger)',
                  fontWeight: 900,
                  fontSize: '0.88rem',
                  padding: '3px 8px',
                  borderRadius: 8,
                }}
              >
                {dup.total_combined_strength_mg} mg
              </div>
            </div>

            {/* Toxicity Gauge */}
            <div style={{ background: 'var(--card-subtle)', borderRadius: 14, padding: '12px 14px', marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', fontWeight: 800, marginBottom: 6 }}>
                <span>Saturation Level</span>
                <span style={{ color: isToxic ? 'var(--danger)' : 'var(--emerald)' }}>
                  {dup.total_combined_strength_mg} mg / 1000 mg Safe Limit
                </span>
              </div>
              <div style={{ height: 8, background: 'var(--border)', borderRadius: 999, overflow: 'hidden' }}>
                <div
                  style={{
                    height: '100%',
                    width: `${pct}%`,
                    background: isToxic ? 'linear-gradient(90deg, #f59e0b, #ef4444)' : 'var(--emerald)',
                    borderRadius: 999,
                  }}
                />
              </div>
            </div>

            {/* Conflicting Strips */}
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 6 }}>
                Strips delivering the same drug:
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {dup.medicines_involved.map((m, mIdx) => (
                  <span
                    key={mIdx}
                    style={{
                      fontSize: '0.74rem',
                      fontWeight: 800,
                      padding: '4px 8px',
                      borderRadius: 8,
                      background: 'var(--card-subtle)',
                      border: '1px solid var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    💊 {m}
                  </span>
                ))}
              </div>
            </div>

            {/* Doctor's Directive */}
            <div
              style={{
                fontSize: '0.78rem',
                lineHeight: 1.4,
                color: 'var(--danger)',
                fontWeight: 700,
                background: 'var(--danger-light)',
                padding: '10px 12px',
                borderRadius: 12,
              }}
            >
              🚨 <strong>Action:</strong> {dup.action}
            </div>

            {/* Emergency SOS First Aid Accordion */}
            {isToxic && (
              <div
                style={{
                  marginTop: 10,
                  borderRadius: 12,
                  border: '1px solid rgba(239, 68, 68, 0.35)',
                  background: 'var(--card-subtle)',
                  overflow: 'hidden',
                }}
              >
                <button
                  type="button"
                  onClick={() => setShowEmergencyGuide((prev) => !prev)}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--danger)',
                    fontWeight: 800,
                    fontSize: '0.76rem',
                    textAlign: 'left',
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <AlertTriangle size={15} color="var(--danger)" />
                    <span>Already swallowed both? Emergency Action Guide</span>
                  </span>
                  {showEmergencyGuide ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>

                {showEmergencyGuide && (
                  <div
                    style={{
                      padding: '8px 12px 12px',
                      fontSize: '0.74rem',
                      lineHeight: 1.5,
                      borderTop: '1px solid var(--border)',
                      background: 'rgba(239, 68, 68, 0.04)',
                    }}
                  >
                    <div style={{ fontWeight: 800, color: 'var(--danger)', marginBottom: 6 }}>
                      ⚠️ Clinical Triage &amp; Liver Protection Window:
                    </div>
                    <ul style={{ paddingLeft: 16, margin: '0 0 10px', color: 'var(--text-secondary)' }}>
                      <li>
                        <strong>⏱️ Golden 8-Hour Window:</strong> N-Acetylcysteine (NAC) hospital antidote is nearly 100% effective if administered within 8 hours of overdose.
                      </li>
                      <li>
                        <strong>💧 Do NOT Induce Vomiting:</strong> Have the patient sip plain water. Avoid milk or fruit juices that delay gastric clearance.
                      </li>
                      <li>
                        <strong>📦 Save the Strips:</strong> Carry the exact blister packs (Dolo, Calpol, etc.) to the emergency room so the doctor knows the exact milligram load.
                      </li>
                    </ul>

                    <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                      <a
                        href="tel:108"
                        style={{
                          flex: 1,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 6,
                          background: 'var(--danger)',
                          color: '#ffffff',
                          padding: '7px 10px',
                          borderRadius: 8,
                          fontWeight: 800,
                          fontSize: '0.72rem',
                          textDecoration: 'none',
                        }}
                      >
                        <Phone size={13} />
                        <span>Call 108 Emergency</span>
                      </a>
                      <a
                        href="tel:1800116117"
                        style={{
                          flex: 1.3,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 6,
                          background: 'var(--card-bg)',
                          border: '1px solid var(--border)',
                          color: 'var(--text-primary)',
                          padding: '7px 10px',
                          borderRadius: 8,
                          fontWeight: 800,
                          fontSize: '0.72rem',
                          textDecoration: 'none',
                        }}
                      >
                        <span>Poison AIIMS (1800-116-117)</span>
                      </a>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}

      {/* 2. Drug Clashes & Timing Separation */}
      {interactions.map((inter, idx) => (
        <div key={idx} className="app-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 10,
                background: 'var(--warn-light)',
                color: 'var(--warn)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <AlertTriangle size={18} />
            </div>
            <div>
              <div style={{ fontSize: '0.66rem', fontWeight: 800, color: 'var(--warn)', textTransform: 'uppercase' }}>
                {inter.severity} CLASH
              </div>
              <div style={{ fontWeight: 900, fontSize: '0.94rem', color: 'var(--text-primary)' }}>
                {inter.title}
              </div>
            </div>
          </div>

          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.45, marginBottom: 10 }}>
            {inter.description}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: '0.76rem',
              fontWeight: 700,
              color: 'var(--warn)',
              background: 'var(--warn-light)',
              padding: '8px 12px',
              borderRadius: 10,
            }}
          >
            <Clock size={14} />
            <span>{inter.action}</span>
          </div>
        </div>
      ))}
    </div>
  );
};
