import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Modal,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// ─── Données mock ─────────────────────────────────────────────────────────────
const RDV_MOCK = [
  {
    id: '1',
    statut: 'en_attente',
    date: 'Sam. 12 Avril 2026',
    heure: '08h30',
    lieu: 'domicile',
    adresse: 'Cité Mohamadia, Birkhadem',
    analyses: ['NFS', 'Glycémie', 'CRP'],
    total: 1400,
    modePaiement: 'livraison',
    resultatsDispos: false,
    timestamp: new Date(2026, 3, 12).getTime(),
  },
  {
    id: '2',
    statut: 'confirme',
    date: 'Mer. 05 Mars 2026',
    heure: '09h00',
    lieu: 'labo',
    adresse: '',
    analyses: ['TSH', 'T3 libre', 'T4 libre'],
    total: 1200,
    modePaiement: 'carte',
    resultatsDispos: true,
    timestamp: new Date(2026, 2, 5).getTime(),
  },
];

// ─── Config statuts ───────────────────────────────────────────────────────────
const STATUT = {
  en_attente: { label: 'En attente', bg: '#FFF3E0', color: '#E65100', dot: '#FF6D00' },
  confirme:   { label: 'Confirmé',   bg: '#E8F5E9', color: '#2E7D32', dot: '#4CAF50' },
  annule:     { label: 'Annulé',     bg: '#FFEBEE', color: '#C62828', dot: '#EF5350' },
};

const LIEU_LABEL = {
  labo:     'AZ Labo — Birkhadem',
  domicile: 'À domicile',
};

const MODE_LABEL = {
  carte:     '💳 Carte bancaire',
  livraison: '💵 À la livraison',
};

// ─── Palette ──────────────────────────────────────────────────────────────────
const C = {
  primary:   '#1565C0',
  bg:        '#f5f7fb',
  white:     '#ffffff',
  cardBlue:  '#E3F2FD',
  text:      '#1A237E',
  textBody:  '#37474F',
  textMuted: '#78909C',
  border:    '#E0E0E0',
  red:       '#C62828',
  redLight:  '#FFEBEE',
};

// ─── SectionHeader ────────────────────────────────────────────────────────────
function SectionHeader({ title, count, showCount = false }) {
  return (
    <View style={sh.row}>
      <Text style={sh.title}>{title}</Text>
      {showCount && count > 0 ? (
        <View style={sh.badge}>
          <Text style={sh.badgeText}>{String(count)}</Text>
        </View>
      ) : null}
    </View>
  );
}

const sh = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'center',
    gap: 8, marginTop: 22, marginBottom: 12, paddingHorizontal: 2,
  },
  title:     { fontSize: 16, fontWeight: '800', color: C.text },
  badge: {
    backgroundColor: C.primary, borderRadius: 10,
    paddingHorizontal: 8, paddingVertical: 2, minWidth: 22, alignItems: 'center',
  },
  badgeText: { fontSize: 11, fontWeight: '800', color: C.white },
});

