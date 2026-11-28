import React, { useState } from 'react';
import {
  Check,
  Coffee,
  Copy,
  Download,
  Moon,
  Pill,
  Play,
  Printer,
  Share2,
  Square,
  Sun,
  Utensils,
  Volume2,
  X,
} from 'lucide-react';
import type { TimetableSlot } from '../types_pillguard';
import {
  type SupportedLang,
  SUPPORTED_LANGUAGES,
  playSpokenRoutine,
} from '../utils/spokenRoutine';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  patientName: string;
  timetable: {
    early_morning: TimetableSlot;
    morning_post_food: TimetableSlot;
    afternoon: TimetableSlot;
    night: TimetableSlot;
  };
  excludedBrands?: string[];
  onPickBrand?: (pickedBrand: string, otherBrand: string) => void;
  onUndoExclusion?: (brandToRestore: string) => void;
}

const TRANSLATIONS: Record<
  SupportedLang,
  {
    title: string;
    forPatient: string;
    slots: {
      early_morning: string;
      morning_post_food: string;
      afternoon: string;
      night: string;
    };
    print: string;
    share: string;
    waterTip: string;
  }
> = {
  en: {
    title: 'Daily Medicine Fridge Chart',
    forPatient: 'Patient Routine for',
    slots: {
      early_morning: 'Early Morning (Empty Stomach)',
      morning_post_food: 'Morning (After Breakfast)',
      afternoon: 'Afternoon (After Lunch)',
      night: 'Night (Before Bedtime)',
    },
    print: 'Print for Fridge',
    share: 'Send to Family on WhatsApp',
    waterTip: 'Drink with 1 full glass of plain water',
  },
  hi: {
    title: 'दैनिक दवाई फ्रिज चार्ट',
    forPatient: 'दवाइयों का समय पत्रक:',
    slots: {
      early_morning: 'सुबह खाली पेट (गुनगुने पानी से)',
      morning_post_food: 'सुबह नाश्ते के बाद',
      afternoon: 'दोपहर खाने के बाद',
      night: 'रात को सोने से पहले',
    },
    print: 'फ्रिज के लिए प्रिंट करें',
    share: 'व्हाट्सएप पर माता-पिता को भेजें',
    waterTip: 'एक पूरा गिलास सादे पानी के साथ लें',
  },
  ta: {
    title: 'தினசரி மாத்திரை குளிர்சாதனப் பெட்டி அட்டவணை',
    forPatient: 'மருந்து அட்டவணை:',
    slots: {
      early_morning: 'அதிகாலை வெறும் வயிற்றில் (வெந்நீருடன்)',
      morning_post_food: 'காலை உணவுக்குப் பிறகு',
      afternoon: 'மதிய உணவுக்குப் பிறகு',
      night: 'இரவு தூங்குவதற்கு முன்',
    },
    print: 'அச்சிடுக (Print)',
    share: 'வாட்ஸ்அப்பில் அனுப்புங்கள்',
    waterTip: 'ஒரு முழு டம்ளர் தண்ணீருடன் குடிக்கவும்',
  },
  kn: {
    title: 'ದೈನಂದಿನ ಮಾತ್ರೆಗಳ ಫ್ರಿಜ್ ಚಾರ್ಟ್',
    forPatient: 'ಮಾತ್ರೆಗಳ ವೇಳಾಪಟ್ಟಿ:',
    slots: {
      early_morning: 'ಬೆಳಿಗ್ಗೆ ಖಾಲಿ ಹೊಟ್ಟೆಯಲ್ಲಿ (ಬೆಚ್ಚಗಿನ ನೀರು)',
      morning_post_food: 'ಬೆಳಗಿನ ಉಪಾಹಾರದ ನಂತರ',
      afternoon: 'ಮಧ್ಯಾಹ್ನದ ಊಟದ ನಂತರ',
      night: 'ರಾತ್ರಿ ಮಲಗುವ ಮುನ್ನ',
    },
    print: 'ಪ್ರಿಂಟ್ ಮಾಡಿ (Print)',
    share: 'ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಕಳುಹಿಸಿ',
    waterTip: 'ಒಂದು ಪೂರ್ಣ ಗ್ಲಾಸ್ ನೀರಿನೊಂದಿಗೆ ತೆಗೆದುಕೊಳ್ಳಿ',
  },
  te: {
    title: 'రోజువారీ మందుల ఫ్రిజ్ చార్ట్',
    forPatient: 'మందుల షెడ్యూల్:',
    slots: {
      early_morning: 'ఉదయం ఖాళీ కడుపుతో (గోరువెచ్చని నీటితో)',
      morning_post_food: 'అల్పాహారం తర్వాత',
      afternoon: 'మధ్యాహ్న భోజనం తర్వాత',
      night: 'రాత్రి పడుకునే ముందు',
    },
    print: 'ప్రింట్ చేయండి (Print)',
    share: 'వాట్సాప్‌లో పంపండి',
    waterTip: 'ఒక పూర్తి గ్లాసు మంచి నీటితో తీసుకోండి',
  },
  ml: {
    title: 'ദൈനംദിന മരുന്ന് ഫ്രിഡ്ജ് ചാർട്ട്',
    forPatient: 'മരുന്ന് സമയക്രമം:',
    slots: {
      early_morning: 'രാവിലെ വെറുംവയറ്റിൽ (ചെറുചൂടുവെള്ളം)',
      morning_post_food: 'പ്രഭാതഭക്ഷണത്തിന് ശേഷം',
      afternoon: 'ഉച്ചഭക്ഷണത്തിന് ശേഷം',
      night: 'രാത്രി ഉറങ്ങുന്നതിന് മുമ്പ്',
    },
    print: 'പ്രിന്റ് ചെയ്യുക (Print)',
    share: 'വാട്സാപ്പിൽ അയക്കുക',
    waterTip: 'ഒരു ഗ്ലാസ് ശുദ്ധജലത്തോടൊപ്പം കഴിക്കുക',
  },
};

