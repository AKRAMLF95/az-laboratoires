import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import StepIndicator from '../components/StepIndicator';

// ─── Palette ─────────────────────────────────────────────────────────────────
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
  yellow:      '#F9A825',
  yellowLight: '#FFF8E1',
  mapBg:       '#ECF0F8',
  mapRoad:     '#D0D8E8',
};

// Labels pour le flux domicile (5 étapes)
const DOMICILE_LABELS = ['Méthode', 'Analyses', 'Adresse', 'Date', 'Confirm.'];

// Valeurs démo fixes
const DEMO_DISTANCE = '3.2 km';
const DEMO_FRAIS    = 500;

// Suggestions d'adresses
const SUGGESTIONS = [
  'Cité Mohamadia, Birkhadem',
  'Rue des Frères Bouadou, Bir Mourad Raïs',
  'Hydra, Alger',
  'Kouba, Alger',
  'Bachdjarah, Alger',
];

// ─── Mini Map ─────────────────────────────────────────────────────────────────
function MiniMap({ hasAddress }) {
  return (
    <View style={mm.card}>

      {/* Map background */}
      <View style={mm.mapBg}>

        {/* Street grid — horizontal */}
        <View style={mm.streetH1} />
        <View style={mm.streetH2} />

        {/* Street grid — vertical */}
        <View style={mm.streetV1} />
        <View style={mm.streetV2} />
        <View style={mm.streetV3} />

        {/* Markers row inside the map */}
        <View style={mm.markersRow}>

          {/* Lab marker */}
          <View style={mm.markerGroup}>
            <View style={[mm.bubble, { backgroundColor: '#BBDEFB' }]}>
              <Text style={mm.bubbleEmoji}>{'🏥'}</Text>
            </View>
            <View style={mm.pinBlue} />
            <Text style={mm.markerName}>{'AZ Lab'}</Text>
          </View>

          {/* Distance line + badge */}
          <View style={mm.lineGroup}>
            {hasAddress ? (
              <>
                <View style={mm.dashedLine} />
                <View style={mm.distanceBadge}>
                  <Text style={mm.distanceBadgeText}>{DEMO_DISTANCE}</Text>
                </View>
              </>
            ) : (
              <View style={mm.emptyLine} />
            )}
          </View>

          {/* Home marker */}
          <View style={mm.markerGroup}>
            <View style={[
              mm.bubble,
              { backgroundColor: hasAddress ? '#FCE4EC' : '#F5F5F5' },
            ]}>
              <Text style={mm.bubbleEmoji}>{hasAddress ? '🏠' : '❓'}</Text>
            </View>
            <View style={[mm.pinBlue, { backgroundColor: hasAddress ? '#E53935' : '#BDBDBD' }]} />
            <Text style={mm.markerName}>
              {hasAddress ? 'Vous' : '—'}
            </Text>
          </View>

        </View>
      </View>

      {/* Legend row below the map */}
      <View style={mm.legend}>
        <View style={mm.legendItem}>
          <View style={[mm.legendDot, { backgroundColor: C.primary }]} />
          <Text style={mm.legendText}>{'AZ Laboratoires — Birkhadem'}</Text>
        </View>
        {hasAddress ? (
          <View style={mm.legendItem}>
            <View style={[mm.legendDot, { backgroundColor: '#E53935' }]} />
            <Text style={mm.legendText}>{`Votre position • ${DEMO_DISTANCE} du labo`}</Text>
          </View>
        ) : null}
      </View>

    </View>
  );
}

