import React, { useState, useMemo, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  TextInput,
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

// ─── Catalogue complet des analyses ──────────────────────────────────────────
const CATEGORIES = [
  {
    id: 'hematologie',
    label: 'Hématologie',
    emoji: '🩸',
    color: '#E53935',
    analyses: [
      'NFS', 'Hémogramme', 'VS', 'Groupe sanguin rhésus',
      'Hémostase', 'TP', 'TCA', 'Fibrinogène', 'INR',
      'Frottis sanguin', 'Réticulocytes', 'Numération plaquettaire',
    ],
  },
  {
    id: 'biochimie',
    label: 'Biochimie sanguine',
    emoji: '🧪',
    color: '#F57C00',
    analyses: [
      'Glycémie à jeun', 'HbA1c', 'Insulinémie',
      'Cholestérol total', 'HDL', 'LDL', 'Triglycérides',
      'Créatinine', 'Urée', 'Acide urique',
      'Protéines totales', 'Albumine',
      'Bilirubine totale', 'Bilirubine directe',
      'ASAT', 'ALAT', 'GGT', 'PAL', 'LDH', 'CPK',
      'Amylase', 'Lipase',
      'Fer sérique', 'Ferritine', 'Transferrine',
      'Calcium', 'Phosphore', 'Magnésium',
      'Sodium', 'Potassium', 'Chlore', 'Bicarbonates',
    ],
  },
  {
    id: 'serologie',
    label: 'Sérologie & Immunologie',
    emoji: '🛡️',
    color: '#7B1FA2',
    analyses: [
      'CRP', 'CRP ultra-sensible', 'VS',
      'HIV 1&2', 'Hépatite B (AgHBs)', 'Hépatite C (Ac anti-HCV)', 'Hépatite A',
      'TPHA', 'VDRL', 'Syphilis',
      'Toxoplasmose IgG IgM', 'Rubéole IgG IgM',
      'CMV IgG IgM', 'Herpès IgG IgM',
      'Chlamydia', 'Mycoplasme',
      'Facteur rhumatoïde', 'AAN', 'ANCA',
      'Électrophorèse des protéines',
      'Immunoglobulines IgG IgA IgM',
      'Coombs direct', 'Coombs indirect',
    ],
  },
  {
    id: 'hormonologie',
    label: 'Hormonologie',
    emoji: '⚗️',
    color: '#0288D1',
    analyses: [
      'TSH', 'T3 libre', 'T4 libre',
      'FSH', 'LH', 'Prolactine', 'Oestradiol',
      'Progestérone', 'Testostérone', 'DHEA',
      'Cortisol', 'ACTH', 'Insuline', 'Peptide C',
      'Beta HCG (grossesse)', 'AFP',
      'PSA total', 'PSA libre',
      'CA 125', 'CA 15-3', 'CA 19-9', 'ACE',
    ],
  },
  {
    id: 'urines',
    label: 'Urines',
    emoji: '💧',
    color: '#F9A825',
    analyses: [
      'Examen cytobactériologique (ECBU)',
      'Bandelette urinaire (BU)',
      'Protéinurie 24h', 'Microalbuminurie',
      'Clairance créatinine', 'Urée urinaire',
      'Acide urique urinaire', 'Calcium urinaire',
      'Ionogramme urinaire', 'Cytologie urinaire',
      'Recherche BK urinaire', 'Test grossesse urinaire',
    ],
  },
  {
    id: 'sperme',
    label: 'Sperme',
    emoji: '🔬',
    color: '#388E3C',
    analyses: [
      'Spermogramme complet', 'Spermocytogramme', 'Spermoculture',
      'Test de migration survie (TMS)',
      'Fragmentation ADN spermatique',
      'Anticorps anti-spermatozoïdes',
      'Fructose séminal', 'Zinc séminal',
    ],
  },
  {
    id: 'selles',
    label: 'Selles',
    emoji: '🧫',
    color: '#8D6E63',
    analyses: [
      'Coproculture', 'Parasitologie des selles',
      'Recherche sang occulte',
      'Helicobacter pylori Ag selles',
      'Calprotectine fécale', 'Elastase pancréatique',
    ],
  },
  {
    id: 'microbiologie',
    label: 'Microbiologie',
    emoji: '🦠',
    color: '#D32F2F',
    analyses: [
      'Hémoculture', 'Prélèvement gorge', 'Prélèvement nasal',
      'ECBC (crachat)', 'Prélèvement vaginal', 'Prélèvement urétral',
      'Prélèvement plaie', 'BK crachats',
      'Antibiogramme', 'Fungogramme',
      'PCR COVID-19', 'PCR grippe', 'PCR Chlamydia', 'PCR HPV',
      'Ag légionelle urinaire', 'Ag pneumocoque',
    ],
  },
  {
    id: 'genetique',
    label: 'Génétique & Biologie Moléculaire',
    emoji: '🧬',
    color: '#512DA8',
    analyses: [
      'Caryotype', 'PCR BCR-ABL',
      'Mutation BRCA1 BRCA2', 'HLA typage', 'Chimerisme',
      'PCR CMV', 'PCR EBV', 'PCR HSV',
      'PCR Toxoplasme', 'PCR Parvovirus B19',
    ],
  },
  {
    id: 'preop',
    label: 'Bilan Préopératoire',
    emoji: '🏥',
    color: '#0097A7',
    analyses: [
      'NFS + Plaquettes', 'Groupe sanguin Rhésus', 'TP TCA',
      'Glycémie', 'Créatinine', 'Ionogramme',
      'ECG (référence médecin)',
      'Radiographie thorax (référence médecin)',
    ],
  },
  {
    id: 'prenatal',
    label: 'Bilan Prénatal',
    emoji: '🤱',
    color: '#E91E63',
    analyses: [
      'Groupe sanguin', 'NFS', 'Toxoplasmose',
      'Rubéole', 'Syphilis', 'HIV', 'Hépatite B', 'Hépatite C',
      'Glycémie', 'Albuminurie',
      'Amniocentèse (référence)', 'Triple test', 'DPNI',
    ],
  },
  {
    id: 'allergologie',
    label: 'Allergologie',
    emoji: '🌿',
    color: '#558B2F',
    analyses: [
      'IgE totales', 'Phadiatop',
      'Panel allergie alimentaire', 'Panel allergie respiratoire',
      'ISAC allergie multiplex',
      'Tests cutanés (référence médecin)',
    ],
  },
];

// ─── AnalysisTag ─────────────────────────────────────────────────────────────
function AnalysisTag({ name, isSelected, color, onPress }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.72}
      style={[
        s.tag,
        isSelected && { backgroundColor: color, borderColor: color },
      ]}
    >
      {isSelected ? <Text style={s.tagCheck}>{'✓ '}</Text> : null}
      <Text style={[s.tagText, isSelected && s.tagTextOn]}>
        {name}
      </Text>
    </TouchableOpacity>
  );
}