// ─── RdvCard ──────────────────────────────────────────────────────────────────
function RdvCard({ rdv, onDetails, onAnnuler, isPast }) {
  const cfg = STATUT[rdv.statut] ?? STATUT.en_attente;

  return (
    <View style={[rc.wrap, isPast && rc.wrapPast]}>

      {/* Top : badge statut + date/heure */}
      <View style={rc.topRow}>
        <View style={[rc.badge, { backgroundColor: cfg.bg }]}>
          <View style={[rc.dot, { backgroundColor: cfg.dot }]} />
          <Text style={[rc.badgeText, { color: cfg.color }]}>{cfg.label}</Text>
        </View>
        <View style={rc.dtRow}>
          <Text style={rc.dtIcon}>{'📅'}</Text>
          <Text style={rc.dtText}>{rdv.date}</Text>
          <Text style={rc.dtSep}>{' · '}</Text>
          <Text style={rc.dtText}>{rdv.heure}</Text>
        </View>
      </View>

      {/* Corps */}
      <View style={rc.body}>

        <View style={rc.infoRow}>
          <Text style={rc.infoIcon}>{'📍'}</Text>
          <Text style={rc.infoText}>{LIEU_LABEL[rdv.lieu] ?? rdv.lieu}</Text>
        </View>

        {rdv.lieu === 'domicile' && rdv.adresse ? (
          <View style={rc.infoRow}>
            <Text style={rc.infoIcon}>{'🏠'}</Text>
            <Text style={rc.infoText}>{rdv.adresse}</Text>
          </View>
        ) : null}

        <View style={rc.infoRow}>
          <Text style={rc.infoIcon}>{'🧪'}</Text>
          <Text style={rc.infoText} numberOfLines={1} ellipsizeMode={'tail'}>
            {rdv.analyses.join(' · ')}
          </Text>
        </View>

        {/* Footer total + mode */}
        <View style={rc.footer}>
          <View style={rc.totalRow}>
            <Text style={rc.totalAmt}>{rdv.total.toLocaleString('fr-DZ')}</Text>
            <Text style={rc.totalDA}>{' DA'}</Text>
          </View>
          <Text style={rc.modeText}>
            {rdv.modePaiement === 'carte' ? '💳 Carte' : '💵 Livraison'}
          </Text>
        </View>

      </View>

      {/* Boutons action */}
      <View style={rc.btnRow}>
        <TouchableOpacity
          style={rc.btnDetails}
          onPress={() => onDetails(rdv)}
          activeOpacity={0.8}
        >
          <Text style={rc.btnDetailsText}>{'Voir détails'}</Text>
        </TouchableOpacity>

        {isPast && rdv.resultatsDispos ? (
          <TouchableOpacity style={rc.btnResults} activeOpacity={0.8}>
            <Text style={rc.btnResultsText}>{'Voir résultats'}</Text>
          </TouchableOpacity>
        ) : !isPast && rdv.statut !== 'annule' ? (
          <TouchableOpacity
            style={rc.btnAnnuler}
            onPress={() => onAnnuler(rdv)}
            activeOpacity={0.8}
          >
            <Text style={rc.btnAnnulerText}>{'Annuler'}</Text>
          </TouchableOpacity>
        ) : null}
      </View>

    </View>
  );
}

const rc = StyleSheet.create({
  wrap: {
    backgroundColor: C.white,
    borderRadius: 18,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07, shadowRadius: 6,
    elevation: 3,
    overflow: 'hidden',
  },
  wrapPast: {
    backgroundColor: '#F8F8F8',
    shadowOpacity: 0.03,
    elevation: 1,
  },

  // Top row
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingTop: 13,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  badge: {
    flexDirection: 'row', alignItems: 'center',
    gap: 6, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5,
  },
  dot:       { width: 7, height: 7, borderRadius: 4 },
  badgeText: { fontSize: 12, fontWeight: '700' },
  dtRow:     { flexDirection: 'row', alignItems: 'center' },
  dtIcon:    { fontSize: 12, marginRight: 5 },
  dtText:    { fontSize: 12, fontWeight: '600', color: C.textBody },
  dtSep:     { fontSize: 12, color: C.textMuted },

  // Body
  body: { paddingHorizontal: 14, paddingTop: 11, paddingBottom: 4, gap: 7 },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  infoIcon: { fontSize: 13, lineHeight: 20, width: 18 },
  infoText: { fontSize: 13, color: C.textBody, flex: 1, lineHeight: 20 },

  // Footer
  footer: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8, paddingTop: 10,
    borderTopWidth: 1, borderTopColor: C.border,
  },
  totalRow: { flexDirection: 'row', alignItems: 'baseline' },
  totalAmt: { fontSize: 16, fontWeight: '900', color: C.primary },
  totalDA:  { fontSize: 12, fontWeight: '700', color: C.primary },
  modeText: { fontSize: 12, color: C.textMuted },

  // Buttons
  btnRow: {
    flexDirection: 'row', gap: 8,
    paddingHorizontal: 14, paddingTop: 10, paddingBottom: 14,
  },
  btnDetails: {
    flex: 1, backgroundColor: C.cardBlue,
    borderRadius: 10, paddingVertical: 10, alignItems: 'center',
  },
  btnDetailsText: { fontSize: 13, fontWeight: '700', color: C.primary },

  btnAnnuler: {
    flex: 1, backgroundColor: C.redLight,
    borderRadius: 10, paddingVertical: 10, alignItems: 'center',
  },
  btnAnnulerText: { fontSize: 13, fontWeight: '700', color: C.red },

  btnResults: {
    flex: 1, backgroundColor: C.primary,
    borderRadius: 10, paddingVertical: 10, alignItems: 'center',
  },
  btnResultsText: { fontSize: 13, fontWeight: '700', color: C.white },
});

