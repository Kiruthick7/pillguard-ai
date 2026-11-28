import React, { useState } from 'react';
import {
  Pill,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { ScannedMedicine } from '../types_pillguard';

interface Props {
  medicines: ScannedMedicine[];
  onRemoveMedicine: (brandName: string) => void;
  onClearAll: () => void;
  onAddMedicineByName: (name: string) => void;
  appMode?: 'demo' | 'live';
}

const COMMON_DRUGS = [
  'Dolo 650',
  'Calpol 650',
  'Combiflam',
  'Pan 40',
  'Telma 40',
  'Metformin 500',
  'Thyronorm 50mcg',
  'Shelcal 500',
  'Atorva 10',
  'Ecosprin 75',
];

export const MobileTableStrips: React.FC<Props> = ({
  medicines,
  onRemoveMedicine,
  onClearAll,
  onAddMedicineByName,
  appMode = 'demo',
}) => {
  const [search, setSearch] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  const filtered = COMMON_DRUGS.filter((d) =>
    d.toLowerCase().includes(search.toLowerCase()) &&
    !medicines.some((m) => m.brand_name.toLowerCase() === d.toLowerCase())
  );

  const handleAdd = (name: string) => {
    onAddMedicineByName(name);
    setSearch('');
    setShowDropdown(false);
  };

  return (
    <div style={{ padding: '0 16px 16px' }}>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: '0.9rem' }}>🍽️</span>
          <span style={{ fontWeight: 800, fontSize: '0.88rem', color: 'var(--text-primary)' }}>
            Active on Table
          </span>
          <span
            style={{
              fontSize: '0.68rem',
              fontWeight: 800,
              padding: '2px 7px',
              borderRadius: 999,
              background: medicines.length > 0 ? 'var(--emerald-light)' : 'var(--card-subtle)',
              color: medicines.length > 0 ? 'var(--emerald)' : 'var(--text-muted)',
            }}
          >
            {medicines.length} {medicines.length === 1 ? 'Strip' : 'Strips'}
          </span>
        </div>

        {medicines.length > 0 && (
          <button
            onClick={onClearAll}
            style={{
              border: 'none',
              background: 'transparent',
              color: 'var(--danger)',
              fontSize: '0.74rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <Trash2 size={12} />
            <span>Clear</span>
          </button>
        )}
      </div>

      {/* Quick Search & Add Bar */}
      <div style={{ position: 'relative', marginBottom: 12 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            background: 'var(--card-bg)',
            border: '1px solid var(--border)',
            borderRadius: 14,
            padding: '4px 10px',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <Search size={14} color="var(--text-muted)" style={{ marginRight: 6 }} />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setShowDropdown(true);
            }}
            onFocus={() => setShowDropdown(true)}
            placeholder="Add tablet: e.g. Dolo 650, Telma 40..."
            style={{
              border: 'none',
              background: 'transparent',
              outline: 'none',
              fontSize: '0.82rem',
              color: 'var(--text-primary)',
              width: '100%',
              padding: '6px 0',
              fontFamily: 'inherit',
            }}
          />
          {search.trim() && (
            <button
              onClick={() => handleAdd(search)}
              style={{
                border: 'none',
                background: 'var(--emerald)',
                color: '#ffffff',
                padding: '4px 10px',
                borderRadius: 8,
                fontSize: '0.72rem',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              Add
            </button>
          )}
        </div>

        {/* Dropdown */}
        {showDropdown && search.trim() && filtered.length > 0 && (
          <div
            style={{
              position: 'absolute',
              top: '100%',
              left: 0,
              right: 0,
              marginTop: 4,
              background: 'var(--card-bg)',
              border: '1px solid var(--border)',
              borderRadius: 12,
              boxShadow: 'var(--shadow-float)',
              zIndex: 50,
              padding: 4,
            }}
          >
            {filtered.map((item) => (
              <div
                key={item}
                onClick={() => handleAdd(item)}
                style={{
                  padding: '7px 10px',
                  borderRadius: 8,
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--card-subtle)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                <span>{item}</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--emerald)', fontWeight: 700 }}>+ Add</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Strips List */}
      {medicines.length === 0 ? (
        <div
          style={{
            padding: '24px 16px',
            textAlign: 'center',
            background: 'var(--card-bg)',
            border: '1px dashed var(--border)',
            borderRadius: 18,
          }}
        >
          <Pill size={24} color="var(--emerald)" style={{ margin: '0 auto 8px' }} />
          <div style={{ color: 'var(--text-primary)', fontWeight: 800, fontSize: '0.88rem' }}>
            {appMode === 'live' ? 'Dining table is clear (0 strips)' : 'No medicine strips on table yet.'}
          </div>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', marginTop: 4, fontWeight: 500 }}>
            {appMode === 'live'
              ? 'Snap a photo above, or search & add strips by name.'
              : 'Snap a photo above or pick a 1-click test scenario.'}
          </div>
        </div>
      ) : (
        <div>
          {medicines.map((med) => (
            <div key={med.sku_id} className="mobile-blister">
              <div style={{ flex: 1, paddingRight: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                    {med.brand_name}
                  </span>
                  <span
                    style={{
                      fontSize: '0.64rem',
                      padding: '1px 5px',
                      borderRadius: 4,
                      background: 'var(--card-bg)',
                      color: 'var(--text-secondary)',
                      fontWeight: 700,
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    ₹{med.branded_mrp}
                  </span>
                </div>
                <div
                  style={{
                    fontSize: '0.7rem',
                    fontFamily: 'var(--font-mono)',
                    color: 'var(--emerald)',
                    fontWeight: 700,
                    marginTop: 2,
                  }}
                >
                  {med.active_salt}
                </div>
              </div>

              <button
                onClick={() => onRemoveMedicine(med.brand_name)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: 4,
                }}
                title="Remove"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