// ─── CategorySection ─────────────────────────────────────────────────────────
function CategorySection({ cat, selected, onToggle }) {
  const selCount = cat.analyses.filter(a => selected.has(a)).length;

  return (
    <View style={s.section}>

      {/* Header */}
      <View style={[s.catHeader, { borderLeftColor: cat.color }]}>
        <View style={[s.catBubble, { backgroundColor: cat.color + '22' }]}>
          <Text style={s.catEmoji}>{cat.emoji}</Text>
        </View>
        <View style={s.catInfo}>
          <Text style={s.catLabel}>{cat.label}</Text>
          <Text style={s.catSub}>
            {selCount > 0
              ? `${selCount} / ${cat.analyses.length} sélectionnée${selCount > 1 ? 's' : ''}`
              : `${cat.analyses.length} analyses`
            }
          </Text>
        </View>
        {selCount > 0 ? (
          <View style={[s.catBadge, { backgroundColor: cat.color }]}>
            <Text style={s.catBadgeText}>{String(selCount)}</Text>
          </View>
        ) : null}
      </View>

      {/* Tags grid */}
      <View style={s.tagsGrid}>
        {cat.analyses.map(name => (
          <AnalysisTag
            key={name}
            name={name}
            isSelected={selected.has(name)}
            color={cat.color}
            onPress={() => onToggle(name)}
          />
        ))}
      </View>

    </View>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────
export default function NewRdvStep2ManuelScreen({ navigation }) {
  const [selected, setSelected] = useState(new Set());
  const [query,    setQuery]    = useState('');

  // Filtered categories based on search query
  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return CATEGORIES;
    return CATEGORIES
      .map(c => ({
        ...c,
        analyses: c.analyses.filter(a => a.toLowerCase().includes(q)),
      }))
      .filter(c => c.analyses.length > 0);
  }, [query]);

  // Toggle a single analysis on/off
  const toggle = useCallback((name) => {
    setSelected(prev => {
      const next = new Set(prev);
      next.has(name) ? next.delete(name) : next.add(name);
      return next;
    });
  }, []);

  const count        = selected.size;
  const selectedList = [...selected];

  const handleConfirm = () => {
    // Passes selected analyses to Step 3 (date selection)
    navigation.navigate('NewRdvStep3', { analyses: selectedList });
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
              <Text style={s.hTitle}>{'CHOISIR ANALYSES'}</Text>
              <Text style={s.hSub}>{'Étape 2 sur 4'}</Text>
            </View>

            <View style={s.hSpacer} />

          </View>
        </View>

        {/* ════════════ STEP INDICATOR ════════════ */}
        <StepIndicator total={4} current={2} />

        {/* ════════════ SEARCH BAR ════════════ */}
        <View style={s.searchWrap}>
          <Text style={s.searchIcon}>{'🔍'}</Text>
          <TextInput
            style={s.searchInput}
            placeholder={'Rechercher une analyse...'}
            placeholderTextColor={'#B0BEC5'}
            value={query}
            onChangeText={setQuery}
            returnKeyType={'search'}
            autoCapitalize={'none'}
            autoCorrect={false}
          />
          {query.length > 0 ? (
            <TouchableOpacity
              onPress={() => setQuery('')}
              style={s.clearWrap}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Text style={s.clearBtn}>{'✕'}</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {/* ════════════ CATEGORIES LIST ════════════ */}
        <FlatList
          data={filtered}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <CategorySection
              cat={item}
              selected={selected}
              onToggle={toggle}
            />
          )}
          ListEmptyComponent={
            <View style={s.empty}>
              <Text style={s.emptyEmoji}>{'🔍'}</Text>
              <Text style={s.emptyTitle}>{'Aucun résultat'}</Text>
              <Text style={s.emptySub}>
                {'Essayez un autre terme de recherche'}
              </Text>
            </View>
          }
          contentContainerStyle={s.listContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps={'handled'}
          keyboardDismissMode={'on-drag'}
          removeClippedSubviews={true}
        />

        {/* ════════════ BOTTOM BAR ════════════ */}
        <View style={s.bottomBar}>

          {/* Info row */}
          {count > 0 ? (
            <View style={s.bottomInfo}>
              <Text style={s.bottomCount}>
                {`${count} analyse${count > 1 ? 's' : ''} sélectionnée${count > 1 ? 's' : ''}`}
              </Text>
              <Text
                style={s.bottomList}
                numberOfLines={1}
                ellipsizeMode={'tail'}
              >
                {selectedList.join(' · ')}
              </Text>
            </View>
          ) : (
            <Text style={s.bottomEmpty}>
              {'Sélectionnez au moins une analyse pour continuer'}
            </Text>
          )}

          {/* Confirm button */}
          <TouchableOpacity
            style={[s.confirmBtn, count === 0 && s.confirmOff]}
            disabled={count === 0}
            onPress={handleConfirm}
            activeOpacity={0.82}
          >
            <Text style={[s.confirmText, count === 0 && s.confirmTextOff]}>
              {`Confirmer (${count}) →`}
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
  backArrow: {
    fontSize: 20, color: C.white, fontWeight: '700', lineHeight: 24,
  },
  hCenter: { alignItems: 'center' },
  hTitle: {
    fontSize: 16, fontWeight: '800', color: C.white, letterSpacing: 1.5,
  },
  hSub: {
    fontSize: 12, color: 'rgba(255,255,255,0.70)', fontWeight: '500', marginTop: 2,
  },
  hSpacer: { width: 40 },

  // ── Search ──────────────────────────────────────────────
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.white,
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 8,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 9,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
    gap: 8,
  },
  searchIcon:  { fontSize: 15 },
  searchInput: { flex: 1, fontSize: 14, color: C.textBody, paddingVertical: 1 },
  clearWrap:   { padding: 2 },
  clearBtn:    { fontSize: 13, color: C.textMuted, fontWeight: '700' },

  // ── FlatList ─────────────────────────────────────────────
  listContent: { paddingHorizontal: 16, paddingBottom: 12 },

  // ── Category section ────────────────────────────────────
  section: {
    backgroundColor: C.white,
    borderRadius: 16,
    marginBottom: 10,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  catHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderLeftWidth: 4,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.04)',
    gap: 10,
  },
  catBubble: {
    width: 36, height: 36, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  catEmoji: { fontSize: 20 },
  catInfo:  { flex: 1 },
  catLabel: { fontSize: 13, fontWeight: '700', color: C.text },
  catSub:   { fontSize: 11, color: C.textMuted, marginTop: 2 },
  catBadge: {
    paddingHorizontal: 8, paddingVertical: 3,
    borderRadius: 10, minWidth: 26, alignItems: 'center',
  },
  catBadgeText: { fontSize: 12, fontWeight: '800', color: C.white },

  // ── Tags ────────────────────────────────────────────────
  tagsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 10,
    gap: 7,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: C.border,
    backgroundColor: C.white,
  },
  tagCheck:   { fontSize: 9,  color: C.white, fontWeight: '900' },
  tagText:    { fontSize: 12, color: C.textBody, fontWeight: '500' },
  tagTextOn:  { color: C.white, fontWeight: '700' },

  // ── Empty state ─────────────────────────────────────────
  empty: {
    alignItems: 'center',
    paddingVertical: 56,
    paddingHorizontal: 32,
  },
  emptyEmoji: { fontSize: 44, marginBottom: 14 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: C.text, marginBottom: 6 },
  emptySub:   { fontSize: 13, color: C.textMuted, textAlign: 'center', lineHeight: 20 },

  // ── Bottom bar ──────────────────────────────────────────
  bottomBar: {
    backgroundColor: C.white,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.06)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 10,
    gap: 10,
  },
  bottomInfo:  { gap: 3 },
  bottomCount: { fontSize: 13, fontWeight: '700', color: C.text },
  bottomList:  { fontSize: 11, color: C.textMuted },
  bottomEmpty: { fontSize: 13, color: C.textMuted, fontStyle: 'italic' },

  confirmBtn: {
    backgroundColor: C.primary,
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmOff:      { backgroundColor: C.border },
  confirmText:     { fontSize: 15, fontWeight: '700', color: C.white },
  confirmTextOff:  { color: C.textMuted },
});
