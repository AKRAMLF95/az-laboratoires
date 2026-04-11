import React from 'react';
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
};

// ─── Option Card ──────────────────────────────────────────────────────────────
function OptionCard({ icon, title, description, accent, onPress }) {
  return (
    <TouchableOpacity
      style={[s.card, { borderColor: accent }]}
      onPress={onPress}
      activeOpacity={0.78}
    >
      <View style={[s.cardIconBubble, { backgroundColor: accent + '22' }]}>
        <Text style={s.cardIcon}>{icon}</Text>
      </View>
      <View style={s.cardBody}>
        <Text style={s.cardTitle}>{title}</Text>
        <Text style={s.cardDesc}>{description}</Text>
      </View>
      <View style={[s.cardArrow, { backgroundColor: accent + '22' }]}>
        <Text style={[s.cardArrowText, { color: accent }]}>{'›'}</Text>
      </View>
    </TouchableOpacity>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────
export default function NewRdvStep1Screen({ navigation }) {
  return (
    <SafeAreaView style={s.safeArea} edges={['top']}>
      <View style={s.root}>

        {/* ════════════ HEADER ════════════ */}
        <View style={s.header}>
          <View style={s.headerRow}>

            <TouchableOpacity
              style={s.backBtn}
              onPress={() => navigation.goBack()}
              activeOpacity={0.75}
            >
              <Text style={s.backArrow}>{'←'}</Text>
            </TouchableOpacity>

            <View style={s.headerCenter}>
              <Text style={s.headerLabel}>{'NOUVEAU RDV'}</Text>
              <Text style={s.headerSub}>{'Étape 1 sur 4'}</Text>
            </View>

            <View style={s.backBtnSpacer} />

          </View>
        </View>

        {/* ════════════ STEP INDICATOR ════════════ */}
        <StepIndicator total={4} current={1} />

        {/* ════════════ CONTENT ════════════ */}
        <ScrollView
          style={s.scroll}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >

          <View style={s.questionBlock}>
            <Text style={s.questionTitle}>
              {'Comment souhaitez-vous\nentrer vos analyses ?'}
            </Text>
            <Text style={s.questionSub}>
              {'Choisissez la méthode qui vous convient'}
            </Text>
          </View>

          {/* ── Option 1 : Scanner ── */}
          <OptionCard
            icon={'📷'}
            title={'Scanner mon ordonnance'}
            description={"Photo de votre ordonnance\u00a0— الذكاء الاصطناعي يقرأ تلقائياً"}
            accent={C.primary}
            onPress={() => navigation.navigate('Scan')}
          />

          {/* ── Option 2 : Saisie manuelle ── */}
          <OptionCard
            icon={'✏️'}
            title={'Saisir manuellement'}
            description={'Choisir vos analyses dans la liste\u00a0— تختار بيدك'}
            accent={C.textMuted}
            onPress={() => navigation.navigate('Analyses')}
          />

          {/* Info note */}
          <View style={s.noteBox}>
            <Text style={s.noteIcon}>{'💡'}</Text>
            <Text style={s.noteText}>
              {"Le scanner utilise l'IA pour lire votre ordonnance automatiquement et vous faire gagner du temps."}
            </Text>
          </View>

        </ScrollView>

      </View>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const s = StyleSheet.create({

  safeArea: { flex: 1, backgroundColor: C.primary },
  root:     { flex: 1, backgroundColor: C.bg },
  scroll:   { flex: 1 },
  scrollContent: { paddingHorizontal: 18, paddingTop: 8, paddingBottom: 40 },

  // Header
  header: {
    backgroundColor: C.primary,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 18,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center', justifyContent: 'center',
  },
  backArrow:     { fontSize: 20, color: C.white, fontWeight: '700', lineHeight: 24 },
  backBtnSpacer: { width: 40 },
  headerCenter:  { alignItems: 'center' },
  headerLabel: {
    fontSize: 16, fontWeight: '800', color: C.white, letterSpacing: 1.5,
  },
  headerSub: {
    fontSize: 12, color: 'rgba(255,255,255,0.70)', fontWeight: '500', marginTop: 2,
  },

  // Question block
  questionBlock: { paddingTop: 22, paddingBottom: 20, paddingHorizontal: 4 },
  questionTitle: { fontSize: 20, fontWeight: '800', color: C.text, lineHeight: 28 },
  questionSub:   { fontSize: 13, color: C.textMuted, marginTop: 6 },

  // Option card
  card: {
    backgroundColor: C.white,
    borderRadius: 18,
    borderWidth: 2,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    gap: 14,
  },
  cardIconBubble: {
    width: 56, height: 56, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
  },
  cardIcon:      { fontSize: 28 },
  cardBody:      { flex: 1 },
  cardTitle:     { fontSize: 15, fontWeight: '700', color: C.text, marginBottom: 5 },
  cardDesc:      { fontSize: 12, color: C.textBody, lineHeight: 18 },
  cardArrow: {
    width: 34, height: 34, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  cardArrowText: { fontSize: 24, fontWeight: '600', lineHeight: 28 },

  // Note box
  noteBox: {
    flexDirection: 'row',
    backgroundColor: C.cardBlue,
    borderRadius: 14,
    padding: 14,
    marginTop: 4,
    gap: 10,
    alignItems: 'flex-start',
  },
  noteIcon: { fontSize: 18, lineHeight: 22 },
  noteText: {
    flex: 1, fontSize: 12, color: C.primary, lineHeight: 18, fontWeight: '500',
  },
});