export const FridgeMagnetModal: React.FC<Props> = ({
  isOpen,
  onClose,
  patientName,
  timetable,
  excludedBrands = [],
  onPickBrand,
  onUndoExclusion,
}) => {
  const [lang, setLang] = useState<SupportedLang>('en'); // Default to English
  const [isPlaying, setIsPlaying] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  // Compute effective timetable filtering out excluded duplicate brands
  const effectiveTimetable = {
    early_morning: {
      ...timetable.early_morning,
      medicines: timetable.early_morning.medicines.filter((m) => !excludedBrands.includes(m.brand_name)),
    },
    morning_post_food: {
      ...timetable.morning_post_food,
      medicines: timetable.morning_post_food.medicines.filter((m) => !excludedBrands.includes(m.brand_name)),
    },
    afternoon: {
      ...timetable.afternoon,
      medicines: timetable.afternoon.medicines.filter((m) => !excludedBrands.includes(m.brand_name)),
    },
    night: {
      ...timetable.night,
      medicines: timetable.night.medicines.filter((m) => !excludedBrands.includes(m.brand_name)),
    },
  };

  const handleToggleVoice = () => {
    if (isPlaying) {
      window.speechSynthesis?.cancel();
      setIsPlaying(false);
      return;
    }

    setIsPlaying(true);
    const dupWarning =
      excludedBrands.length > 0
        ? `Note: ${excludedBrands.join(', ')} safely excluded to avoid duplicate dose.`
        : undefined;

    playSpokenRoutine(
      patientName,
      effectiveTimetable,
      lang,
      dupWarning,
      () => setIsPlaying(false),
      () => setIsPlaying(false)
    );
  };

  const handlePrint = () => {
    window.print();
  };

  const handleWhatsApp = () => {
    let msg = `*Daily Medicine Fridge Chart - ${patientName}*\n\n`;

    const formatSlot = (title: string, slotMeds: typeof timetable.early_morning.medicines) => {
      let text = `*${title}:*\n`;
      if (slotMeds.length === 0) {
        text += `None\n\n`;
      } else {
        text +=
          slotMeds
            .map((m) => {
              const isPrescribed =
                m.is_duplicate &&
                Boolean(m.duplicate_with && m.duplicate_with.some((other) => excludedBrands.includes(other)));
              const badge = isPrescribed
                ? ' [✅ PRESCRIBED CHOICE]'
                : m.is_duplicate
                ? ' [⚠️ CHOOSE 1 ONLY]'
                : '';
              return `• ${m.brand_name} (${m.active_salt})${badge}`;
            })
            .join('\n') + '\n\n';
      }
      return text;
    };

    msg += formatSlot(`1. ${t.slots.early_morning}`, effectiveTimetable.early_morning.medicines);
    msg += formatSlot(`2. ${t.slots.morning_post_food}`, effectiveTimetable.morning_post_food.medicines);
    msg += formatSlot(`3. ${t.slots.afternoon}`, effectiveTimetable.afternoon.medicines);
    msg += formatSlot(`4. ${t.slots.night}`, effectiveTimetable.night.medicines);

    if (excludedBrands.length > 0) {
      msg += `*Clinical Safety Note:* ${excludedBrands.join(', ')} safely omitted to prevent accidental Paracetamol toxicity.\n\n`;
    }

    msg += `_Generated by PillGuard AI Fridge Magnet Generator_`;

    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const slotsData = [
    {
      key: 'early_morning',
      icon: <Sun size={18} color="#f59e0b" />,
      data: effectiveTimetable.early_morning,
      rawData: timetable.early_morning,
      label: t.slots.early_morning,
      time: '7:00 AM',
      bg: 'var(--warn-light)',
    },
    {
      key: 'morning_post_food',
      icon: <Coffee size={18} color="#059669" />,
      data: effectiveTimetable.morning_post_food,
      rawData: timetable.morning_post_food,
      label: t.slots.morning_post_food,
      time: '8:30 AM',
      bg: 'var(--emerald-light)',
    },
    {
      key: 'afternoon',
      icon: <Utensils size={18} color="#0284c7" />,
      data: effectiveTimetable.afternoon,
      rawData: timetable.afternoon,
      label: t.slots.afternoon,
      time: '1:30 PM',
      bg: 'var(--blue-light)',
    },
    {
      key: 'night',
      icon: <Moon size={18} color="#8b5cf6" />,
      data: effectiveTimetable.night,
      rawData: timetable.night,
      label: t.slots.night,
      time: '9:30 PM',
      bg: 'rgba(139, 92, 246, 0.12)',
    },
  ];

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
          maxWidth: 540,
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
        {/* Top Bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: '1.2rem' }}>🧲</span>
              <span style={{ fontWeight: 900, fontSize: '1.05rem', color: 'var(--text-primary)' }}>
                {t.title}
              </span>
            </div>
            <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
              {t.forPatient} <strong>{patientName}</strong> • High-Contrast Senior Guide
            </div>
          </div>

          <button
            onClick={onClose}
            style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-muted)' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Vernacular Language Dropdown (6 Indian Languages) */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'var(--card-subtle)',
            padding: '8px 12px',
            borderRadius: 14,
            border: '1px solid var(--border)',
            marginBottom: 16,
          }}
        >
          <label style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--text-secondary)' }}>
            🗣️ Chart &amp; Audio Voice:
          </label>
          <select
            value={lang}
            onChange={(e) => {
              if (isPlaying) window.speechSynthesis.cancel();
              setIsPlaying(false);
              setLang(e.target.value as SupportedLang);
            }}
            style={{
              background: 'var(--card-bg)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border)',
              borderRadius: 10,
              padding: '6px 12px',
              fontSize: '0.8rem',
              fontWeight: 700,
              outline: 'none',
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            {SUPPORTED_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.nativeLabel}
              </option>
            ))}
          </select>
        </div>

        {/* Audio Assistant Pill */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 14px',
            borderRadius: 14,
            background: 'var(--emerald-light)',
            marginBottom: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Volume2 size={16} color="var(--emerald)" />
            <span style={{ fontSize: '0.78rem', color: 'var(--emerald)', fontWeight: 700 }}>
              Spoken Routine in {SUPPORTED_LANGUAGES.find((o) => o.code === lang)?.nativeLabel} ({patientName})
            </span>
          </div>

          <button
            onClick={handleToggleVoice}
            style={{
              border: 'none',
              background: 'var(--emerald)',
              color: '#ffffff',
              padding: '6px 12px',
              borderRadius: 8,
              fontSize: '0.72rem',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            {isPlaying ? <Square size={12} fill="#ffffff" /> : <Play size={12} fill="#ffffff" />}
            <span>{isPlaying ? 'Stop' : 'Listen'}</span>
          </button>
        </div>

        {/* Printable Visual Fridge Chart Paper */}
        <div
          style={{
            border: '2px solid var(--border)',
            borderRadius: 18,
            padding: '16px',
            background: 'var(--card-bg)',
            marginBottom: 16,
          }}
        >
          {slotsData.map((slot) => {
            const meds = slot.data.medicines;
            return (
              <div
                key={slot.key}
                style={{
                  borderBottom: slot.key === 'night' ? 'none' : '1px dashed var(--border)',
                  paddingBottom: 12,
                  marginBottom: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {slot.icon}
                    <span style={{ fontWeight: 900, fontSize: '0.86rem', color: 'var(--text-primary)' }}>
                      {slot.label}
                    </span>
                  </div>
                  <span style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--text-muted)' }}>
                    {slot.time}
                  </span>
                </div>

                {meds.length === 0 ? (
                  slot.rawData.medicines.length > 0 ? (
                    <div
                      style={{
                        fontSize: '0.74rem',
                        color: 'var(--emerald)',
                        background: 'var(--emerald-light)',
                        padding: '6px 12px',
                        borderRadius: 8,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span>
                        ✅ No medicines needed ({slot.rawData.medicines.map((m) => m.brand_name).join(', ')} safely omitted)
                      </span>
                      {onUndoExclusion && (
                        <button
                          onClick={() => slot.rawData.medicines.forEach((m) => onUndoExclusion(m.brand_name))}
                          style={{
                            border: 'none',
                            background: 'transparent',
                            color: 'var(--text-secondary)',
                            textDecoration: 'underline',
                            fontSize: '0.68rem',
                            cursor: 'pointer',
                          }}
                        >
                          Undo
                        </button>
                      )}
                    </div>
                  ) : (
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontStyle: 'italic', paddingLeft: 24 }}>
                      - None -
                    </div>
                  )
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingLeft: 6 }}>
                    {meds.map((m, mIdx) => {
                      const isPrescribed =
                        m.is_duplicate &&
                        Boolean(m.duplicate_with && m.duplicate_with.some((other) => excludedBrands.includes(other)));

                      return (
                        <div
                          key={mIdx}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            background: isPrescribed ? 'var(--emerald-light)' : slot.bg,
                            border: isPrescribed ? '1.5px solid var(--emerald)' : 'none',
                            padding: '6px 10px',
                            borderRadius: 10,
                          }}
                        >
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <span style={{ fontWeight: 800, fontSize: '0.84rem', color: 'var(--text-primary)' }}>
                                💊 {m.brand_name}
                              </span>
                              {isPrescribed ? (
                                <span
                                  style={{
                                    fontSize: '0.58rem',
                                    fontWeight: 800,
                                    padding: '1px 5px',
                                    borderRadius: 4,
                                    background: 'var(--emerald)',
                                    color: '#ffffff',
                                  }}
                                >
                                  ✅ PRESCRIBED
                                </span>
                              ) : m.is_duplicate ? (
                                <span
                                  style={{
                                    fontSize: '0.58rem',
                                    fontWeight: 800,
                                    padding: '1px 5px',
                                    borderRadius: 4,
                                    background: '#ef4444',
                                    color: '#ffffff',
                                  }}
                                >
                                  CHOOSE 1 ONLY
                                </span>
                              ) : null}
                            </div>
                            <div style={{ fontSize: '0.68rem', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>
                              {m.active_salt}
                            </div>
                          </div>

                          <div>
                            {isPrescribed ? (
                              <span style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--emerald)' }}>
                                1 Pill (Safe Dose)
                              </span>
                            ) : m.is_duplicate ? (
                              <button
                                onClick={() => m.duplicate_with?.[0] && onPickBrand?.(m.brand_name, m.duplicate_with[0])}
                                style={{
                                  border: 'none',
                                  background: '#ef4444',
                                  color: '#ffffff',
                                  padding: '2px 8px',
                                  borderRadius: 6,
                                  fontSize: '0.65rem',
                                  fontWeight: 800,
                                  cursor: 'pointer',
                                }}
                              >
                                Pick 1
                              </button>
                            ) : (
                              <span style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--text-secondary)' }}>
                                1 Pill
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Action Controls */}
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={handlePrint}
            style={{
              flex: 1,
              border: '1px solid var(--border)',
              background: 'var(--card-subtle)',
              color: 'var(--text-primary)',
              padding: '10px',
              borderRadius: 12,
              fontWeight: 700,
              fontSize: '0.8rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            <Printer size={15} />
            <span>{t.print}</span>
          </button>

          <button
            onClick={handleWhatsApp}
            style={{
              flex: 1.4,
              border: 'none',
              background: '#25D366',
              color: '#ffffff',
              padding: '10px',
              borderRadius: 12,
              fontWeight: 800,
              fontSize: '0.8rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            <Share2 size={15} />
            <span>{t.share}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
