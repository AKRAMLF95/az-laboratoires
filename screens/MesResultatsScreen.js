import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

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
  green:       '#2E7D32',
  greenLight:  '#E8F5E9',
  greenDot:    '#4CAF50',
  orange:      '#E65100',
  orangeLight: '#FFF3E0',
  orangeDot:   '#FF6D00',
};

// ─── Données mock ─────────────────────────────────────────────────────────────
const RESULTATS_MOCK = [
  {
    id: 'r1',
    date: 'Sam. 05 Avril 2026',
    heure: '08h30',
    lieu: 'domicile',
    adresse: 'Cité Mohamadia, Birkhadem',
    analyses: ['NFS', 'Glycémie à jeun', 'CRP'],
    statut: 'disponible',
    timestamp: new Date(2026, 3, 5).getTime(),
    fichier: 'resultats_05_04_2026.pdf',
  },
  {
    id: 'r2',
    date: 'Mer. 05 Mars 2026',
    heure: '09h00',
    lieu: 'labo',
    adresse: '',
    analyses: ['TSH', 'T3 libre', 'T4 libre'],
    statut: 'disponible',
    timestamp: new Date(2026, 2, 5).getTime(),
    fichier: 'resultats_05_03_2026.pdf',
  },
  {
    id: 'r3',
    date: 'Lun. 14 Avril 2026',
    heure: '07h30',
    lieu: 'labo',
    adresse: '',
    analyses: ['Cholestérol total', 'HbA1c', 'Créatinine'],
    statut: 'en_attente',
    timestamp: new Date(2026, 3, 14).getTime(),
    fichier: null,
  },
];

// ─── Statut config ────────────────────────────────────────────────────────────
const STATUT = {
  disponible: { label: 'Disponible', bg: C.greenLight,  color: C.green,  dot: C.greenDot  },
  en_attente: { label: 'En attente', bg: C.orangeLight, color: C.orange, dot: C.orangeDot },
};

