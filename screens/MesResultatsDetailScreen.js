import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Alert,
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
};

// ─── Résultats mock par analyse ───────────────────────────────────────────────
const VALEURS_MOCK = {
  'NFS': [
    { param: 'Globules rouges (GR)', valeur: '4.8', unite: 'M/µL', ref: '4.5 – 5.9', normal: true },
    { param: 'Hémoglobine (Hb)',     valeur: '13.2', unite: 'g/dL', ref: '13.5 – 17.5', normal: false },
    { param: 'Hématocrite (Ht)',     valeur: '41', unite: '%',    ref: '41 – 53',      normal: true },
    { param: 'Globules blancs (GB)', valeur: '7.2', unite: 'G/L', ref: '4.0 – 10.0',  normal: true },
    { param: 'Plaquettes',           valeur: '230', unite: 'G/L', ref: '150 – 400',    normal: true },
  ],
  'Glycémie à jeun': [
    { param: 'Glycémie', valeur: '1.02', unite: 'g/L', ref: '0.70 – 1.10', normal: true },
  ],
  'CRP': [
    { param: 'CRP ultra-sensible', valeur: '2.4', unite: 'mg/L', ref: '< 5.0', normal: true },
  ],
  'TSH': [
    { param: 'TSH', valeur: '3.2', unite: 'mUI/L', ref: '0.4 – 4.0', normal: true },
  ],
  'T3 libre': [
    { param: 'T3 libre (FT3)', valeur: '4.1', unite: 'pmol/L', ref: '3.5 – 6.5', normal: true },
  ],
  'T4 libre': [
    { param: 'T4 libre (FT4)', valeur: '18.2', unite: 'pmol/L', ref: '11.5 – 22.7', normal: true },
  ],
};

const VALEUR_DEFAUT = (nom) => [
  { param: nom, valeur: '—', unite: '', ref: '—', normal: true },
];

