import React, { useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Download,
  ExternalLink,
  FileCheck,
  FileText,
  Mic,
  RefreshCw,
  Sparkles,
  Upload,
} from 'lucide-react';
import { pillguardApi } from '../api_pillguard';
import type { DiscrepancyItem, MultimodalCrossCheckResponse } from '../types_pillguard';

interface Props {
  tableMedicines: string[];
}

export const MultimodalCrossCheckView: React.FC<Props> = ({ tableMedicines }) => {
  const [prescriptionText, setPrescriptionText] = useState(
    'Rx: Dr. Sharma, Apollo Hospital\n1. Tab Glycomet 500 SR - 1 OD post breakfast\n2. Tab Telma 40 - 1 OD morning\n3. Tab Atorva 10 - 1 OD bedtime\n(Note: Discontinue old painkillers. Take heart medicines regularly.)'
  );
  const [voiceNote, setVoiceNote] = useState(
    'Amma takes the thyroid tablet after breakfast with morning tea, and Voveran on an empty stomach when joints hurt.'
  );

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<MultimodalCrossCheckResponse | null>(null);

  const handleRunCrossCheck = async () => {
    setLoading(true);
    try {
      const res = await pillguardApi.crossCheck(tableMedicines, prescriptionText, voiceNote);
      setResult(res);
    } catch (err: any) {
      alert(`Cross-check error: ${err?.message || err}`);
    } finally {
      setLoading(false);
    }
  };

  const handleLoadSampleFever = () => {
    setPrescriptionText(
      'Apollo Clinic - Dr. Ramesh Sharma, M.D. (Internal Medicine)\nPatient: Grandma Kamala Devi (Age: 82 / F)\nDiagnosis: Viral Fever & Knee Osteoarthritis\n\nRx:\n1. Tab Dolo 650 mg - 1 tab TDS after meals for fever > 100°F\n2. Tab Pan 40 mg - 1 tab OD morning 30 mins before breakfast\n3. Tab Combiflam - 1 tab SOS for severe knee joint pain after food\n4. Tab Shelcal 500 mg - 1 tab OD bedtime\n\n(Critical Warning: Do not take Calpol 650 or other paracetamol brands while taking Dolo 650!)'
    );
    setVoiceNote(
      'Grandma has high fever so caregiver gave Dolo 650 and also found an old strip of Calpol 650 on the table and gave both, not knowing both are paracetamol.'
    );
  };

  return (
    <div style={{ padding: '0 16px 20px' }}>
      {/* Title */}
      <div style={{ marginBottom: 14 }}>
        <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--blue)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          Multimodal Fusion Engine
        </div>
        <div style={{ fontWeight: 900, fontSize: '1.2rem', color: 'var(--text-primary)' }}>
          Strips + Prescription + Voice Cross-Check
        </div>
        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>
          Cross-aligns table blister packs with Doctor's handwritten Rx and verbal habits
        </div>
      </div>

      {/* 3 Modality Input Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 16 }}>
        {/* Modality 1: Table Strips */}
        <div className="app-card" style={{ marginBottom: 0, padding: '14px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              1. Physical Strips on Table ({tableMedicines.length})
            </span>
            <span style={{ fontSize: '0.66rem', color: 'var(--emerald)', fontWeight: 800, background: 'var(--emerald-light)', padding: '2px 6px', borderRadius: 4 }}>
              Vision Grounded
            </span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {tableMedicines.map((m, idx) => (
              <span
                key={idx}
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  padding: '3px 8px',
                  borderRadius: 6,
                  background: 'var(--card-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                💊 {m}
              </span>
            ))}
          </div>
        </div>

        {/* Modality 2: Doctor's Prescription Slip */}
        <div className="app-card" style={{ marginBottom: 0, padding: '14px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              2. Doctor's Handwritten Prescription (Rx)
            </span>
            <span style={{ fontSize: '0.66rem', color: 'var(--blue)', fontWeight: 800, background: 'var(--blue-light)', padding: '2px 6px', borderRadius: 4 }}>
              Doctor's Intent
            </span>
          </div>
          <textarea
            value={prescriptionText}
            onChange={(e) => setPrescriptionText(e.target.value)}
            rows={3}
            style={{
              width: '100%',
              padding: '8px 10px',
              borderRadius: 10,
              border: '1px solid var(--border)',
              background: 'var(--card-subtle)',
              color: 'var(--text-primary)',
              fontSize: '0.78rem',
              fontFamily: 'var(--font-mono)',
              lineHeight: 1.4,
              resize: 'vertical',
            }}
            placeholder="Type or scan doctor's written prescription slip..."
          />
        </div>

        {/* Modality 3: Caregiver Voice Note */}
        <div className="app-card" style={{ marginBottom: 0, padding: '14px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              3. Caregiver Verbal Voice Note
            </span>
            <span style={{ fontSize: '0.66rem', color: 'var(--warn)', fontWeight: 800, background: 'var(--warn-light)', padding: '2px 6px', borderRadius: 4 }}>
              Verbal Habit
            </span>
          </div>
          <input
            type="text"
            value={voiceNote}
            onChange={(e) => setVoiceNote(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 10px',
              borderRadius: 10,
              border: '1px solid var(--border)',
              background: 'var(--card-subtle)',
              color: 'var(--text-primary)',
              fontSize: '0.78rem',
            }}
            placeholder="Voice transcript: e.g. Amma takes white pill with tea..."
          />
        </div>
      </div>

      {/* Action Button & Sample Buttons */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <button
          onClick={handleRunCrossCheck}
          disabled={loading}
          style={{
            flex: 1.5,
            border: 'none',
            background: 'linear-gradient(135deg, var(--blue), #0369a1)',
            color: '#ffffff',
            padding: '11px',
            borderRadius: 14,
            fontWeight: 800,
            fontSize: '0.84rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            boxShadow: '0 4px 12px rgba(2, 132, 199, 0.35)',
          }}
        >
          {loading ? <RefreshCw size={15} className="spin" /> : <Sparkles size={15} />}
          <span>Run Multimodal Cross-Check</span>
        </button>

        <button
          onClick={handleLoadSampleFever}
          style={{
            flex: 1,
            border: '1px solid var(--border)',
            background: 'var(--card-bg)',
            color: 'var(--text-secondary)',
            padding: '11px',
            borderRadius: 14,
            fontWeight: 700,
            fontSize: '0.76rem',
            cursor: 'pointer',
          }}
          title="Auto-fill Dr. Sharma's real prescription text"
        >
          Load Dr. Sharma Rx Case
        </button>
      </div>

      {/* Real Doctor Prescription Asset Download Pill */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'var(--card-subtle)',
          border: '1px solid var(--border)',
          borderRadius: 12,
          padding: '8px 12px',
          marginBottom: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
          <FileText size={14} color="var(--blue)" />
          <span>Real Rx Slip Image (Apollo Clinic • Dr. Ramesh Sharma, MD)</span>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <a
            href="/sample_prescriptions/dr_sharma_clinic_prescription.png"
            download="dr_sharma_clinic_prescription.png"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              fontSize: '0.67rem',
              fontWeight: 800,
              color: 'var(--blue)',
              background: 'rgba(2, 132, 199, 0.12)',
              border: '1px solid rgba(2, 132, 199, 0.3)',
              padding: '4px 8px',
              borderRadius: 6,
              textDecoration: 'none',
            }}
            title="Download PNG to device"
          >
            <Download size={11} />
            <span>Download Rx</span>
          </a>
          <a
            href="/sample_prescriptions/dr_sharma_clinic_prescription.png"
            target="_blank"
            rel="noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              fontSize: '0.67rem',
              fontWeight: 700,
              color: 'var(--text-muted)',
              background: 'var(--card-bg)',
              border: '1px solid var(--border)',
              padding: '4px 8px',
              borderRadius: 6,
              textDecoration: 'none',
            }}
            title="Open in new tab"
          >
            <ExternalLink size={11} />
            <span>View</span>
          </a>
        </div>
      </div>

      {/* Discrepancy Findings Results */}
      {result && (
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 10,
            }}
          >
            <span style={{ fontWeight: 800, fontSize: '0.88rem', color: 'var(--text-primary)' }}>
              Reconciliation Findings ({result.total_discrepancies} Discrepancies)
            </span>
            <span
              style={{
                fontSize: '0.7rem',
                fontWeight: 800,
                padding: '2px 8px',
                borderRadius: 999,
                background: result.total_discrepancies > 0 ? 'var(--danger-light)' : 'var(--emerald-light)',
                color: result.total_discrepancies > 0 ? 'var(--danger)' : 'var(--emerald)',
              }}
            >
              {result.total_discrepancies > 0 ? '⚠️ Discrepancies Found' : '✅ 100% Reconciled'}
            </span>
          </div>

          {result.discrepancies.length === 0 ? (
            <div
              style={{
                padding: '20px',
                textAlign: 'center',
                background: 'var(--emerald-light)',
                borderRadius: 16,
                color: 'var(--emerald)',
                fontSize: '0.84rem',
                fontWeight: 700,
              }}
            >
              <CheckCircle2 size={24} style={{ margin: '0 auto 6px' }} />
              <div>All 3 modalities align perfectly!</div>
              <div style={{ fontSize: '0.74rem', marginTop: 2, opacity: 0.9 }}>
                No stopped strips, missing prescriptions, or verbal misconceptions.
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {result.discrepancies.map((disc, idx) => (
                <div
                  key={idx}
                  className="app-card"
                  style={{
                    marginBottom: 0,
                    borderLeft: `4px solid ${disc.severity === 'CRITICAL' ? 'var(--danger)' : 'var(--warn)'}`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                    <span
                      style={{
                        fontSize: '0.64rem',
                        fontWeight: 900,
                        padding: '1px 5px',
                        borderRadius: 4,
                        background: disc.severity === 'CRITICAL' ? 'var(--danger-light)' : 'var(--warn-light)',
                        color: disc.severity === 'CRITICAL' ? 'var(--danger)' : 'var(--warn)',
                      }}
                    >
                      {disc.type}
                    </span>
                    <span style={{ fontSize: '0.66rem', color: 'var(--text-muted)' }}>
                      Modalities: {disc.modalities_involved.join(' + ')}
                    </span>
                  </div>

                  <div style={{ fontWeight: 800, fontSize: '0.88rem', color: 'var(--text-primary)', marginBottom: 4 }}>
                    {disc.title}
                  </div>

                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.45, marginBottom: 6 }}>
                    {disc.description}
                  </div>

                  <div
                    style={{
                      fontSize: '0.74rem',
                      fontWeight: 700,
                      color: disc.severity === 'CRITICAL' ? 'var(--danger)' : 'var(--warn)',
                    }}
                  >
                    👉 <strong>Directive:</strong> {disc.action}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