// ─── ResultatCard ─────────────────────────────────────────────────────────────
function ResultatCard({ item, onPress }) {
  const st = STATUT[item.statut] ?? STATUT.en_attente;
  return (
    <TouchableOpacity style={s.card} onPress={onPress} activeOpacity={0.85}>
      {/* Statut badge */}
      <View style={[s.badge, { backgroundColor: st.bg }]}>
        <View style={[s.badgeDot, { backgroundColor: st.dot }]} />
        <Text style={[s.badgeText, { color: st.color }]}>{st.label}</Text>
      </View>

      {/* Date / lieu */}
      <View style={s.cardRow}>
        <Text style={s.cardIcon}>{'📅'}</Text>
        <Text style={s.cardText}>{item.date}</Text>
        <Text style={s.cardSep}>{'·'}</Text>
        <Text style={s.cardText}>{item.heure}</Text>
      </View>
      <View style={s.cardRow}>
        <Text style={s.cardIcon}>{item.lieu === 'domicile' ? '🏠' : '🏥'}</Text>
        <Text style={s.cardText}>
          {item.lieu === 'domicile' ? item.adresse : 'AZ Laboratoires — Birkhadem'}
        </Text>
      </View>

      {/* Analyses */}
      <View style={s.tagRow}>
        {item.analyses.map((a) => (
          <View key={a} style={s.tag}>
            <Text style={s.tagText}>{a}</Text>
          </View>
        ))}
      </View>

      {/* Action */}
      <TouchableOpacity
        style={[s.btnVoir, item.statut !== 'disponible' && s.btnVoirDisabled]}
        onPress={item.statut === 'disponible' ? onPress : null}
        activeOpacity={item.statut === 'disponible' ? 0.8 : 1}
      >
        <Text style={[s.btnVoirText, item.statut !== 'disponible' && s.btnVoirTextDisabled]}>
          {item.statut === 'disponible' ? 'Voir les résultats →' : 'Résultats en cours de traitement'}
        </Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

// ─── EmptyState ───────────────────────────────────────────────────────────────
function EmptyState({ navigation }) {
  return (
    <View style={s.empty}>
      <Text style={s.emptyEmoji}>{'📊'}</Text>
      <Text style={s.emptyTitle}>{'Aucun résultat'}</Text>
      <Text style={s.emptyBody}>{'ما عندكش نتائج حاليًا.\nخذ موعد باش تبدأ !'}</Text>
      <TouchableOpacity
        style={s.emptyBtn}
        onPress={() => navigation.navigate('NewRdvStep1')}
        activeOpacity={0.85}
      >
        <Text style={s.emptyBtnText}>{'Prendre un RDV'}</Text>
      </TouchableOpacity>
    </View>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────
export default function MesResultatsScreen({ navigation }) {
  const [liste] = useState(RESULTATS_MOCK);

  const disponibles = liste.filter((r) => r.statut === 'disponible');
  const enAttente   = liste.filter((r) => r.statut === 'en_attente');

  return (
    <SafeAreaView style={s.safeArea} edges={['top']}>
      <View style={s.root}>

        {/* Header */}
        <View style={s.header}>
          <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
            <Text style={s.backText}>{'←'}</Text>
          </TouchableOpacity>
          <View style={s.headerCenter}>
            <Text style={s.headerTitle}>{'Mes résultats'}</Text>
            <Text style={s.headerSub}>{'نتائج التحاليل'}</Text>
          </View>
          <View style={s.backBtn} />
        </View>

        {liste.length === 0 ? (
          <EmptyState navigation={navigation} />
        ) : (
          <ScrollView
            style={s.scroll}
            contentContainerStyle={s.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Section disponibles */}
            {disponibles.length > 0 ? (
              <>
                <View style={s.sectionHeader}>
                  <Text style={s.sectionTitle}>{'Résultats disponibles'}</Text>
                  {disponibles.length > 0 ? (
                    <View style={s.sectionBadge}>
                      <Text style={s.sectionBadgeText}>{disponibles.length}</Text>
                    </View>
                  ) : null}
                </View>
                {disponibles.map((item) => (
                  <ResultatCard
                    key={item.id}
                    item={item}
                    onPress={() => navigation.navigate('MesResultatsDetail', { resultat: item })}
                  />
                ))}
              </>
            ) : null}

            {/* Section en attente */}
            {enAttente.length > 0 ? (
              <>
                <View style={s.sectionHeader}>
                  <Text style={s.sectionTitle}>{'En cours de traitement'}</Text>
                </View>
                {enAttente.map((item) => (
                  <ResultatCard
                    key={item.id}
                    item={item}
                    onPress={() => {}}
                  />
                ))}
              </>
            ) : null}

            <View style={{ height: 32 }} />
          </ScrollView>
        )}
      </View>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: C.primary },
  root:     { flex: 1, backgroundColor: C.bg },
  scroll:   { flex: 1 },
  scrollContent: { padding: 18 },

  // Header
  header: {
    backgroundColor: C.primary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  backBtn:      { width: 40, alignItems: 'flex-start', justifyContent: 'center' },
  backText:     { fontSize: 22, color: '#fff', fontWeight: '600' },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle:  { fontSize: 17, fontWeight: '800', color: '#fff', letterSpacing: 0.3 },
  headerSub:    { fontSize: 12, color: 'rgba(255,255,255,0.72)', marginTop: 1 },

  // Section
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    marginTop: 8,
    gap: 8,
  },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: C.text, letterSpacing: 0.2 },
  sectionBadge: {
    backgroundColor: C.primary,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  sectionBadgeText: { fontSize: 11, fontWeight: '700', color: '#fff' },

  // Card
  card: {
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 3,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 12,
    gap: 6,
  },
  badgeDot:  { width: 7, height: 7, borderRadius: 4 },
  badgeText: { fontSize: 12, fontWeight: '700' },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  cardIcon: { fontSize: 14 },
  cardText: { fontSize: 13, color: C.textBody },
  cardSep:  { color: C.textMuted, fontSize: 13 },
  tagRow:   { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4, marginBottom: 14 },
  tag: {
    backgroundColor: C.cardBlue,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  tagText: { fontSize: 12, color: C.primary, fontWeight: '600' },

  // Bouton voir
  btnVoir: {
    backgroundColor: C.primary,
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
  },
  btnVoirDisabled: {
    backgroundColor: '#ECEFF1',
  },
  btnVoirText:         { fontSize: 13, fontWeight: '700', color: '#fff' },
  btnVoirTextDisabled: { color: C.textMuted },

  // Empty state
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  emptyEmoji: { fontSize: 56, marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: C.text, marginBottom: 8 },
  emptyBody:  { fontSize: 14, color: C.textMuted, textAlign: 'center', lineHeight: 22, marginBottom: 28 },
  emptyBtn: {
    backgroundColor: C.primary,
    borderRadius: 14,
    paddingHorizontal: 28,
    paddingVertical: 14,
  },
  emptyBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
