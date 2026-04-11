import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import StepIndicator from '../components/StepIndicator';

// ─── Palette ─────────────────────────────────────────────────────────────────
const C = {
  primary:     '#1565C0',
  primaryDark: '#0D47A1',
  lightBlue:   '#90CAF9',
  bg:          '#f5f7fb',
  white:       '#ffffff',
  cardBlue:    '#E3F2FD',
  text:        '#1A237E',
  textBody:    '#37474F',
  textMuted:   '#78909C',
  border:      '#E0E0E0',
  yellow:      '#F9A825',
  yellowLight: '#FFF8E1',
};

// ─── LieuCard ────────────────────────────────────────────────────────────────
function LieuCard({ id, icon, title, lines, badge, selected, onSelect }) {
  const active = selected === id;
  return (
    <TouchableOpacity
      style={[s.card, active && s.cardActive]}
      onPress={() => onSelect(id)}
      activeOpacity={0.80}
    >
      {/* Selection indicator top-right */}
      <View style={[s.radio, active && s.radioActive]}>
        {active ? <View style={s.radioDot} /> : null}
      </View>

      {/* Icon bubble */}
      <View style={[s.iconBubble, { backgroundColor: active ? C.primary + '18' : '#F5F5F5' }]}>
        <Text style={s.icon}>{icon}</Text>
      </View>

      {/* Text content */}
      <View style={s.cardBody}>
        <Text style={[s.cardTitle, active && s.cardTitleActive]}>
          {title}
        </Text>
        {lines.map((line, i) => (
          <Text key={i} style={s.cardLine}>{line}</Text>
        ))}
        {badge ? (
          <View style={s.badge}>
            <Text style={s.badgeText}>{badge}</Text>
          </View>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────
export default function LieuScreen({ navigation, route }) {
  // Analyses reçues de l'étape précédente
  const { analyses = [] } = route.params ?? {};

  // 'labo' sélectionné par défaut
  const [lieu, setLieu] = useState('labo');

  const handleNext = () => {
    if (lieu === 'labo') {
      navigation.navigate('DateScreen', { analyses, lieu: 'labo' });
    } else {
      navigation.navigate('AdresseScreen', { analyses, lieu: 'domicile' });
    }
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
              <Text style={s.hTitle}>{'LIEU DE LA PRISE DE SANG'}</Text>
              <Text style={s.hSub}>{'Étape 3 sur 4'}</Text>
            </View>

            <View style={s.hSpacer} />

          </View>
        </View>

        {/* ════════════ STEP INDICATOR ════════════ */}
        <StepIndicator total={4} current={3} />

        {/* ════════════ CONTENT ════════════ */}
        <ScrollView
          style={s.scroll}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >

          {/* Question */}
          <View style={s.questionBlock}>
            <Text style={s.questionTitle}>
              {'Où souhaitez-vous\nfaire la prise de sang ?'}
            </Text>
            <Text style={s.questionSub}>
              {`${analyses.length} analyse${analyses.length > 1 ? 's' : ''} sélectionnée${analyses.length > 1 ? 's' : ''}`}
            </Text>
          </View>

          {/* ── Option 1 : Au laboratoire ── */}
          <LieuCard
            id={'labo'}
            icon={'🏥'}
            title={'Au laboratoire'}
            lines={[
              'AZ Laboratoires — Birkhadem, Alger',
              'Lun\u2013Sam\u00a0: 07h00 \u2013 17h00',
            ]}
            badge={'Gratuit'}
            selected={lieu}
            onSelect={setLieu}
          />

          {/* ── Option 2 : À domicile ── */}
          <LieuCard
            id={'domicile'}
            icon={'🏠'}
            title={'À mon domicile'}
            lines={[
              'Notre technicien se déplace chez vous',
              'Frais selon distance calculés automatiquement',
              'البريكاد عندك — بلا ما تخرج',
            ]}
            selected={lieu}
            onSelect={setLieu}
          />

          {/* ── Info card jaune ── */}
          <View style={s.infoCard}>
            <Text style={s.infoIcon}>{'📍'}</Text>
            <View style={s.infoBody}>
              <Text style={s.infoTitle}>
                {'Service à domicile'}
              </Text>
              <Text style={s.infoText}>
                {'Disponible dans un rayon de 15 km autour du laboratoire (Birkhadem, Alger).'}
              </Text>
            </View>
          </View>

          {/* Résumé analyses */}
          {analyses.length > 0 ? (
            <View style={s.analysesSummary}>
              <Text style={s.analysesSummaryTitle}>{'Vos analyses :'}</Text>
              <Text style={s.analysesSummaryList} numberOfLines={3} ellipsizeMode={'tail'}>
                {analyses.join(' · ')}
              </Text>
            </View>
          ) : null}

          <View style={s.spacer} />

        </ScrollView>

        {/* ════════════ BOUTON BAS ════════════ */}
        <View style={s.bottomBar}>
          <TouchableOpacity
            style={s.nextBtn}
            onPress={handleNext}
            activeOpacity={0.82}
          >
            <Text style={s.nextBtnText}>
              {lieu === 'labo' ? 'Choisir la date →' : 'Entrer mon adresse →'}
            </Text>
          </TouchableOpacity>
        </View>

      </View>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const s = StyleSheet.create({

  safe: { flex: 1, backgroundColor: C.primary },
  root: { flex: 1, backgroundColor: C.bg },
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
  hRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center', justifyContent: 'center',
  },
  backArrow: { fontSize: 20, color: C.white, fontWeight: '700', lineHeight: 24 },
  hCenter:   { alignItems: 'center', flex: 1, paddingHorizontal: 8 },
  hSpacer:   { width: 40 },
  hTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: C.white,
    letterSpacing: 1.2,
    textAlign: 'center',
  },
  hSub: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.70)',
    fontWeight: '500',
    marginTop: 2,
  },

  // ── Question block ───────────────────────────────────────
  questionBlock: { paddingTop: 22, paddingBottom: 18, paddingHorizontal: 4 },
  questionTitle: {
    fontSize: 20, fontWeight: '800', color: C.text, lineHeight: 28,
  },
  questionSub: { fontSize: 13, color: C.textMuted, marginTop: 6 },

  // ── Lieu Card ────────────────────────────────────────────
  card: {
    backgroundColor: C.white,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: C.border,
    padding: 18,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
  },
  cardActive: {
    borderColor: C.primary,
    shadowColor: C.primary,
    shadowOpacity: 0.14,
    shadowRadius: 8,
    elevation: 5,
  },

  // Radio
  radio: {
    width: 22, height: 22, borderRadius: 11,
    borderWidth: 2, borderColor: C.border,
    alignItems: 'center', justifyContent: 'center',
    position: 'absolute',
    top: 16, right: 16,
  },
  radioActive: { borderColor: C.primary },
  radioDot: {
    width: 10, height: 10, borderRadius: 5,
    backgroundColor: C.primary,
  },

  // Icon bubble
  iconBubble: {
    width: 52, height: 52, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  icon: { fontSize: 26 },

  // Card body
  cardBody: { flex: 1, paddingRight: 28 },
  cardTitle: {
    fontSize: 15, fontWeight: '700',
    color: C.textBody, marginBottom: 6,
  },
  cardTitleActive: { color: C.primary },
  cardLine: {
    fontSize: 12, color: C.textMuted,
    lineHeight: 19, marginBottom: 1,
  },

  // Badge
  badge: {
    alignSelf: 'flex-start',
    marginTop: 8,
    backgroundColor: '#E8F5E9',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  badgeText: { fontSize: 11, fontWeight: '700', color: '#388E3C' },

  // ── Info card jaune ──────────────────────────────────────
  infoCard: {
    backgroundColor: C.yellowLight,
    borderRadius: 14,
    borderLeftWidth: 4,
    borderLeftColor: C.yellow,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 14,
  },
  infoIcon: { fontSize: 20, lineHeight: 24 },
  infoBody: { flex: 1 },
  infoTitle: {
    fontSize: 13, fontWeight: '700',
    color: '#7B5800', marginBottom: 3,
  },
  infoText: { fontSize: 12, color: '#7B5800', lineHeight: 18 },

  // ── Analyses summary ─────────────────────────────────────
  analysesSummary: {
    backgroundColor: C.cardBlue,
    borderRadius: 14,
    padding: 14,
    marginBottom: 4,
  },
  analysesSummaryTitle: {
    fontSize: 11, fontWeight: '700',
    color: C.primary, marginBottom: 5,
    textTransform: 'uppercase', letterSpacing: 0.5,
  },
  analysesSummaryList: {
    fontSize: 12, color: C.textBody, lineHeight: 18,
  },

  // ── Bottom bar ───────────────────────────────────────────
  bottomBar: {
    backgroundColor: C.white,
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.06)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 10,
  },
  nextBtn: {
    backgroundColor: C.primary,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextBtnText: { fontSize: 15, fontWeight: '700', color: C.white },
});