// ─── Modal détail ─────────────────────────────────────────────────────────────
function DetailModal({ rdv, onClose }) {
  if (!rdv) return null;
  const cfg = STATUT[rdv.statut] ?? STATUT.en_attente;

  return (
    <Modal
      visible={true}
      transparent
      animationType={'slide'}
      onRequestClose={onClose}
    >
      <View style={md.overlay}>
        {/* Fond obscurci cliquable */}
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          activeOpacity={1}
        />

        <View style={md.sheet}>
          {/* Handle */}
          <View style={md.handle} />

          {/* Header modal */}
          <View style={md.header}>
            <Text style={md.title}>{'Détails du RDV'}</Text>
            <TouchableOpacity
              onPress={onClose}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Text style={md.closeX}>{'✕'}</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            style={md.body}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 8 }}
          >
            {/* Badge statut */}
            <View style={[md.statusBanner, { backgroundColor: cfg.bg }]}>
              <View style={[md.statusDot, { backgroundColor: cfg.dot }]} />
              <Text style={[md.statusText, { color: cfg.color }]}>
                {cfg.label}
              </Text>
            </View>

            {/* Infos card */}
            <View style={md.card}>
              <MdRow icon={'📅'} label={'Date'}    value={rdv.date} />
              <View style={md.div} />
              <MdRow icon={'🕐'} label={'Heure'}   value={rdv.heure} />
              <View style={md.div} />
              <MdRow
                icon={'📍'}
                label={'Lieu'}
                value={LIEU_LABEL[rdv.lieu] ?? rdv.lieu}
              />
              {rdv.lieu === 'domicile' && rdv.adresse ? (
                <>
                  <View style={md.div} />
                  <MdRow icon={'🏠'} label={'Adresse'} value={rdv.adresse} />
                </>
              ) : null}

              {/* Analyses — multi-lignes */}
              <View style={md.div} />
              <View style={md.analyseRow}>
                <Text style={md.rowIcon}>{'🧪'}</Text>
                <View style={md.analyseBody}>
                  <Text style={md.rowLabel}>{'Analyses'}</Text>
                  {rdv.analyses.map((a, i) => (
                    <Text key={i} style={md.analyseItem}>{'• '}{a}</Text>
                  ))}
                </View>
              </View>

              <View style={md.div} />
              <MdRow
                icon={'💳'}
                label={'Paiement'}
                value={MODE_LABEL[rdv.modePaiement] ?? rdv.modePaiement}
              />
              <View style={[md.div, md.divAccent]} />
              <MdRow
                icon={'💰'}
                label={'Total'}
                value={`${rdv.total.toLocaleString('fr-DZ')} DA`}
                bold
                accent
              />
            </View>
          </ScrollView>

          {/* Bouton fermer */}
          <TouchableOpacity
            style={md.closeBtn}
            onPress={onClose}
            activeOpacity={0.82}
          >
            <Text style={md.closeBtnText}>{'Fermer'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

function MdRow({ icon, label, value, bold = false, accent = false }) {
  return (
    <View style={md.row}>
      <Text style={md.rowIcon}>{icon}</Text>
      <Text style={md.rowLabel}>{label}</Text>
      <Text style={[md.rowValue, bold && md.rowBold, accent && md.rowAccent]}>
        {value}
      </Text>
    </View>
  );
}

const md = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.48)',
  },
  sheet: {
    backgroundColor: C.white,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingBottom: 32,
    maxHeight: '88%',
  },
  handle: {
    width: 42, height: 4, borderRadius: 2,
    backgroundColor: C.border,
    alignSelf: 'center',
    marginTop: 12, marginBottom: 2,
  },
  header: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: C.border,
  },
  title:  { fontSize: 16, fontWeight: '800', color: C.text },
  closeX: { fontSize: 18, color: C.textMuted, fontWeight: '700' },
  body:   { paddingHorizontal: 20, paddingTop: 16 },

  statusBanner: {
    flexDirection: 'row', alignItems: 'center',
    gap: 8, borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 10,
    marginBottom: 16,
  },
  statusDot:  { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontSize: 13, fontWeight: '700' },

  card: {
    backgroundColor: '#FAFAFA',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: C.border,
  },
  row: {
    flexDirection: 'row', alignItems: 'center',
    gap: 10, paddingVertical: 11,
  },
  div:       { height: 1, backgroundColor: C.border },
  divAccent: { backgroundColor: C.primary + '30', height: 1.5, marginVertical: 2 },
  rowIcon:   { fontSize: 15, width: 24 },
  rowLabel:  { fontSize: 13, color: C.textMuted, width: 76 },
  rowValue:  { fontSize: 13, color: C.textBody, fontWeight: '600', flex: 1, textAlign: 'right' },
  rowBold:   { fontWeight: '900', fontSize: 16, color: C.text },
  rowAccent: { color: C.primary },

  analyseRow: {
    flexDirection: 'row', alignItems: 'flex-start',
    gap: 10, paddingVertical: 11,
  },
  analyseBody: { flex: 1 },
  analyseItem: { fontSize: 13, color: C.textBody, lineHeight: 22 },

  closeBtn: {
    backgroundColor: C.primary,
    borderRadius: 14,
    marginHorizontal: 20,
    marginTop: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  closeBtnText: { fontSize: 15, fontWeight: '700', color: C.white },
});

