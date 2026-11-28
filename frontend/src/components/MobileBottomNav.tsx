import React from 'react';
import {
  AlertOctagon,
  Calendar,
  Camera,
  Clock,
  GitCompare,
  PiggyBank,
  Sparkles,
} from 'lucide-react';

export type MobileTab = 'table' | 'hazards' | 'schedule' | 'crosscheck' | 'savings';

interface Props {
  activeTab: MobileTab;
  onSelectTab: (tab: MobileTab) => void;
  hazardCount: number;
}

export const MobileBottomNav: React.FC<Props> = ({
  activeTab,
  onSelectTab,
  hazardCount,
}) => {
  return (
    <nav className="bottom-nav" style={{ gridTemplateColumns: 'repeat(5, 1fr)' }}>
      {/* Tab 1: Table */}
      <button
        onClick={() => onSelectTab('table')}
        className={`nav-tab-btn ${activeTab === 'table' ? 'active' : ''}`}
      >
        <Camera size={18} />
        <span className="nav-tab-label">Table</span>
      </button>

      {/* Tab 2: Hazards */}
      <button
        onClick={() => onSelectTab('hazards')}
        className={`nav-tab-btn ${activeTab === 'hazards' ? 'active' : ''}`}
      >
        <AlertOctagon size={18} />
        <span className="nav-tab-label">Hazards</span>
        {hazardCount > 0 && <span className="nav-tab-badge">{hazardCount}</span>}
      </button>

      {/* Tab 3: Schedule */}
      <button
        onClick={() => onSelectTab('schedule')}
        className={`nav-tab-btn ${activeTab === 'schedule' ? 'active' : ''}`}
      >
        <Clock size={18} />
        <span className="nav-tab-label">Schedule</span>
      </button>

      {/* Tab 4: Multimodal Cross-Check */}
      <button
        onClick={() => onSelectTab('crosscheck')}
        className={`nav-tab-btn ${activeTab === 'crosscheck' ? 'active' : ''}`}
        title="Cross-check physical strips against doctor's handwritten Rx slip and voice notes"
      >
        <GitCompare size={18} />
        <span className="nav-tab-label">Doctor Rx</span>
      </button>

      {/* Tab 5: Savings */}
      <button
        onClick={() => onSelectTab('savings')}
        className={`nav-tab-btn ${activeTab === 'savings' ? 'active' : ''}`}
      >
        <PiggyBank size={18} />
        <span className="nav-tab-label">Savings</span>
      </button>
    </nav>
  );
};
