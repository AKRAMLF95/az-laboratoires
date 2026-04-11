import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import StepIndicator from '../components/StepIndicator';

// ─── Constantes ───────────────────────────────────────────────────────────────
const DAYS_HEADER   = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const MONTHS_FR     = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
                       'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
const MONTHS_LOWER  = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin',
                       'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const DAYS_LONG     = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];

// Créneaux complets (simulation — à remplacer par Supabase)
const COMPLET = new Set(['09h00', '10h30', '14h00']);

// Labels domicile
const DOMICILE_LABELS = ['Méthode', 'Analyses', 'Adresse', 'Date', 'Confirm.'];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function getToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function buildGrid(year, month) {
  const firstDow   = new Date(year, month, 1).getDay();          // 0=Dim
  const offset     = firstDow === 0 ? 6 : firstDow - 1;          // Lun = 0
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const grid = [];
  for (let i = 0; i < offset; i++) grid.push(null);
  for (let d = 1; d <= daysInMonth; d++) grid.push(d);
  while (grid.length % 7 !== 0) grid.push(null);
  return grid;
}

function generateSlots(lieu) {
  const startH = lieu === 'domicile' ? 8 : 7;
  const slots  = [];
  for (let h = startH; h < 20; h++) {
    slots.push(`${String(h).padStart(2, '0')}h00`);
    slots.push(`${String(h).padStart(2, '0')}h30`);
  }
  return slots;
}

// ─── Palette ──────────────────────────────────────────────────────────────────
const C = {
  primary:     '#1565C0',
  primaryDark: '#0D47A1',
  bg:          '#f5f7fb',
  white:       '#ffffff',
  cardBlue:    '#E3F2FD',
  text:        '#1A237E',
  textBody:    '#37474F',
  textMuted:   '#78909C',
  border:      '#E0E0E0',
  disabled:    '#CFD8DC',
  sun:         '#EF5350',
};

