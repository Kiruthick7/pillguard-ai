import React from 'react';
import {
  Activity,
  CheckCircle2,
  Cpu,
  Layers,
  Lock,
  Radio,
  Server,
  ShieldCheck,
  Sparkles,
  Zap,
  X,
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const GeminiArchitectureModal: React.FC<Props> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        backdropFilter: 'blur(8px)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
      onClick={onClose}
    >
      <div
        className="app-card"
        style={{
          width: '100%',
          maxWidth: 620,
          background: 'var(--card-bg)',
          borderRadius: 24,
          padding: '24px',
          boxShadow: 'var(--shadow-float)',
          maxHeight: '92vh',
          overflowY: 'auto',
          border: '1px solid var(--border)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 12,
                background: 'linear-gradient(135deg, #4285F4, #34A853)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Sparkles size={20} />
            </div>
            <div>
              <div style={{ fontWeight: 900, fontSize: '1.1rem', color: 'var(--text-primary)' }}>
                Gemini Platform Architecture
              </div>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                Google Cloud x Google DeepMind Sprint Stack Mapping
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-muted)' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* 4 Architecture Layers mapped to Arun KG's Slide */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Layer 1: BUILD */}
          <div
            style={{
              padding: '14px 16px',
              borderRadius: 16,
              background: 'rgba(66, 133, 244, 0.08)',
              border: '1.5px solid rgba(66, 133, 244, 0.25)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
              <Cpu size={16} color="#4285F4" />
              <span style={{ fontWeight: 900, fontSize: '0.86rem', color: '#4285F4' }}>
                1. BUILD LAYER (Multimodal Models &amp; Grounding)
              </span>
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              • <strong>Gemini 3.8 / 2.5 Flash Vision:</strong> Reads reflective foil blister packs, extracts active pharmaceutical salts &amp; dosages.<br />
              • <strong>Tools &amp; Grounding:</strong> RAG grounded in PMBJP Jan Aushadhi Government Database &amp; CDSCO Indian Drug Taxonomy.<br />
              • <strong>A2UI &amp; Spatial Grounding:</strong> Dynamic AR bounding box projection on user's table + Vernacular Fridge Magnet UI.
            </div>
          </div>

          {/* Layer 2: SCALE */}
          <div
            style={{
              padding: '14px 16px',
              borderRadius: 16,
              background: 'rgba(52, 168, 83, 0.08)',
              border: '1.5px solid rgba(52, 168, 83, 0.25)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
              <Server size={16} color="#34A853" />
              <span style={{ fontWeight: 900, fontSize: '0.86rem', color: '#34A853' }}>
                2. SCALE LAYER (Runtime &amp; Memory Bank)
              </span>
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              • <strong>Google Cloud Run:</strong> Serverless autoscaling container runtime on Google Cloud Platform.<br />
              • <strong>Agent Memory Bank:</strong> Persistent profiles for family members (Dad, Mom, Grandma) tracking active prescriptions and timetable routines.<br />
              • <strong>Agent Sessions:</strong> Stateful clinical reconciliation sessions.
            </div>
          </div>

          {/* Layer 3: GOVERN */}
          <div
            style={{
              padding: '14px 16px',
              borderRadius: 16,
              background: 'rgba(234, 67, 53, 0.08)',
              border: '1.5px solid rgba(234, 67, 53, 0.25)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
              <ShieldCheck size={16} color="#EA4335" />
              <span style={{ fontWeight: 900, fontSize: '0.86rem', color: '#EA4335' }}>
                3. GOVERN LAYER (Model Armor &amp; Clinical Safety)
              </span>
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              • <strong>Model Armor &amp; Dosage Guardrails:</strong> Deterministic toxicity checks enforcing safe paracetamol thresholds (1,000mg/dose, 2,000mg/day).<br />
              • <strong>Agent Compliance:</strong> Strict pharmacokinetic separation rules (e.g. 4-hour window between Thyroid hormone &amp; Calcium).<br />
              • <strong>Active Uncertainty Loop:</strong> Calibrated confidence rejection (&lt;95% or glare) triggering human-in-the-loop review.
            </div>
          </div>

          {/* Layer 4: OPTIMIZE */}
          <div
            style={{
              padding: '14px 16px',
              borderRadius: 16,
              background: 'rgba(251, 188, 4, 0.08)',
              border: '1.5px solid rgba(251, 188, 4, 0.35)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
              <Activity size={16} color="#F59E0B" />
              <span style={{ fontWeight: 900, fontSize: '0.86rem', color: '#F59E0B' }}>
                4. OPTIMIZE LAYER (Live Observability &amp; Telemetry)
              </span>
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              • <strong>Real Backend API Calls:</strong> Powered by official <code>google-genai</code> SDK with live API key.<br />
              • <strong>Live Telemetry:</strong> Real-time latency tracking (~700ms), token usage, and calibrated vision confidence.
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{ marginTop: 18, textAlign: 'center' }}>
          <button
            onClick={onClose}
            style={{
              border: 'none',
              background: 'var(--card-subtle)',
              color: 'var(--text-primary)',
              padding: '8px 24px',
              borderRadius: 12,
              fontWeight: 800,
              fontSize: '0.82rem',
              cursor: 'pointer',
            }}
          >
            Close Architecture View
          </button>
        </div>
      </div>
    </div>
  );
};