const mm = StyleSheet.create({
  card: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.white,
  },
  mapBg: {
    height: 140,
    backgroundColor: C.mapBg,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Street grid
  streetH1: {
    position: 'absolute', left: 0, right: 0,
    top: '35%', height: 6, backgroundColor: C.mapRoad,
  },
  streetH2: {
    position: 'absolute', left: 0, right: 0,
    top: '70%', height: 4, backgroundColor: C.mapRoad,
  },
  streetV1: {
    position: 'absolute', top: 0, bottom: 0,
    left: '20%', width: 4, backgroundColor: C.mapRoad,
  },
  streetV2: {
    position: 'absolute', top: 0, bottom: 0,
    left: '50%', width: 6, backgroundColor: C.mapRoad,
  },
  streetV3: {
    position: 'absolute', top: 0, bottom: 0,
    left: '78%', width: 4, backgroundColor: C.mapRoad,
  },

  // Markers
  markersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '80%',
    zIndex: 2,
  },
  markerGroup: {
    alignItems: 'center',
    gap: 3,
  },
  bubble: {
    width: 42, height: 42, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15, shadowRadius: 4,
    elevation: 3,
  },
  bubbleEmoji: { fontSize: 22 },
  pinBlue: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: C.primary,
  },
  markerName: {
    fontSize: 9, fontWeight: '700',
    color: C.text, textAlign: 'center',
  },

  // Line between markers
  lineGroup: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    gap: 4,
  },
  dashedLine: {
    width: '100%', height: 2,
    backgroundColor: '#90CAF9',
    borderRadius: 1,
  },
  emptyLine: {
    width: '100%', height: 2,
    backgroundColor: C.border,
    borderRadius: 1,
  },
  distanceBadge: {
    backgroundColor: C.primary,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  distanceBadgeText: {
    fontSize: 10, fontWeight: '800', color: C.white,
  },

  // Legend
  legend: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 5,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  legendItem: {
    flexDirection: 'row', alignItems: 'center', gap: 7,
  },
  legendDot: {
    width: 8, height: 8, borderRadius: 4,
  },
  legendText: { fontSize: 11, color: C.textBody },
});