// ─── LigneResultat ────────────────────────────────────────────────────────────
function LigneResultat({ item }) {
  return (
    <View style={[s.ligne, !item.normal && s.ligneAnormal]}>
      <View style={s.ligneLeft}>
        <Text style={s.ligneParam}>{item.param}</Text>
        <Text style={s.ligneRef}>{'Réf : '}{item.ref}</Text>
      </View>
      <View style={s.ligneRight}>
        <Text style={[s.ligneValeur, !item.normal && s.ligneValeurAnormal]}>
          {item.valeur}
        </Text>
        <Text style={s.ligneUnite}>{item.unite}</Text>
        {!item.normal ? (
          <View style={s.flagAnormal}>
            <Text style={s.flagText}>{'⚠'}</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────
export default function MesResultatsDetailScreen({ navigation, route }) {
  const { resultat } = route.params ?? {};

  if (!resultat) {
    return (
      <SafeAreaView style={s.safeArea} edges={['top']}>
        <View style={[s.root, { alignItems: 'center', justifyContent: 'center' }]}>
          <Text style={{ color: C.textMuted }}>{'Résultat introuvable.'}</Text>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={{ color: C.primary, marginTop: 12 }}>{'← Retour'}</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const handleTelecharger = () => {
    Alert.alert(
      'Téléchargement',
      resultat.fichier
        ? 'Le fichier ' + resultat.fichier + ' sera disponible dans vos téléchargements.'
        : 'Aucun fichier disponible pour le moment.',
      [{ text: 'OK' }]
    );
  };

  return (
    <SafeAreaView style={s.safeArea} edges={['top']}>
      <View style={s.root}>

        {/* Header */}
        <View style={s.header}>
          <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
            <Text style={s.backText}>{'←'}</Text>
          </TouchableOpacity>
          <View style={s.headerCenter}>
            <Text style={s.headerTitle}>{'Détail des résultats'}</Text>
            <Text style={s.headerSub}>{resultat.date}</Text>
          </View>
          <View style={s.backBtn} />
        </View>

        <ScrollView
          style={s.scroll}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >

          {/* Récap RDV */}
          <View style={s.recapCard}>
            <View style={s.recapRow}>
              <Text style={s.recapIcon}>{'📅'}</Text>
              <Text style={s.recapText}>{resultat.date}{' — '}{resultat.heure}</Text>
            </View>
            <View style={s.recapRow}>
              <Text style={s.recapIcon}>{resultat.lieu === 'domicile' ? '🏠' : '🏥'}</Text>
              <Text style={s.recapText}>
                {resultat.lieu === 'domicile'
                  ? resultat.adresse
                  : 'AZ Laboratoires — Birkhadem'}
              </Text>
            </View>
          </View>

          {/* Résultats par analyse */}
          {resultat.analyses.map((nomAnalyse) => {
            const lignes = VALEURS_MOCK[nomAnalyse] ?? VALEUR_DEFAUT(nomAnalyse);
            const aAnormal = lignes.some((l) => !l.normal);
            return (
              <View key={nomAnalyse} style={s.analyseBlock}>
                <View style={s.analyseHeader}>
                  <Text style={s.analyseNom}>{nomAnalyse}</Text>
                  {aAnormal ? (
                    <View style={s.analyseFlag}>
                      <Text style={s.analyseFlagText}>{'Hors norme'}</Text>
                    </View>
                  ) : (
                    <View style={[s.analyseFlag, s.analyseFlagOk]}>
                      <Text style={[s.analyseFlagText, s.analyseFlagTextOk]}>{'Normal'}</Text>
                    </View>
                  )}
                </View>
                {lignes.map((l, i) => (
                  <LigneResultat key={i} item={l} />
                ))}
              </View>
            );
          })}

          {/* Note médecin */}
          <View style={s.noteCard}>
            <Text style={s.noteTitle}>{'📋 Note'}</Text>
            <Text style={s.noteBody}>
              {'Ces résultats sont fournis à titre indicatif.\nConsultez votre médecin pour toute interprétation médicale.'}
            </Text>
          </View>

          <View style={{ height: 32 }} />
        </ScrollView>

        {/* Bouton télécharger */}
        <View style={s.bottomBar}>
          <TouchableOpacity style={s.btnDl} onPress={handleTelecharger} activeOpacity={0.85}>
            <Text style={s.btnDlText}>{'⬇  Télécharger le PDF'}</Text>
          </TouchableOpacity>
        </View>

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

  // Recap card
  recapCard: {
    backgroundColor: C.cardBlue,
    borderRadius: 14,
    padding: 14,
    marginBottom: 20,
    gap: 8,
    borderLeftWidth: 4,
    borderLeftColor: C.primary,
  },
  recapRow:  { flexDirection: 'row', alignItems: 'center', gap: 8 },
  recapIcon: { fontSize: 15 },
  recapText: { fontSize: 13, color: C.textBody, flexShrink: 1 },

  // Analyse block
  analyseBlock: {
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  analyseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  analyseNom: { fontSize: 15, fontWeight: '800', color: C.text },
  analyseFlag: {
    backgroundColor: '#FFEBEE',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  analyseFlagText:    { fontSize: 11, fontWeight: '700', color: '#C62828' },
  analyseFlagOk:      { backgroundColor: C.greenLight },
  analyseFlagTextOk:  { color: C.green },

  // Ligne résultat
  ligne: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#F0F4F8',
  },
  ligneAnormal: { backgroundColor: '#FFF8F8', marginHorizontal: -16, paddingHorizontal: 16 },
  ligneLeft:  { flex: 1 },
  ligneParam: { fontSize: 13, fontWeight: '600', color: C.textBody },
  ligneRef:   { fontSize: 11, color: C.textMuted, marginTop: 2 },
  ligneRight: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ligneValeur:        { fontSize: 16, fontWeight: '800', color: C.text },
  ligneValeurAnormal: { color: '#C62828' },
  ligneUnite:  { fontSize: 11, color: C.textMuted, marginTop: 2 },
  flagAnormal: {
    backgroundColor: '#FFEBEE',
    borderRadius: 6,
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flagText: { fontSize: 11, color: '#C62828' },

  // Note
  noteCard: {
    backgroundColor: C.cardBlue,
    borderRadius: 14,
    padding: 14,
    marginTop: 6,
  },
  noteTitle: { fontSize: 13, fontWeight: '700', color: C.primary, marginBottom: 6 },
  noteBody:  { fontSize: 12, color: C.textBody, lineHeight: 20 },

  // Bottom bar
  bottomBar: {
    padding: 16,
    backgroundColor: C.white,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.06)',
  },
  btnDl: {
    backgroundColor: C.primary,
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
  },
  btnDlText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