// ─── Empty State ──────────────────────────────────────────────────────────────
function EmptyState({ onNewRdv }) {
  return (
    <View style={es.container}>
      <Text style={es.emoji}>{'📅'}</Text>
      <Text style={es.title}>{"Vous n'avez pas encore de RDV"}</Text>
      <Text style={es.darija}>{'ما عندكش موعد — حجز دابا !'}</Text>
      <TouchableOpacity style={es.btn} onPress={onNewRdv} activeOpacity={0.82}>
        <Text style={es.btnText}>{'Prendre un RDV'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const es = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  emoji:  { fontSize: 68, marginBottom: 20 },
  title: {
    fontSize: 18, fontWeight: '800', color: C.text,
    textAlign: 'center', marginBottom: 8,
  },
  darija: {
    fontSize: 14, color: C.textMuted,
    textAlign: 'center', marginBottom: 28,
  },
  btn: {
    backgroundColor: C.primary,
    borderRadius: 14,
    paddingHorizontal: 28, paddingVertical: 14,
  },
  btnText: { fontSize: 15, fontWeight: '700', color: C.white },
});

// ─── Screen ───────────────────────────────────────────────────────────────────
export default function MesRdvScreen({ navigation }) {
  const [rdvList,  setRdvList]  = useState(RDV_MOCK);
  const [modalRdv, setModalRdv] = useState(null);

  // Partage upcoming / historique par date + statut
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcoming = rdvList.filter(r =>
    new Date(r.timestamp) >= today && r.statut !== 'annule'
  );
  const past = rdvList.filter(r =>
    new Date(r.timestamp) < today || r.statut === 'annule'
  );

  const handleAnnuler = (rdv) => {
    Alert.alert(
      'Annuler ce RDV ?',
      `${rdv.date} à ${rdv.heure}\nCette action est irréversible.`,
      [
        { text: 'Non, garder', style: 'cancel' },
        {
          text: 'Oui, annuler',
          style: 'destructive',
          onPress: () =>
            setRdvList(prev =>
              prev.map(r => r.id === rdv.id ? { ...r, statut: 'annule' } : r)
            ),
        },
      ]
    );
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
            <Text style={s.hTitle}>{'MES RDV'}</Text>
            <View style={s.hSpacer} />
          </View>
        </View>

        {/* ════════════ CONTENU ════════════ */}
        {rdvList.length > 0 ? (
          <ScrollView
            style={s.scroll}
            contentContainerStyle={s.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* RDV à venir */}
            {upcoming.length > 0 ? (
              <>
                <SectionHeader
                  title={'RDV à venir'}
                  count={upcoming.length}
                  showCount
                />
                {upcoming.map(rdv => (
                  <RdvCard
                    key={rdv.id}
                    rdv={rdv}
                    onDetails={setModalRdv}
                    onAnnuler={handleAnnuler}
                    isPast={false}
                  />
                ))}
              </>
            ) : null}

            {/* Historique */}
            {past.length > 0 ? (
              <>
                <SectionHeader title={'Historique'} />
                {past.map(rdv => (
                  <RdvCard
                    key={rdv.id}
                    rdv={rdv}
                    onDetails={setModalRdv}
                    onAnnuler={handleAnnuler}
                    isPast={true}
                  />
                ))}
              </>
            ) : null}

            <View style={s.bottomSpacer} />
          </ScrollView>
        ) : (
          <EmptyState onNewRdv={() => navigation.navigate('NewRdvStep1')} />
        )}

        {/* Modal détail */}
        <DetailModal rdv={modalRdv} onClose={() => setModalRdv(null)} />

      </View>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const s = StyleSheet.create({

  safe:   { flex: 1, backgroundColor: C.primary },
  root:   { flex: 1, backgroundColor: C.bg },
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 4,
  },
  bottomSpacer: { height: 24 },

  // Header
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
  hSpacer:   { width: 40 },
  hTitle: {
    fontSize: 14, fontWeight: '800', color: C.white, letterSpacing: 1.2,
  },
});