// ─── Screen ───────────────────────────────────────────────────────────────────
export default function AdresseScreen({ navigation, route }) {
  const { analyses = [] } = route.params ?? {};

  const [adresse,          setAdresse]          = useState('');
  const [showSuggestions,  setShowSuggestions]  = useState(false);

  const hasAddress = adresse.trim().length > 2;

  const handleSelectSuggestion = (suggestion) => {
    setAdresse(suggestion);
    setShowSuggestions(false);
  };

  const handleConfirm = () => {
    navigation.navigate('DateScreen', {
      analyses,
      lieu:             'domicile',
      adresse:          adresse.trim(),
      fraisDeplacement: DEMO_FRAIS,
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
              <Text style={s.hTitle}>{'VOTRE ADRESSE'}</Text>
              <Text style={s.hSub}>{'Étape 3 sur 5'}</Text>
            </View>

            <View style={s.hSpacer} />

          </View>
        </View>

        {/* ════════════ STEP INDICATOR ════════════ */}
        <StepIndicator
          total={5}
          current={3}
          labels={DOMICILE_LABELS}
        />

        {/* ════════════ CONTENT ════════════ */}
        <KeyboardAvoidingView
          style={s.kav}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={0}
        >
          <ScrollView
            style={s.scroll}
            contentContainerStyle={s.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps={'handled'}
          >

            {/* ── SECTION 1 : SAISIE ADRESSE ── */}
            <View style={s.sectionTitle}>
              <Text style={s.sectionLabel}>{'Votre adresse'}</Text>
              <Text style={s.sectionSub}>{'Domicile ou lieu de prise de sang'}</Text>
            </View>

            <View style={s.inputCard}>

              {/* Champ de saisie */}
              <View style={s.inputRow}>
                <Text style={s.inputIcon}>{'📍'}</Text>
                <TextInput
                  style={s.input}
                  placeholder={'Entrez votre adresse...'}
                  placeholderTextColor={'#B0BEC5'}
                  value={adresse}
                  onChangeText={setAdresse}
                  onFocus={() => setShowSuggestions(true)}
                  onBlur={() => {
                    // Délai pour laisser le temps au tap de se déclencher
                    setTimeout(() => setShowSuggestions(false), 180);
                  }}
                  returnKeyType={'done'}
                  autoCapitalize={'words'}
                  autoCorrect={false}
                  multiline={false}
                />
                {adresse.length > 0 ? (
                  <TouchableOpacity
                    onPress={() => setAdresse('')}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Text style={s.clearBtn}>{'✕'}</Text>
                  </TouchableOpacity>
                ) : null}
              </View>

              {/* Suggestions */}
              {showSuggestions ? (
                <View style={s.suggestionsBox}>
                  <Text style={s.suggestionsTitle}>{'Suggestions'}</Text>
                  {SUGGESTIONS.map((sug, i) => (
                    <TouchableOpacity
                      key={i}
                      style={[
                        s.suggestionItem,
                        i === SUGGESTIONS.length - 1 && s.suggestionItemLast,
                      ]}
                      onPress={() => handleSelectSuggestion(sug)}
                      activeOpacity={0.7}
                    >
                      <Text style={s.suggestionIcon}>{'📍'}</Text>
                      <Text style={s.suggestionText}>{sug}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              ) : null}

            </View>

            {/* ── SECTION 2 : MINI MAP ── */}
            <View style={s.sectionTitle}>
              <Text style={s.sectionLabel}>{'Carte'}</Text>
              {hasAddress ? (
                <View style={s.distanceChip}>
                  <Text style={s.distanceChipText}>{`${DEMO_DISTANCE} du labo`}</Text>
                </View>
              ) : null}
            </View>

            <MiniMap hasAddress={hasAddress} />

            {/* ── SECTION 3 : FRAIS DE DÉPLACEMENT ── */}
            <View style={s.fraisCard}>
              <View style={s.fraisHeader}>
                <Text style={s.fraisIcon}>{'🚗'}</Text>
                <Text style={s.fraisTitle}>{'Frais de déplacement'}</Text>
              </View>
              <View style={s.fraisRow}>
                <Text style={s.fraisKey}>{'Distance estimée'}</Text>
                <Text style={s.fraisVal}>{DEMO_DISTANCE}</Text>
              </View>
              <View style={s.fraisDivider} />
              <View style={s.fraisRow}>
                <Text style={s.fraisKey}>{'Frais de déplacement'}</Text>
                <Text style={[s.fraisVal, s.fraisValBlue]}>{`${DEMO_FRAIS} DA`}</Text>
              </View>
              <Text style={s.fraisNote}>
                {'Calculés automatiquement selon votre adresse'}
              </Text>
            </View>

            {/* Résumé analyses */}
            {analyses.length > 0 ? (
              <View style={s.analysesSummary}>
                <Text style={s.analysesSummaryLabel}>
                  {`${analyses.length} analyse${analyses.length > 1 ? 's' : ''} :`}
                </Text>
                <Text style={s.analysesSummaryList} numberOfLines={2} ellipsizeMode={'tail'}>
                  {analyses.join(' · ')}
                </Text>
              </View>
            ) : null}

            <View style={s.spacer} />

          </ScrollView>
        </KeyboardAvoidingView>

        {/* ════════════ BOUTON BAS ════════════ */}
        <View style={s.bottomBar}>
          {!hasAddress ? (
            <Text style={s.bottomHint}>{'Saisissez votre adresse pour continuer'}</Text>
          ) : null}
          <TouchableOpacity
            style={[s.nextBtn, !hasAddress && s.nextBtnOff]}
            disabled={!hasAddress}
            onPress={handleConfirm}
            activeOpacity={0.82}
          >
            <Text style={[s.nextBtnText, !hasAddress && s.nextBtnTextOff]}>
              {'Voir le devis →'}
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
  kav:   { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 16,
    gap: 12,
  },
  spacer: { height: 6 },

  // ── Header ──────────────────────────────────────────────
  header: {
    backgroundColor: C.primary,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 18,
  },
  hRow:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center', justifyContent: 'center',
  },
  backArrow: { fontSize: 20, color: C.white, fontWeight: '700', lineHeight: 24 },
  hCenter:   { alignItems: 'center', flex: 1, paddingHorizontal: 8 },
  hSpacer:   { width: 40 },
  hTitle: {
    fontSize: 15, fontWeight: '800', color: C.white,
    letterSpacing: 1.2, textAlign: 'center',
  },
  hSub: {
    fontSize: 12, color: 'rgba(255,255,255,0.70)',
    fontWeight: '500', marginTop: 2,
  },

  // ── Section titles ───────────────────────────────────────
  sectionTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  sectionLabel: {
    fontSize: 14, fontWeight: '700', color: C.text,
  },
  sectionSub: { fontSize: 11, color: C.textMuted },

  distanceChip: {
    backgroundColor: C.cardBlue,
    borderRadius: 10,
    paddingHorizontal: 10, paddingVertical: 3,
  },
  distanceChipText: { fontSize: 11, fontWeight: '700', color: C.primary },

  // ── Input card ──────────────────────────────────────────
  inputCard: {
    backgroundColor: C.white,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06, shadowRadius: 4,
    elevation: 2,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 10,
  },
  inputIcon:  { fontSize: 18 },
  input: {
    flex: 1,
    fontSize: 14,
    color: C.textBody,
    paddingVertical: 6,
  },
  clearBtn: { fontSize: 13, color: C.textMuted, fontWeight: '700', padding: 4 },

  // Suggestions
  suggestionsBox: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
    paddingTop: 4,
    paddingBottom: 6,
  },
  suggestionsTitle: {
    fontSize: 10, fontWeight: '700', color: C.textMuted,
    paddingHorizontal: 14, paddingVertical: 6,
    textTransform: 'uppercase', letterSpacing: 0.5,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.04)',
    gap: 10,
  },
  suggestionItemLast: { borderBottomWidth: 0 },
  suggestionIcon: { fontSize: 14, opacity: 0.6 },
  suggestionText: { fontSize: 13, color: C.textBody, flex: 1 },

  // ── Frais card ──────────────────────────────────────────
  fraisCard: {
    backgroundColor: C.cardBlue,
    borderRadius: 16,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: C.primary,
    gap: 8,
  },
  fraisHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 2,
  },
  fraisIcon:  { fontSize: 22 },
  fraisTitle: { fontSize: 14, fontWeight: '700', color: C.primary },
  fraisRow:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  fraisKey:   { fontSize: 13, color: C.textBody },
  fraisVal:   { fontSize: 13, fontWeight: '700', color: C.text },
  fraisValBlue: { color: C.primary, fontSize: 15 },
  fraisDivider: { height: 1, backgroundColor: 'rgba(21,101,192,0.12)' },
  fraisNote: { fontSize: 11, color: C.textMuted, fontStyle: 'italic', marginTop: 2 },

  // ── Analyses summary ─────────────────────────────────────
  analysesSummary: {
    backgroundColor: C.white,
    borderRadius: 12,
    padding: 12,
    borderLeftWidth: 3,
    borderLeftColor: C.primary,
    gap: 4,
  },
  analysesSummaryLabel: {
    fontSize: 11, fontWeight: '700', color: C.primary,
    textTransform: 'uppercase', letterSpacing: 0.5,
  },
  analysesSummaryList: { fontSize: 12, color: C.textBody, lineHeight: 18 },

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
  bottomHint: { fontSize: 12, color: C.textMuted, textAlign: 'center' },
  nextBtn: {
    backgroundColor: C.primary,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center', justifyContent: 'center',
  },
  nextBtnOff:     { backgroundColor: C.border },
  nextBtnText:    { fontSize: 15, fontWeight: '700', color: C.white },
  nextBtnTextOff: { color: C.textMuted },
});
