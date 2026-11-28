import React, { useState } from 'react';
import {
  Heart,
  Plus,
  Trash2,
  User,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import type { FamilyMember } from '../types_pillguard';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  members: FamilyMember[];
  activeMemberId: string;
  onSelectMember: (id: string) => void;
  onAddMember: (member: Omit<FamilyMember, 'id' | 'medicines'>) => void;
  onEditMember: (id: string, updates: Partial<FamilyMember>) => void;
  onRemoveMember: (id: string) => void;
}

const AVATARS = ['👴', '👵', '🧓', '🧑', '👩', '🧒', '🧔', '👱‍♀️'];
const COMMON_CONDITIONS = ['High BP', 'Type-2 Diabetes', 'Thyroid', 'Heart Health', 'Acid Reflux', 'Arthritis'];

export const FamilyManagerModal: React.FC<Props> = ({
  isOpen,
  onClose,
  members,
  activeMemberId,
  onSelectMember,
  onAddMember,
  onEditMember,
  onRemoveMember,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [relation, setRelation] = useState('Father');
  const [age, setAge] = useState(65);
  const [avatar, setAvatar] = useState('👴');
  const [selectedConditions, setSelectedConditions] = useState<string[]>(['High BP']);

  if (!isOpen) return null;

  const handleStartAdd = () => {
    setName('');
    setRelation('Father');
    setAge(65);
    setAvatar('👴');
    setSelectedConditions(['High BP']);
    setEditingId(null);
    setIsAdding(true);
  };

  const handleStartEdit = (member: FamilyMember) => {
    setName(member.name);
    setRelation(member.relation);
    setAge(member.age);
    setAvatar(member.avatar);
    setSelectedConditions(member.conditions);
    setEditingId(member.id);
    setIsAdding(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingId) {
      onEditMember(editingId, {
        name: name.trim(),
        relation,
        age: Number(age),
        avatar,
        conditions: selectedConditions,
      });
    } else {
      onAddMember({
        name: name.trim(),
        relation,
        age: Number(age),
        avatar,
        conditions: selectedConditions,
      });
    }
    setIsAdding(false);
    setEditingId(null);
  };

  const toggleCondition = (cond: string) => {
    setSelectedConditions((prev) =>
      prev.includes(cond) ? prev.filter((c) => c !== cond) : [...prev, cond]
    );
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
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
          maxWidth: 480,
          background: 'var(--card-bg)',
          borderRadius: 24,
          padding: '24px',
          boxShadow: 'var(--shadow-float)',
          maxHeight: '90vh',
          overflowY: 'auto',
          border: '1px solid var(--border)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 12,
                background: 'var(--emerald-light)',
                color: 'var(--emerald)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Heart size={20} fill="currentColor" />
            </div>
            <div>
              <div style={{ fontWeight: 900, fontSize: '1.05rem', color: 'var(--text-primary)' }}>
                Manage Family Members
              </div>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                Up to 3 members with independent medicine tables ({members.length}/3)
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-muted)', padding: 4 }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Members List */}
        {!isAdding && (
          <div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 18 }}>
              {members.map((member) => {
                const isActive = activeMemberId === member.id;
                return (
                  <div
                    key={member.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 14px',
                      borderRadius: 16,
                      background: isActive ? 'var(--emerald-light)' : 'var(--card-subtle)',
                      border: isActive ? '1.5px solid var(--emerald)' : '1px solid var(--border)',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <div
                      onClick={() => {
                        onSelectMember(member.id);
                        onClose();
                      }}
                      style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', flex: 1 }}
                    >
                      <span style={{ fontSize: '1.6rem' }}>{member.avatar}</span>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ fontWeight: 800, fontSize: '0.94rem', color: 'var(--text-primary)' }}>
                            {member.name}
                          </span>
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                            ({member.age} yrs • {member.relation})
                          </span>
                          {isActive && (
                            <span
                              style={{
                                fontSize: '0.64rem',
                                fontWeight: 800,
                                padding: '1px 6px',
                                borderRadius: 999,
                                background: 'var(--emerald)',
                                color: '#ffffff',
                              }}
                            >
                              Active
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                          {member.medicines.length} strips on table • {member.conditions.join(', ')}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 4 }}>
                      <button
                        onClick={() => handleStartEdit(member)}
                        style={{
                          border: 'none',
                          background: 'transparent',
                          color: 'var(--text-muted)',
                          fontSize: '0.72rem',
                          padding: '4px 8px',
                          cursor: 'pointer',
                          borderRadius: 6,
                          fontWeight: 700,
                        }}
                      >
                        Edit
                      </button>

                      {members.length > 1 && (
                        <button
                          onClick={() => onRemoveMember(member.id)}
                          style={{
                            border: 'none',
                            background: 'transparent',
                            color: 'var(--danger)',
                            padding: '4px 6px',
                            cursor: 'pointer',
                            borderRadius: 6,
                          }}
                          title="Remove family member"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Add Member Button (Max 3) */}
            {members.length < 3 ? (
              <button
                onClick={handleStartAdd}
                style={{
                  width: '100%',
                  border: '1.5px dashed var(--emerald)',
                  background: 'var(--emerald-light)',
                  color: 'var(--emerald)',
                  padding: '12px',
                  borderRadius: 16,
                  fontWeight: 800,
                  fontSize: '0.86rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                }}
              >
                <Plus size={16} />
                <span>Add Family Member ({members.length}/3)</span>
              </button>
            ) : (
              <div
                style={{
                  textAlign: 'center',
                  fontSize: '0.76rem',
                  color: 'var(--text-muted)',
                  padding: '8px',
                }}
              >
                Maximum of 3 family members reached. Edit or remove an existing member to add another.
              </div>
            )}
          </div>
        )}

        {/* Add/Edit Form */}
        {isAdding && (
          <form onSubmit={handleSubmit}>
            <div style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: 12 }}>
              {editingId ? 'Edit Family Member' : 'Add New Family Member'}
            </div>

            {/* Avatar Picker */}
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
                Choose Avatar:
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {AVATARS.map((av) => (
                  <button
                    key={av}
                    type="button"
                    onClick={() => setAvatar(av)}
                    style={{
                      border: avatar === av ? '2px solid var(--emerald)' : '1px solid var(--border)',
                      background: avatar === av ? 'var(--emerald-light)' : 'var(--card-subtle)',
                      fontSize: '1.2rem',
                      padding: '6px 10px',
                      borderRadius: 12,
                      cursor: 'pointer',
                    }}
                  >
                    {av}
                  </button>
                ))}
              </div>
            </div>

            {/* Name Input */}
            <div style={{ marginBottom: 10 }}>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>
                Full Name / Nickname:
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Dad, Mom, Grandma, Ramesh"
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 12,
                  border: '1px solid var(--border)',
                  background: 'var(--card-bg)',
                  color: 'var(--text-primary)',
                  fontSize: '0.86rem',
                }}
                required
              />
            </div>

            {/* Relation and Age */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
              <div>
                <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>
                  Relationship:
                </label>
                <select
                  value={relation}
                  onChange={(e) => setRelation(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: 12,
                    border: '1px solid var(--border)',
                    background: 'var(--card-bg)',
                    color: 'var(--text-primary)',
                    fontSize: '0.84rem',
                  }}
                >
                  <option value="Father">Father</option>
                  <option value="Mother">Mother</option>
                  <option value="Grandmother">Grandmother</option>
                  <option value="Grandfather">Grandfather</option>
                  <option value="Spouse">Spouse</option>
                  <option value="Child">Child</option>
                  <option value="Self">Self</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>
                  Age (Years):
                </label>
                <input
                  type="number"
                  value={age}
                  onChange={(e) => setAge(Number(e.target.value))}
                  min={1}
                  max={120}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: 12,
                    border: '1px solid var(--border)',
                    background: 'var(--card-bg)',
                    color: 'var(--text-primary)',
                    fontSize: '0.84rem',
                  }}
                  required
                />
              </div>
            </div>

            {/* Health Conditions */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
                Common Health Conditions:
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {COMMON_CONDITIONS.map((cond) => {
                  const has = selectedConditions.includes(cond);
                  return (
                    <button
                      key={cond}
                      type="button"
                      onClick={() => toggleCondition(cond)}
                      style={{
                        border: has ? '1px solid var(--emerald)' : '1px solid var(--border)',
                        background: has ? 'var(--emerald-light)' : 'var(--card-subtle)',
                        color: has ? 'var(--emerald)' : 'var(--text-secondary)',
                        fontSize: '0.72rem',
                        fontWeight: has ? 800 : 500,
                        padding: '4px 9px',
                        borderRadius: 8,
                        cursor: 'pointer',
                      }}
                    >
                      {cond}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Form Actions */}
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                onClick={() => {
                  setIsAdding(false);
                  setEditingId(null);
                }}
                style={{
                  flex: 1,
                  padding: '10px',
                  borderRadius: 12,
                  border: '1px solid var(--border)',
                  background: 'var(--card-subtle)',
                  color: 'var(--text-secondary)',
                  fontWeight: 700,
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>

              <button
                type="submit"
                style={{
                  flex: 1.5,
                  padding: '10px',
                  borderRadius: 12,
                  border: 'none',
                  background: 'var(--emerald)',
                  color: '#ffffff',
                  fontWeight: 800,
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px var(--emerald-glow)',
                }}
              >
                {editingId ? 'Save Changes' : 'Create Profile'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
