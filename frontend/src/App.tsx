/**
 * =============================================================================
 * PILLGUARD AI — Multimodal Family Medicine Safety & Salt Duplication Engine
 * Google DeepMind Hackathon Architecture
 * Features:
 * 1. Demo Mode (3 sample people: Dad, Mom, Grandma) vs Live Mode (Only Grandma, empty)
 * 2. Dynamic Family Members Management (Add / Edit / Remove, Max 3)
 * 3. Spatial "Dining Table" Grounding & AR Bounding Box Overlays
 * 4. Uncertainty-Aware Active Vision Loop (Foil Glare & Confidence Clarification)
 * 5. Multimodal Cross-Check (Strips + Doctor's Rx Slip + Caregiver Voice Note)
 * 6. Vernacular Audio-Visual "Fridge Magnet" Generator (Hindi, Tamil, Telugu, English)
 * 7. Grounded Pharmacokinetic & Generic Substitution Engine (Zero-Hallucination RAG)
 * =============================================================================
 */

import React, { useCallback, useEffect, useState } from 'react';
import { GitCompare, Monitor, Smartphone, Sparkles } from 'lucide-react';
import { pillguardApi } from './api_pillguard';
import { FamilyManagerModal } from './components/FamilyManagerModal';
import { FridgeMagnetModal } from './components/FridgeMagnetModal';
import { GeminiArchitectureModal } from './components/GeminiArchitectureModal';
import { MobileBottomNav, type MobileTab } from './components/MobileBottomNav';
import { MobileCameraHero } from './components/MobileCameraHero';
import { MobileHazardsView } from './components/MobileHazardsView';
import { MobileHeader } from './components/MobileHeader';
import { MobileSavingsView } from './components/MobileSavingsView';
import { MobileScheduleView } from './components/MobileScheduleView';
import { MobileTableStrips } from './components/MobileTableStrips';
import { MultimodalCrossCheckView } from './components/MultimodalCrossCheckView';
import type {
  FamilyMember,
  PillGuardAnalysisResponse,
  PreloadedTray,
} from './types_pillguard';

// 1. Preloaded Demo Sample Data (3 people)
export const DEMO_MEMBERS: FamilyMember[] = [
  {
    id: 'dad',
    name: 'Dad',
    relation: 'Father',
    age: 68,
    avatar: '👴',
    conditions: ['High BP', 'Type-2 Diabetes', 'Heart Health'],
    medicines: ['Metformin 500', 'Telma 40', 'Atorva 10', 'Ecosprin 75', 'Pan 40'],
  },
  {
    id: 'mom',
    name: 'Mom',
    relation: 'Mother',
    age: 64,
    avatar: '👵',
    conditions: ['Thyroid', 'Calcium Deficit', 'Acid Reflux'],
    medicines: ['Thyronorm 50mcg', 'Shelcal 500', 'Pantocid 40', 'Voveran 50'],
  },
  {
    id: 'grandma',
    name: 'Grandma',
    relation: 'Grandmother',
    age: 82,
    avatar: '🧓',
    conditions: ['Monsoon Fever', 'Joint Pain'],
    medicines: ['Dolo 650', 'Calpol 650', 'Combiflam', 'Pan 40'],
  },
];

// 2. Initial Live Real Data (ONLY Grandma, zero sample medicines)
export const INITIAL_LIVE_MEMBERS: FamilyMember[] = [
  {
    id: 'grandma',
    name: 'Grandma',
    relation: 'Grandmother',
    age: 82,
    avatar: '🧓',
    conditions: [],
    medicines: [], // Clean empty table for real vision scans/inputs
  },
];

// Helper to sanitize and initialize clean live members
function getCleanLiveMembers(): FamilyMember[] {
  // Purge legacy storage keys that previously held sample data
  try {
    localStorage.removeItem('pillguard_live_members');
    localStorage.removeItem('pillguard_live_members_v2');
  } catch {}

  try {
    const saved = localStorage.getItem('pillguard_live_members_v3');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Ensure no legacy demo drugs or demo profiles (Dad/Mom from old default) exist
        const sampleDrugs = [
          'Dolo 650',
          'Calpol 650',
          'Combiflam',
          'Thyronorm 50mcg',
          'Shelcal 500',
          'Metformin 500',
          'Telma 40',
        ];
        const isPolluted = parsed.some(
          (m: FamilyMember) =>
            (m.id === 'dad' || m.id === 'mom') ||
            (m.medicines && m.medicines.some((med) => sampleDrugs.includes(med)))
        );
        if (!isPolluted) {
          return parsed;
        }
      }
    }
  } catch {}

  return [
    {
      id: 'grandma',
      name: 'Grandma',
      relation: 'Grandmother',
      age: 82,
      avatar: '🧓',
      conditions: [],
      medicines: [],
    },
  ];
}