// ─── Screen ───────────────────────────────────────────────────────────────────
export default function DateScreen({ navigation, route }) {
  const {
    analyses         = [],
    lieu             = 'labo',
    adresse          = '',
    fraisDeplacement = 0,
  } = route.params ?? {};

  const today      = getToday();
  const isDomicile = lieu === 'domicile';
  const totalSteps = isDomicile ? 5 : 4;

  const [viewYear,  setViewYear]  = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selDay,    setSelDay]    = useState(null);
  const [selSlot,   setSelSlot]   = useState(null);

  // ── Calendar grid ──
  const grid = useMemo(() => buildGrid(viewYear, viewMonth), [viewYear, viewMonth]);
  const rows = useMemo(() => {
    const r = [];
    for (let i = 0; i < grid.length; i += 7) r.push(grid.slice(i, i + 7));
    return r;
  }, [grid]);

  // ── Time slots ──
  const slots = useMemo(() => generateSlots(lieu), [lieu]);

  // ── Day helpers ──
  const isDisabled = (day) => {
    if (!day) return true;
    const d = new Date(viewYear, viewMonth, day);
    d.setHours(0, 0, 0, 0);
    return d < today || d.getDay() === 0;  // passé ou dimanche
  };

  const isToday = (day) => {
    if (!day) return false;
    return viewYear === today.getFullYear() &&
           viewMonth === today.getMonth() &&
           day === today.getDate();
  };

  // ── Month navigation ──
  const canGoPrev = viewYear > today.getFullYear() ||
    (viewYear === today.getFullYear() && viewMonth > today.getMonth());

  const goPrev = () => {
    if (!canGoPrev) return;
    setSelDay(null);
    if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11); }
    else { setViewMonth(m => m - 1); }
  };

  const goNext = () => {
    setSelDay(null);
    if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0); }
    else { setViewMonth(m => m + 1); }
  };

  // ── Date label for DevisScreen ──
  const getDateStr = () => {
    if (!selDay) return '';
    const d   = new Date(viewYear, viewMonth, selDay);
    const dow = d.getDay(); // 0=Dim
    return `${DAYS_LONG[dow === 0 ? 6 : dow - 1]} ${selDay} ${MONTHS_LOWER[viewMonth]} ${viewYear}`;
  };

  // ── Confirm ──
  const canConfirm = selDay !== null && selSlot !== null;

  const handleConfirm = () => {
    navigation.navigate('InfoPatientScreen', {
      analyses,
      lieu,
      adresse,
      fraisDeplacement,
      date:  getDateStr(),
      heure: selSlot,
    });
  };

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <View style={s.root}>

        {/* ════════════ HEADER ════════════ */}
        <View style={s.header}>
          <View style={s.hRow}>
            <TouchableOpacity
              style={s.backBtn}
              onPress={() => navigation.goBack()}
              activeOpacity={0.75}
            >
              <Text style={s.backArrow}>{'←'}</Text>
            </TouchableOpacity>
            <View style={s.hCenter}>
              <Text style={s.hTitle}>{'CHOISIR UNE DATE'}</Text>
              <Text style={s.hSub}>{`Étape 4 sur ${totalSteps}`}</Text>
            </View>
            <View style={s.hSpacer} />
          </View>
        </View>

        {/* ════════════ STEP INDICATOR ════════════ */}
        <StepIndicator
          total={totalSteps}
          current={4}
          labels={isDomicile ? DOMICILE_LABELS : undefined}
        />

        {/* ════════════ CONTENT ════════════ */}
        <ScrollView
          style={s.scroll}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >

          {/* ── Section calendrier ──────────────────────────── */}
          <View style={s.sectionHead}>
            <Text style={s.sectionIcon}>{'📅'}</Text>
            <Text style={s.sectionTitle}>{'Choisir une date'}</Text>
          </View>

          <View style={s.calCard}>

            {/* Navigateur mois */}
            <View style={s.monthNav}>
              <TouchableOpacity
                style={[s.monthBtn, !canGoPrev && s.monthBtnOff]}
                onPress={goPrev}
                disabled={!canGoPrev}
                activeOpacity={0.7}
              >
                <Text style={[s.monthBtnText, !canGoPrev && s.monthBtnTextOff]}>{'‹'}</Text>
              </TouchableOpacity>

              <Text style={s.monthLabel}>
                {`${MONTHS_FR[viewMonth]} ${viewYear}`}
              </Text>

              <TouchableOpacity
                style={s.monthBtn}
                onPress={goNext}
                activeOpacity={0.7}
              >
                <Text style={s.monthBtnText}>{'›'}</Text>
              </TouchableOpacity>
            </View>

            {/* En-têtes jours */}
            <View style={s.calRow}>
              {DAYS_HEADER.map((lbl, i) => (
                <View key={i} style={s.calCell}>
                  <Text style={[s.dayHeader, i === 6 && s.dayHeaderSun]}>
                    {lbl}
                  </Text>
                </View>
              ))}
            </View>

            {/* Grille jours */}
            {rows.map((row, ri) => (
              <View key={ri} style={s.calRow}>
                {row.map((day, di) => {
                  const disabled   = isDisabled(day);
                  const selected   = selDay === day && day !== null;
                  const todayCell  = isToday(day);
                  const isSunday   = di === 6;

                  return (
                    <TouchableOpacity
                      key={di}
                      style={s.calCell}
                      onPress={() => { if (day && !disabled) setSelDay(day); }}
                      disabled={disabled}
                      activeOpacity={0.7}
                    >
                      {day ? (
                        <View style={[
                          s.dayCircle,
                          selected   && s.dayCircleSel,
                          todayCell  && !selected && s.dayCircleToday,
                        ]}>
                          <Text style={[
                            s.dayNum,
                            disabled  && s.dayNumOff,
                            selected  && s.dayNumSel,
                            !disabled && isSunday && !selected && s.dayNumSun,
                          ]}>
                            {String(day)}
                          </Text>
                        </View>
                      ) : null}
                    </TouchableOpacity>
                  );
                })}
              </View>
            ))}

          </View>

          {/* ── Section créneaux ──────────────────────────────── */}
          <View style={s.sectionHead}>
            <Text style={s.sectionIcon}>{'🕐'}</Text>
            <Text style={s.sectionTitle}>{'Choisir un créneau'}</Text>
          </View>

          <View style={s.slotsCard}>
            {Array.from({ length: Math.ceil(slots.length / 3) }).map((_, ri) => {
              const row    = slots.slice(ri * 3, ri * 3 + 3);
              const filler = Array(3 - row.length).fill(null);
              return (
                <View key={ri} style={s.slotRow}>
                  {row.map((slot) => {
                    const complet  = COMPLET.has(slot);
                    const selected = selSlot === slot;
                    return (
                      <TouchableOpacity
                        key={slot}
                        style={[
                          s.slot,
                          selected && s.slotSel,
                          complet  && s.slotComplet,
                        ]}
                        onPress={() => { if (!complet) setSelSlot(slot); }}
                        disabled={complet}
                        activeOpacity={0.75}
                      >
                        <Text style={[
                          s.slotText,
                          selected && s.slotTextSel,
                          complet  && s.slotTextComplet,
                        ]}>
                          {slot}
                        </Text>
                        {complet ? (
                          <Text style={s.completLabel}>{'Complet'}</Text>
                        ) : null}
                      </TouchableOpacity>
                    );
                  })}
                  {filler.map((_, fi) => (
                    <View key={fi} style={[s.slot, { opacity: 0 }]} />
                  ))}
                </View>
              );
            })}
          </View>

          {/* ── Résumé sélection ──────────────────────────────── */}
          {canConfirm ? (
            <View style={s.summaryCard}>
              <Text style={s.summaryTitle}>{'Votre rendez-vous'}</Text>
              <View style={s.summaryRow}>
                <Text style={s.summaryIcon}>{'📅'}</Text>
                <Text style={s.summaryText}>{getDateStr()}</Text>
              </View>
              <View style={s.summaryRow}>
                <Text style={s.summaryIcon}>{'🕐'}</Text>
                <Text style={s.summaryText}>{selSlot}</Text>
              </View>
              <View style={s.summaryRow}>
                <Text style={s.summaryIcon}>{isDomicile ? '🏠' : '🏥'}</Text>
                <Text style={s.summaryText}>
                  {isDomicile ? 'À domicile' : 'AZ Laboratoires — Birkhadem'}
                </Text>
              </View>
            </View>
          ) : null}

          <View style={s.spacer} />

        </ScrollView>

        {/* ════════════ BOUTON BAS ════════════ */}
        <View style={s.bottomBar}>
          {!canConfirm ? (
            <Text style={s.hint}>
              {!selDay ? 'Sélectionnez une date' : 'Sélectionnez un créneau'}
            </Text>
          ) : null}
          <TouchableOpacity
            style={[s.confirmBtn, !canConfirm && s.confirmBtnOff]}
            onPress={handleConfirm}
            disabled={!canConfirm}
            activeOpacity={0.82}
          >
            <Text style={[s.confirmText, !canConfirm && s.confirmTextOff]}>
              {'Suivant →'}
            </Text>
          </TouchableOpacity>
        </View>

      </View>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const s = StyleSheet.create({

  safe:  { flex: 1, backgroundColor: C.primary },
  root:  { flex: 1, backgroundColor: C.bg },
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 24,
  },
  spacer: { height: 8 },

  // ── Header ──────────────────────────────────────────────
  header: {
    backgroundColor: C.primary,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 18,
  },
  hRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center', justifyContent: 'center',
  },
  backArrow: { fontSize: 20, color: C.white, fontWeight: '700', lineHeight: 24 },
  hCenter:   { alignItems: 'center', flex: 1, paddingHorizontal: 8 },
  hSpacer:   { width: 40 },
  hTitle: {
    fontSize: 14, fontWeight: '800', color: C.white,
    letterSpacing: 1.2, textAlign: 'center',
  },
  hSub: {
    fontSize: 12, color: 'rgba(255,255,255,0.70)',
    fontWeight: '500', marginTop: 2,
  },

  // ── Section headers ─────────────────────────────────────
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 22,
    marginBottom: 10,
    paddingHorizontal: 2,
    gap: 8,
  },
  sectionIcon:  { fontSize: 16 },
  sectionTitle: {
    fontSize: 12, fontWeight: '800', color: C.text,
    textTransform: 'uppercase', letterSpacing: 0.7,
  },

  // ── Calendar card ────────────────────────────────────────
  calCard: {
    backgroundColor: C.white,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 6,
    elevation: 2,
  },

  // Month navigator
  monthNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  monthBtn: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: C.cardBlue,
    alignItems: 'center', justifyContent: 'center',
  },
  monthBtnOff:     { backgroundColor: '#F5F5F5' },
  monthBtnText:    { fontSize: 22, fontWeight: '700', color: C.primary, lineHeight: 28 },
  monthBtnTextOff: { color: C.disabled },
  monthLabel: {
    fontSize: 15, fontWeight: '800', color: C.text,
  },

  // Calendar grid
  calRow: { flexDirection: 'row' },
  calCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 4,
  },
  dayHeader: {
    fontSize: 11, fontWeight: '700', color: C.textMuted,
    paddingVertical: 4,
  },
  dayHeaderSun: { color: C.sun },

  dayCircle: {
    width: 34, height: 34, borderRadius: 17,
    alignItems: 'center', justifyContent: 'center',
  },
  dayCircleSel: {
    backgroundColor: C.primary,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35, shadowRadius: 4,
    elevation: 4,
  },
  dayCircleToday: {
    borderWidth: 2, borderColor: C.primary,
  },

  dayNum:      { fontSize: 13, fontWeight: '600', color: C.textBody },
  dayNumOff:   { color: C.disabled },
  dayNumSel:   { color: C.white, fontWeight: '800' },
  dayNumSun:   { color: C.sun },

  // ── Slots card ───────────────────────────────────────────
  slotsCard: {
    backgroundColor: C.white,
    borderRadius: 18,
    padding: 14,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 6,
    elevation: 2,
  },
  slotRow: {
    flexDirection: 'row',
    gap: 8,
  },
  slot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: C.border,
    backgroundColor: '#FAFAFA',
    minHeight: 52,
  },
  slotSel: {
    backgroundColor: C.primary,
    borderColor: C.primary,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25, shadowRadius: 4,
    elevation: 3,
  },
  slotComplet: {
    backgroundColor: '#F5F5F5',
    borderColor: '#EEEEEE',
  },
  slotText:        { fontSize: 13, fontWeight: '700', color: C.text },
  slotTextSel:     { color: C.white },
  slotTextComplet: { fontSize: 12, color: C.disabled },
  completLabel: {
    fontSize: 9, color: C.disabled, fontWeight: '600',
    marginTop: 2, textTransform: 'uppercase', letterSpacing: 0.3,
  },

  // ── Summary card ─────────────────────────────────────────
  summaryCard: {
    backgroundColor: C.cardBlue,
    borderRadius: 16,
    padding: 16,
    marginTop: 18,
    borderLeftWidth: 4,
    borderLeftColor: C.primary,
    gap: 8,
  },
  summaryTitle: {
    fontSize: 11, fontWeight: '800', color: C.primary,
    textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 2,
  },
  summaryRow:  { flexDirection: 'row', alignItems: 'center', gap: 10 },
  summaryIcon: { fontSize: 15, width: 22 },
  summaryText: { fontSize: 13, color: C.textBody, flex: 1, fontWeight: '500' },

  // ── Bottom bar ───────────────────────────────────────────
  bottomBar: {
    backgroundColor: C.white,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.06)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.06, shadowRadius: 8,
    elevation: 10,
    gap: 8,
  },
  hint: {
    fontSize: 12, color: C.textMuted, textAlign: 'center',
  },
  confirmBtn: {
    backgroundColor: C.primary,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center', justifyContent: 'center',
  },
  confirmBtnOff: { backgroundColor: C.border },
  confirmText:    { fontSize: 15, fontWeight: '700', color: C.white },
  confirmTextOff: { color: C.textMuted },
});
