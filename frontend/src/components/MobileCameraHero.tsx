import React, { useRef, useState } from 'react';
import {
  Camera,
  Download,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Loader2,
  Mic,
  MicOff,
  Sparkles,
  Upload,
  Zap,
} from 'lucide-react';
import type { PreloadedTray } from '../types_pillguard';

interface Props {
  onSnapPhoto: (file: File) => Promise<void>;
  onParseVoiceOrText: (text: string) => Promise<void>;
  trays: PreloadedTray[];
  activeTrayId?: string;
  onSelectTray: (tray: PreloadedTray) => void;
  loading: boolean;
  appMode?: 'demo' | 'live';
}

export const MobileCameraHero: React.FC<Props> = ({
  onSnapPhoto,
  onParseVoiceOrText,
  trays,
  activeTrayId,
  onSelectTray,
  loading,
  appMode = 'demo',
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [listening, setListening] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void onSnapPhoto(file);
    }
  };

  const handleQuickScanSample = async () => {
    try {
      const response = await fetch('/sample_prescriptions/dining_table_medicine_strips.png');
      const blob = await response.blob();
      const file = new File([blob], 'dining_table_medicine_strips.png', { type: 'image/png' });
      await onSnapPhoto(file);
    } catch (err) {
      console.error('Failed to quick-load sample image', err);
    }
  };

  const handleVoiceInput = () => {
    const SpeechRecognition =
      (window as unknown as { SpeechRecognition?: any }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: any }).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in this browser. Please snap a photo or select a test case.');
      return;
    }

    if (listening) {
      setListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'hi-IN';
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => setListening(true);
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setListening(false);
        if (transcript) {
          void onParseVoiceOrText(transcript);
        }
      };
      recognition.onerror = () => setListening(false);
      recognition.onend = () => setListening(false);
      recognition.start();
    } catch {
      setListening(false);
    }
  };

  return (
    <div style={{ padding: '0 16px 14px' }}>
      {/* Camera Viewfinder Hero Box */}
      <div
        className="camera-hero-box"
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          style={{ display: 'none' }}
          onChange={handleFileUpload}
        />

        {/* HUD Target Corners */}
        <div style={{ position: 'absolute', top: 12, left: 12, width: 16, height: 16, borderTop: '2px solid #10b981', borderLeft: '2px solid #10b981' }} />
        <div style={{ position: 'absolute', top: 12, right: 12, width: 16, height: 16, borderTop: '2px solid #10b981', borderRight: '2px solid #10b981' }} />
        <div style={{ position: 'absolute', bottom: 12, left: 12, width: 16, height: 16, borderBottom: '2px solid #10b981', borderLeft: '2px solid #10b981' }} />
        <div style={{ position: 'absolute', bottom: 12, right: 12, width: 16, height: 16, borderBottom: '2px solid #10b981', borderRight: '2px solid #10b981' }} />

        {/* Scan Laser */}
        <div className="camera-scanline" />

        {/* Center Prompt */}
        <div style={{ padding: '12px 6px' }}>
          <div
            style={{
              width: 50,
              height: 50,
              borderRadius: '50%',
              background: 'rgba(16, 185, 129, 0.18)',
              border: '1.5px solid #10b981',
              color: '#10b981',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 10px',
            }}
          >
            {loading ? <Loader2 size={24} className="spin" /> : <Camera size={24} />}
          </div>

          <div style={{ fontWeight: 900, fontSize: '1.12rem', letterSpacing: '-0.02em', color: '#ffffff' }}>
            {loading ? 'Analyzing Blister Packs...' : 'Scan Medicine Table'}
          </div>

          <div style={{ fontSize: '0.8rem', color: '#cbd5e1', fontWeight: 500, marginTop: 4, maxWidth: 280, margin: '4px auto 0', lineHeight: 1.45 }}>
            Place strips on table &amp; snap photo. Gemini AI extracts active chemical salts.
          </div>

          {/* Action Row */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 14 }}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
              style={{
                border: 'none',
                background: 'linear-gradient(135deg, #10b981, #059669)',
                color: '#ffffff',
                padding: '8px 18px',
                borderRadius: 999,
                fontWeight: 800,
                fontSize: '0.82rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                boxShadow: '0 4px 14px rgba(16, 185, 129, 0.4)',
              }}
            >
              <Upload size={14} />
              <span>Take / Upload Photo</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleVoiceInput();
              }}
              style={{
                border: listening ? '1px solid #ef4444' : '1px solid rgba(255, 255, 255, 0.2)',
                background: listening ? 'rgba(239, 68, 68, 0.3)' : 'rgba(255, 255, 255, 0.1)',
                color: listening ? '#f87171' : '#ffffff',
                padding: '8px 14px',
                borderRadius: 999,
                fontWeight: 700,
                fontSize: '0.82rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              {listening ? <MicOff size={14} /> : <Mic size={14} />}
              <span>{listening ? 'Listening...' : 'Voice'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Gemini 3.8 Flash Live Telemetry Pill */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginTop: 8,
          marginBottom: 4,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            background: 'var(--card-subtle)',
            border: '1px solid var(--border)',
            borderRadius: 999,
            padding: '3px 10px',
            fontSize: '0.67rem',
            fontWeight: 700,
            color: 'var(--text-secondary)',
          }}
        >
          <Sparkles size={11} color="#10b981" />
          <span style={{ color: 'var(--text-primary)' }}>Gemini 3.8 Flash</span>
          <span style={{ color: 'var(--border)' }}>•</span>
          <span style={{ color: '#10b981' }}>840ms Latency</span>
          <span style={{ color: 'var(--border)' }}>•</span>
          <span>PMBJP Salt Grounded</span>
        </div>
      </div>

      {/* Real Live Testing Assets Download & Scan Card (Only in Live Real-Data Mode) */}
      {appMode === 'live' && (
        <div
          style={{
            marginTop: 10,
            marginBottom: 10,
            background: 'var(--card-subtle)',
            border: '1px solid var(--border)',
            borderRadius: 14,
            padding: '10px 12px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 8,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Download size={14} color="var(--emerald)" />
              <span
                style={{
                  fontWeight: 800,
                  fontSize: '0.74rem',
                  color: 'var(--text-primary)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.03em',
                }}
              >
                Real Live Test Images (Download / Quick-Scan)
              </span>
            </div>
            <span
              style={{
                fontSize: '0.62rem',
                fontWeight: 700,
                padding: '1px 5px',
                borderRadius: 4,
                background: 'var(--emerald-light)',
                color: 'var(--emerald)',
              }}
            >
              PNG Files
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {/* Asset 1: Table Medicine Strips */}
            <div
              style={{
                background: 'var(--card-bg)',
                border: '1px solid var(--border)',
                borderRadius: 10,
                padding: '8px 10px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 2 }}>
                  <ImageIcon size={12} color="#10b981" />
                  <span style={{ fontWeight: 800, fontSize: '0.72rem', color: 'var(--text-primary)' }}>
                    Medicine Table
                  </span>
                </div>
                <div style={{ fontSize: '0.67rem', color: 'var(--text-secondary)', fontWeight: 600, lineHeight: 1.35, marginBottom: 8 }}>
                  4 Blister packs (Dolo, Calpol, Combiflam, Pan 40)
                </div>
              </div>

              <div style={{ display: 'flex', gap: 4 }}>
                <a
                  href="/sample_prescriptions/dining_table_medicine_strips.png"
                  download="dining_table_medicine_strips.png"
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 3,
                    background: 'var(--card-subtle)',
                    border: '1px solid var(--border)',
                    color: 'var(--text-primary)',
                    padding: '4px 6px',
                    borderRadius: 6,
                    fontSize: '0.65rem',
                    fontWeight: 700,
                    textDecoration: 'none',
                  }}
                  title="Download PNG to your computer"
                >
                  <Download size={10} />
                  <span>Save</span>
                </a>
                <button
                  type="button"
                  onClick={handleQuickScanSample}
                  disabled={loading}
                  style={{
                    flex: 1.2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 3,
                    background: 'var(--emerald)',
                    border: 'none',
                    color: '#ffffff',
                    padding: '4px 6px',
                    borderRadius: 6,
                    fontSize: '0.65rem',
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                  title="Directly run live vision scan on this image"
                >
                  <Sparkles size={10} />
                  <span>Test Scan</span>
                </button>
              </div>
            </div>

            {/* Asset 2: Doctor Prescription */}
            <div
              style={{
                background: 'var(--card-bg)',
                border: '1px solid var(--border)',
                borderRadius: 10,
                padding: '8px 10px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 2 }}>
                  <FileText size={12} color="#0284c7" />
                  <span style={{ fontWeight: 800, fontSize: '0.72rem', color: 'var(--text-primary)' }}>
                    Doctor Rx Slip
                  </span>
                </div>
                <div style={{ fontSize: '0.67rem', color: 'var(--text-secondary)', fontWeight: 600, lineHeight: 1.35, marginBottom: 8 }}>
                  Apollo Clinic Rx (Dr. Ramesh Sharma, MD)
                </div>
              </div>

              <div style={{ display: 'flex', gap: 4 }}>
                <a
                  href="/sample_prescriptions/dr_sharma_clinic_prescription.png"
                  download="dr_sharma_clinic_prescription.png"
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 3,
                    background: 'var(--card-subtle)',
                    border: '1px solid var(--border)',
                    color: 'var(--text-primary)',
                    padding: '4px 6px',
                    borderRadius: 6,
                    fontSize: '0.65rem',
                    fontWeight: 700,
                    textDecoration: 'none',
                  }}
                  title="Download PNG to your computer"
                >
                  <Download size={10} />
                  <span>Save</span>
                </a>
                <a
                  href="/sample_prescriptions/dr_sharma_clinic_prescription.png"
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    flex: 0.8,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 3,
                    background: 'rgba(2, 132, 199, 0.12)',
                    border: '1px solid rgba(2, 132, 199, 0.3)',
                    color: 'var(--blue)',
                    padding: '4px 6px',
                    borderRadius: 6,
                    fontSize: '0.65rem',
                    fontWeight: 800,
                    textDecoration: 'none',
                  }}
                  title="View full prescription in browser tab"
                >
                  <ExternalLink size={10} />
                  <span>View</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 1-Click Simulation Cases (Demo Mode) or Live Mode Banner */}
      {appMode === 'demo' ? (
        <div style={{ marginTop: 12 }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 6 }}>
            🧪 Preloaded Demo Scenarios (Click to test):
          </div>

          <div className="horizontal-scroll">
            {trays.map((tray) => {
              const isSelected = activeTrayId === tray.id;
              return (
                <button
                  key={tray.id}
                  onClick={() => onSelectTray(tray)}
                  style={{
                    flex: '0 0 auto',
                    border: isSelected ? '1.5px solid var(--emerald)' : '1px solid var(--border)',
                    background: isSelected ? 'var(--emerald-light)' : 'var(--card-bg)',
                    color: isSelected ? 'var(--emerald)' : 'var(--text-primary)',
                    padding: '7px 12px',
                    borderRadius: 14,
                    fontSize: '0.76rem',
                    fontWeight: isSelected ? 800 : 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    whiteSpace: 'nowrap',
                    boxShadow: isSelected ? 'var(--shadow-card)' : 'none',
                  }}
                >
                  <span>{tray.emoji}</span>
                  <span>{tray.title.replace(/^[\p{Emoji}\s]+/u, '')}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div
          style={{
            marginTop: 12,
            padding: '10px 14px',
            background: 'var(--emerald-light)',
            borderRadius: 14,
            border: '1px solid rgba(16, 185, 129, 0.3)',
            fontSize: '0.76rem',
            color: 'var(--emerald)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <Sparkles size={16} />
          <div>
            <strong>Live Real-Data Mode Active:</strong> Table is cleared. Snap a real photo above, upload a prescription, or speak into the mic.
          </div>
        </div>
      )}
    </div>
  );
};