export function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('pillguard_theme');
    return saved === 'dark' ? 'dark' : 'light';
  });

  const [appMode, setAppMode] = useState<'demo' | 'live'>('demo');
  const [presentationMode, setPresentationMode] = useState<'phone' | 'desktop'>('phone');
  const [activeTab, setActiveTab] = useState<MobileTab>('table');
  const [desktopActiveTab, setDesktopActiveTab] = useState<'hazards' | 'schedule' | 'crosscheck' | 'savings'>('hazards');

  // Demo members state (all 3 people)
  const [demoMembers, setDemoMembers] = useState<FamilyMember[]>(DEMO_MEMBERS);

  // Live members state (strictly ONLY Grandma by default, with clean empty medicines)
  const [liveMembers, setLiveMembers] = useState<FamilyMember[]>(getCleanLiveMembers);

  const [activeMemberId, setActiveMemberId] = useState<string>('grandma');
  const [isFamilyModalOpen, setIsFamilyModalOpen] = useState(false);
  const [isFridgeMagnetOpen, setIsFridgeMagnetOpen] = useState(false);
  const [isArchModalOpen, setIsArchModalOpen] = useState(false);

  const [trays, setTrays] = useState<PreloadedTray[]>([]);
  const [activeTrayId, setActiveTrayId] = useState<string>('paracetamol_overdose');
  const [medicines, setMedicines] = useState<string[]>(['Dolo 650', 'Calpol 650', 'Combiflam', 'Pan 40']);

  const [analysis, setAnalysis] = useState<PillGuardAnalysisResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Shared state for excluded duplicate brands (synced across Schedule and Fridge Magnet)
  const [excludedBrands, setExcludedBrands] = useState<string[]>([]);

  const handlePickBrand = (pickedBrand: string, otherBrand: string) => {
    setExcludedBrands((prev) => {
      const next = prev.filter((b) => b !== pickedBrand);
      if (!next.includes(otherBrand)) {
        next.push(otherBrand);
      }
      return next;
    });
  };

  const handleUndoExclusion = (brandToRestore: string) => {
    setExcludedBrands((prev) => prev.filter((b) => b !== brandToRestore));
  };

  // Current active members list based on mode
  const currentMembers = appMode === 'demo' ? demoMembers : liveMembers;

  // Apply theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('pillguard_theme', theme);
  }, [theme]);

  // Persist clean live members
  useEffect(() => {
    if (appMode === 'live') {
      localStorage.setItem('pillguard_live_members_v3', JSON.stringify(liveMembers));
    }
  }, [liveMembers, appMode]);

  // Load preloaded clinical trays
  useEffect(() => {
    const fetchTrays = async () => {
      try {
        const t = await pillguardApi.getTrays();
        setTrays(t);
      } catch (err) {
        console.error('Failed to load clinical trays', err);
      }
    };
    void fetchTrays();
  }, []);

  // Run analysis whenever medicines change
  const runAnalysis = useCallback(async (medsToAnalyze: string[]) => {
    if (medsToAnalyze.length === 0) {
      setAnalysis(null);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await pillguardApi.analyze(medsToAnalyze);
      setAnalysis(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void runAnalysis(medicines);
  }, [medicines, runAnalysis]);

  // Toggle between Demo (Sample Data - 3 people) and Live (Real Data - preserves real data)
  const handleToggleAppMode = (mode: 'demo' | 'live') => {
    setAppMode(mode);
    setExcludedBrands([]);
    if (mode === 'live') {
      // Live mode: preserve whatever real medicines user added in Live mode
      const currentLive = liveMembers.length > 0 ? liveMembers : INITIAL_LIVE_MEMBERS;
      const targetMember = currentLive.find((m) => m.id === activeMemberId) || currentLive[0];
      setActiveMemberId(targetMember.id);
      setMedicines(targetMember.medicines || []);
      setActiveTrayId('');
    } else {
      // Demo mode: show all 3 demo people (Dad, Mom, Grandma) with preloaded sample data
      setDemoMembers(DEMO_MEMBERS);
      const targetMember = DEMO_MEMBERS.find((m) => m.id === 'grandma') || DEMO_MEMBERS[0];
      setActiveMemberId(targetMember.id);
      setMedicines(targetMember.medicines);
      setActiveTrayId('paracetamol_overdose');
    }
  };

  // Reset all data for current mode & defaults
  const handleResetData = () => {
    // 1. Reset Demo Members
    setDemoMembers(JSON.parse(JSON.stringify(DEMO_MEMBERS)));

    // 2. Clear live data from localStorage and reset live state
    try {
      localStorage.removeItem('pillguard_live_members_v3');
      localStorage.removeItem('pillguard_live_members_v2');
      localStorage.removeItem('pillguard_live_members');
    } catch {}
    setLiveMembers(JSON.parse(JSON.stringify(INITIAL_LIVE_MEMBERS)));

    // 3. Clear exclusions and errors
    setExcludedBrands([]);
    setError(null);

    // 4. Set active member and medicines based on current mode
    if (appMode === 'demo') {
      const targetMember = DEMO_MEMBERS.find((m) => m.id === 'grandma') || DEMO_MEMBERS[0];
      setActiveMemberId(targetMember.id);
      setMedicines(targetMember.medicines);
      setActiveTrayId('paracetamol_overdose');
    } else {
      const targetMember = INITIAL_LIVE_MEMBERS[0];
      setActiveMemberId(targetMember.id);
      setMedicines([]);
      setActiveTrayId('');
      setAnalysis(null);
    }
  };

  // Switch Active Family Member
  const handleSelectMember = (id: string) => {
    setActiveMemberId(id);
    setExcludedBrands([]);
    const member = currentMembers.find((m) => m.id === id);
    if (member) {
      if (appMode === 'demo') {
        setMedicines(member.medicines);
        if (id === 'grandma') setActiveTrayId('paracetamol_overdose');
        else if (id === 'mom') setActiveTrayId('thyroid_calcium_clash');
        else if (id === 'dad') setActiveTrayId('chronic_elderly_cabinet');
        else setActiveTrayId('');
      } else {
        // In Live mode: load this member's live medicines only (no mock trays)
        const liveMeds = member.medicines || [];
        setMedicines(liveMeds);
        setActiveTrayId('');
        if (liveMeds.length === 0) {
          setAnalysis(null);
        }
      }
    }
  };

  // Add Family Member (Max 3)
  const handleAddMember = (memberData: Omit<FamilyMember, 'id' | 'medicines'>) => {
    if (currentMembers.length >= 3) {
      alert('Maximum of 3 family members allowed.');
      return;
    }
    const newMember: FamilyMember = {
      ...memberData,
      id: `member-${Date.now()}`,
      medicines: [], // Starts clean and empty
    };

    if (appMode === 'live') {
      setLiveMembers((prev) => [...prev, newMember]);
    } else {
      setDemoMembers((prev) => [...prev, newMember]);
    }

    setActiveMemberId(newMember.id);
    setMedicines([]);
    setAnalysis(null);
    setActiveTrayId('');
  };

  // Edit Family Member
  const handleEditMember = (id: string, updates: Partial<FamilyMember>) => {
    if (appMode === 'live') {
      setLiveMembers((prev) => prev.map((m) => (m.id === id ? { ...m, ...updates } : m)));
    } else {
      setDemoMembers((prev) => prev.map((m) => (m.id === id ? { ...m, ...updates } : m)));
    }
  };

  // Remove Family Member
  const handleRemoveMember = (id: string) => {
    if (currentMembers.length <= 1) {
      alert('You must keep at least 1 family member profile.');
      return;
    }
    const remaining = currentMembers.filter((m) => m.id !== id);
    if (appMode === 'live') {
      setLiveMembers(remaining);
    } else {
      setDemoMembers(remaining);
    }

    if (activeMemberId === id) {
      setActiveMemberId(remaining[0].id);
      setMedicines(remaining[0].medicines);
      if (appMode === 'live') setActiveTrayId('');
    }
  };

  // Update current member's medicines
  const updateActiveMemberMeds = (newMeds: string[]) => {
    setMedicines(newMeds);
    if (appMode === 'live') {
      setLiveMembers((prev) =>
        prev.map((m) => (m.id === activeMemberId ? { ...m, medicines: newMeds } : m))
      );
    } else {
      setDemoMembers((prev) =>
        prev.map((m) => (m.id === activeMemberId ? { ...m, medicines: newMeds } : m))
      );
    }
  };

  // Handle Tray Selection (Demo Preset)
  const handleSelectTray = (tray: PreloadedTray) => {
    setActiveTrayId(tray.id);
    updateActiveMemberMeds(tray.medicines);
  };

  // Handle Photo Snap (Vision Multimodal)
  const handleSnapPhoto = async (file: File) => {
    setLoading(true);
    setError(null);
    try {
      const res = await pillguardApi.snapTabletopPhoto(file);
      setAnalysis(res);
      if (res.medicines && res.medicines.length > 0) {
        const names = res.medicines.map((m) => m.brand_name);
        updateActiveMemberMeds(names);
      }
      setActiveTrayId('');
      setActiveTab('hazards');
      setDesktopActiveTab('hazards');
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  // Handle Voice Note Input
  const handleParseVoiceOrText = async (text: string) => {
    setLoading(true);
    setError(null);
    try {
      const extracted = await pillguardApi.parseTextOrVoice(text);
      if (extracted.length > 0) {
        const merged = Array.from(new Set([...medicines, ...extracted]));
        updateActiveMemberMeds(merged);
        setActiveTrayId('');
      } else {
        alert('No recognized medicines found. Try saying names like "Dolo 650", "Pan 40", "Telma 40".');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  // Add single medicine by name
  const handleAddMedicineByName = (name: string) => {
    const merged = Array.from(new Set([...medicines, name]));
    updateActiveMemberMeds(merged);
    setActiveTrayId('');
  };

  // Remove single medicine
  const handleRemoveMedicine = (brandName: string) => {
    const filtered = medicines.filter((m) => m.toLowerCase() !== brandName.toLowerCase());
    updateActiveMemberMeds(filtered);
    setActiveTrayId('');
  };

  // Clear all
  const handleClearAll = () => {
    updateActiveMemberMeds([]);
    setAnalysis(null);
    setActiveTrayId('');
    setExcludedBrands([]);
  };

  // Active member object
  const activeMember = currentMembers.find((m) => m.id === activeMemberId) || currentMembers[0];

  const totalHazards =
    (analysis?.duplication_alerts?.length || 0) +
    (analysis?.interaction_alerts?.length || 0);

  return (
    <div>
      {/* Floating Presentation Switcher for Hackathon Judges */}
      <div className="presentation-bar">
        <div className="presentation-pill">
          <button
            onClick={() => setPresentationMode('phone')}
            className={`presentation-btn ${presentationMode === 'phone' ? 'active' : ''}`}
            title="Present as native smartphone experience"
          >
            <Smartphone size={14} />
            <span>Mobile App View</span>
          </button>
          <button
            onClick={() => setPresentationMode('desktop')}
            className={`presentation-btn ${presentationMode === 'desktop' ? 'active' : ''}`}
            title="Present as widescreen clinical intelligence hub"
          >
            <Monitor size={14} />
            <span>Desktop Hub View</span>
          </button>
        </div>
      </div>

      {/* ================= MODE 1: NATIVE SMARTPHONE FRAME ================= */}
      {presentationMode === 'phone' && (
        <div className="mobile-app-shell">
          <MobileHeader
            theme={theme}
            onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            appMode={appMode}
            onToggleAppMode={handleToggleAppMode}
            onResetData={handleResetData}
            members={currentMembers}
            activeMemberId={activeMemberId}
            onSelectMember={handleSelectMember}
            onOpenFamilyModal={() => setIsFamilyModalOpen(true)}
            onOpenArchModal={() => setIsArchModalOpen(true)}
            hazardCount={totalHazards}
          />

          {error && (
            <div
              style={{
                margin: '0 16px 12px',
                background: 'var(--danger-light)',
                color: 'var(--danger)',
                fontSize: '0.78rem',
                padding: '8px 12px',
                borderRadius: 12,
                fontWeight: 700,
              }}
            >
              ⚠️ {error}
            </div>
          )}

          {/* TAB 1: TABLE VIEW */}
          {activeTab === 'table' && (
            <div>
              <MobileCameraHero
                onSnapPhoto={handleSnapPhoto}
                onParseVoiceOrText={handleParseVoiceOrText}
                trays={trays}
                activeTrayId={activeTrayId}
                onSelectTray={handleSelectTray}
                loading={loading}
                appMode={appMode}
              />

              <MobileTableStrips
                medicines={analysis?.medicines || []}
                onRemoveMedicine={handleRemoveMedicine}
                onClearAll={handleClearAll}
                onAddMedicineByName={handleAddMedicineByName}
                appMode={appMode}
              />
            </div>
          )}

          {/* TAB 2: HAZARDS */}
          {activeTab === 'hazards' && (
            <MobileHazardsView
              duplications={analysis?.duplication_alerts || []}
              interactions={analysis?.interaction_alerts || []}
            />
          )}

          {/* TAB 3: SCHEDULE */}
          {activeTab === 'schedule' && analysis && (
            <MobileScheduleView
              analysis={analysis}
              patientName={activeMember.name}
              onOpenFridgeMagnet={() => setIsFridgeMagnetOpen(true)}
              excludedBrands={excludedBrands}
              onPickBrand={handlePickBrand}
              onUndoExclusion={handleUndoExclusion}
            />
          )}

          {/* TAB 4: MULTIMODAL RX CROSS-CHECK */}
          {activeTab === 'crosscheck' && (
            <MultimodalCrossCheckView tableMedicines={medicines} />
          )}

          {/* TAB 5: SAVINGS */}
          {activeTab === 'savings' && analysis && (
            <MobileSavingsView arbitrage={analysis.generic_arbitrage} />
          )}

          <MobileBottomNav
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            hazardCount={totalHazards}
          />
        </div>
      )}

      {/* ================= MODE 2: WIDESCREEN DESKTOP CLINICAL HUB ================= */}
      {presentationMode === 'desktop' && (
        <div className="desktop-shell">
          <div style={{ background: 'var(--card-bg)', borderRadius: 24, border: '1px solid var(--border)', padding: '12px 16px', marginBottom: 20 }}>
            <MobileHeader
              theme={theme}
              onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              appMode={appMode}
              onToggleAppMode={handleToggleAppMode}
              onResetData={handleResetData}
              members={currentMembers}
              activeMemberId={activeMemberId}
              onSelectMember={handleSelectMember}
              onOpenFamilyModal={() => setIsFamilyModalOpen(true)}
              onOpenArchModal={() => setIsArchModalOpen(true)}
              hazardCount={totalHazards}
              isDesktop={true}
            />
          </div>

          <div className="desktop-grid">
            {/* Left Column: Camera Scanner + AR Grounding + Dining Table */}
            <div>
              <MobileCameraHero
                onSnapPhoto={handleSnapPhoto}
                onParseVoiceOrText={handleParseVoiceOrText}
                trays={trays}
                activeTrayId={activeTrayId}
                onSelectTray={handleSelectTray}
                loading={loading}
                appMode={appMode}
              />

              <MobileTableStrips
                medicines={analysis?.medicines || []}
                onRemoveMedicine={handleRemoveMedicine}
                onClearAll={handleClearAll}
                onAddMedicineByName={handleAddMedicineByName}
                appMode={appMode}
              />
            </div>

            {/* Right Column: Clinical Intelligence Console */}
            <div>
              {/* Navigation Pill Bar */}
              <div
                style={{
                  display: 'flex',
                  gap: 8,
                  background: 'var(--card-bg)',
                  padding: '6px',
                  borderRadius: 16,
                  border: '1px solid var(--border)',
                  marginBottom: 16,
                }}
              >
                <button
                  onClick={() => setDesktopActiveTab('hazards')}
                  style={{
                    flex: 1,
                    border: 'none',
                    background: desktopActiveTab === 'hazards' ? 'var(--card-subtle)' : 'transparent',
                    color: desktopActiveTab === 'hazards' ? 'var(--danger)' : 'var(--text-muted)',
                    padding: '8px 12px',
                    borderRadius: 12,
                    fontWeight: 800,
                    fontSize: '0.82rem',
                    cursor: 'pointer',
                  }}
                >
                  🚨 Duplications &amp; Clashes ({totalHazards})
                </button>
                <button
                  onClick={() => setDesktopActiveTab('schedule')}
                  style={{
                    flex: 1,
                    border: 'none',
                    background: desktopActiveTab === 'schedule' ? 'var(--card-subtle)' : 'transparent',
                    color: desktopActiveTab === 'schedule' ? 'var(--emerald)' : 'var(--text-muted)',
                    padding: '8px 12px',
                    borderRadius: 12,
                    fontWeight: 800,
                    fontSize: '0.82rem',
                    cursor: 'pointer',
                  }}
                >
                  ⏰ Daily Schedule
                </button>
                <button
                  onClick={() => setDesktopActiveTab('crosscheck')}
                  style={{
                    flex: 1,
                    border: 'none',
                    background: desktopActiveTab === 'crosscheck' ? 'var(--card-subtle)' : 'transparent',
                    color: desktopActiveTab === 'crosscheck' ? 'var(--blue)' : 'var(--text-muted)',
                    padding: '8px 12px',
                    borderRadius: 12,
                    fontWeight: 800,
                    fontSize: '0.82rem',
                    cursor: 'pointer',
                  }}
                >
                  🔀 Doctor Rx Cross-Check
                </button>
                <button
                  onClick={() => setDesktopActiveTab('savings')}
                  style={{
                    flex: 1,
                    border: 'none',
                    background: desktopActiveTab === 'savings' ? 'var(--card-subtle)' : 'transparent',
                    color: desktopActiveTab === 'savings' ? 'var(--emerald)' : 'var(--text-muted)',
                    padding: '8px 12px',
                    borderRadius: 12,
                    fontWeight: 800,
                    fontSize: '0.82rem',
                    cursor: 'pointer',
                  }}
                >
                  💰 Jan Aushadhi Savings
                </button>
              </div>

              {desktopActiveTab === 'hazards' && (
                <MobileHazardsView
                  duplications={analysis?.duplication_alerts || []}
                  interactions={analysis?.interaction_alerts || []}
                />
              )}

              {desktopActiveTab === 'schedule' && analysis && (
                <MobileScheduleView
                  analysis={analysis}
                  patientName={activeMember.name}
                  onOpenFridgeMagnet={() => setIsFridgeMagnetOpen(true)}
                  excludedBrands={excludedBrands}
                  onPickBrand={handlePickBrand}
                  onUndoExclusion={handleUndoExclusion}
                />
              )}

              {desktopActiveTab === 'crosscheck' && (
                <MultimodalCrossCheckView tableMedicines={medicines} />
              )}

              {desktopActiveTab === 'savings' && analysis && (
                <MobileSavingsView arbitrage={analysis.generic_arbitrage} />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Dynamic Family Manager Modal (Add / Edit / Remove, Max 3) */}
      <FamilyManagerModal
        isOpen={isFamilyModalOpen}
        onClose={() => setIsFamilyModalOpen(false)}
        members={currentMembers}
        activeMemberId={activeMemberId}
        onSelectMember={handleSelectMember}
        onAddMember={handleAddMember}
        onEditMember={handleEditMember}
        onRemoveMember={handleRemoveMember}
      />

      {/* Vernacular Fridge Magnet Generator Modal */}
      {analysis && (
        <FridgeMagnetModal
          isOpen={isFridgeMagnetOpen}
          onClose={() => setIsFridgeMagnetOpen(false)}
          patientName={activeMember.name}
          timetable={analysis.timetable}
          excludedBrands={excludedBrands}
          onPickBrand={handlePickBrand}
          onUndoExclusion={handleUndoExclusion}
        />
      )}

      {/* Gemini Platform Architecture Modal (Aligned with Arun KG's Slide) */}
      <GeminiArchitectureModal
        isOpen={isArchModalOpen}
        onClose={() => setIsArchModalOpen(false)}
      />
    </div>
  );
}

export default App;
