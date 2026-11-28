import React from 'react';
import {
  AlertTriangle,
  Battery,
  Flame,
  Heart,
  Moon,
  Plus,
  RotateCcw,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  UserPlus,
  Users,
  Wifi,
  Zap,
} from 'lucide-react';
import type { FamilyMember } from '../types_pillguard';

interface Props {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  appMode: 'demo' | 'live';
  onToggleAppMode: (mode: 'demo' | 'live') => void;
  onResetData?: () => void;
  members: FamilyMember[];
  activeMemberId: string;
  onSelectMember: (id: string) => void;
  onOpenFamilyModal: () => void;
  onOpenArchModal?: () => void;
  hazardCount: number;
  isDesktop?: boolean;
}

export const MobileHeader: React.FC<Props> = ({
  theme,
  onToggleTheme,
  appMode,
  onToggleAppMode,
  onResetData,
  members,
  activeMemberId,
  onSelectMember,
  onOpenFamilyModal,
  onOpenArchModal,
  hazardCount,
  isDesktop = false,
}) => {
  return (
    <div style={{ padding: isDesktop ? '4px 16px 8px' : '8px 16px 12px' }}>
      {/* iOS Status Bar Mockup (Only in Mobile Phone Shell) */}
      {!isDesktop && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '0.78rem',
            fontWeight: 700,
            color: 'var(--text-secondary)',
            marginBottom: 6,
            padding: '0 4px',
          }}
        >
          <span>9:41</span>
          <div className="device-island">
            <div className="device-island-dot" />
            <div className="device-island-lens" />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Wifi size={13} />
            <Battery size={15} />
          </div>
        </div>
      )}

      {/* Top Bar with Demo/Live Mode Switcher */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: 8,
          marginBottom: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 12,
              background: 'linear-gradient(135deg, #059669, #10b981)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              boxShadow: '0 4px 12px var(--emerald-glow)',
            }}
          >
            <Heart size={18} fill="#ffffff" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span
                style={{
                  fontSize: '1.18rem',
                  fontWeight: 900,
                  letterSpacing: '-0.03em',
                  color: 'var(--text-primary)',
                }}
              >
                PillGuard
              </span>
              <span
                style={{
                  fontSize: '0.62rem',
                  fontWeight: 800,
                  padding: '2px 5px',
                  borderRadius: 5,
                  background: 'var(--emerald-light)',
                  color: 'var(--emerald)',
                }}
              >
                AI
              </span>
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
              Family Medicine Safety
            </div>
          </div>
        </div>

        {/* Demo/Live Switcher & Theme */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {/* Demo vs Live Mode Pill */}
          <div
            style={{
              display: 'flex',
              background: 'var(--card-subtle)',
              padding: '2px',
              borderRadius: 10,
              border: '1px solid var(--border)',
            }}
          >
            <button
              onClick={() => onToggleAppMode('demo')}
              style={{
                border: 'none',
                background: appMode === 'demo' ? 'var(--card-bg)' : 'transparent',
                color: appMode === 'demo' ? 'var(--blue)' : 'var(--text-muted)',
                fontWeight: appMode === 'demo' ? 800 : 600,
                fontSize: '0.68rem',
                padding: '4px 8px',
                borderRadius: 8,
                cursor: 'pointer',
              }}
              title="Demo Mode with verified sample family data"
            >
              🧪 Demo
            </button>
            <button
              onClick={() => onToggleAppMode('live')}
              style={{
                border: 'none',
                background: appMode === 'live' ? 'var(--emerald)' : 'transparent',
                color: appMode === 'live' ? '#ffffff' : 'var(--text-muted)',
                fontWeight: appMode === 'live' ? 800 : 600,
                fontSize: '0.68rem',
                padding: '4px 8px',
                borderRadius: 8,
                cursor: 'pointer',
              }}
              title="Live Mode for real photo scans and real inputs"
            >
              ⚡ Live
            </button>
          </div>

          {/* Reset Demo / Live Data Button */}
          {onResetData && (
            <button
              onClick={onResetData}
              style={{
                border: '1px solid var(--border)',
                background: 'var(--card-subtle)',
                color: 'var(--text-secondary)',
                padding: '4px 8px',
                borderRadius: 8,
                fontSize: '0.68rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 4,
              }}
              title={
                appMode === 'demo'
                  ? 'Reset Demo Scenarios to default (Grandma, Dad, Mom)'
                  : 'Reset Live Data to fresh clean table'
              }
            >
              <RotateCcw size={11} />
              <span>Reset</span>
            </button>
          )}

          {/* Architecture Modal Trigger */}
          {onOpenArchModal && (
            <button
              onClick={onOpenArchModal}
              style={{
                border: '1px solid rgba(66, 133, 244, 0.4)',
                background: 'rgba(66, 133, 244, 0.1)',
                color: '#4285F4',
                padding: '4px 8px',
                borderRadius: 8,
                fontSize: '0.68rem',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 4,
              }}
              title="View Gemini Platform 4-Layer Architecture (Build, Scale, Govern, Optimize)"
            >
              <Sparkles size={11} />
              <span>ⓘ Architecture</span>
            </button>
          )}

          <button
            onClick={onToggleTheme}
            style={{
              border: 'none',
              background: 'var(--card-subtle)',
              padding: '6px',
              borderRadius: 10,
              cursor: 'pointer',
              color: 'var(--text-secondary)',
            }}
            title="Toggle Dark/Light"
          >
            {theme === 'dark' ? <Sun size={14} color="#fbbf24" /> : <Moon size={14} />}
          </button>
        </div>
      </div>

      {/* Dynamic Family Members Bar (Max 3) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          background: 'var(--card-subtle)',
          padding: '3px',
          borderRadius: 14,
          border: '1px solid var(--border-subtle)',
        }}
      >
        {members.map((m) => {
          const isSelected = activeMemberId === m.id;
          return (
            <button
              key={m.id}
              onClick={() => onSelectMember(m.id)}
              style={{
                flex: 1,
                border: 'none',
                background: isSelected ? 'var(--card-bg)' : 'transparent',
                color: isSelected ? 'var(--text-primary)' : 'var(--text-muted)',
                fontWeight: isSelected ? 800 : 600,
                fontSize: '0.74rem',
                padding: '6px 4px',
                borderRadius: 11,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 4,
                boxShadow: isSelected ? 'var(--shadow-card)' : 'none',
                transition: 'all 0.15s ease',
              }}
            >
              <span>{m.avatar}</span>
              <span>{m.name}</span>
            </button>
          );
        })}

        {/* Manage / Add Family Member Button */}
        <button
          onClick={onOpenFamilyModal}
          style={{
            border: 'none',
            background: 'transparent',
            color: 'var(--emerald)',
            padding: '6px 8px',
            borderRadius: 10,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          title="Manage family members (Max 3)"
        >
          {members.length < 3 ? <Plus size={16} /> : <Settings size={15} />}
        </button>
      </div>
    </div>
  );
};
