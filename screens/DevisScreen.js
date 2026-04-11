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

// ─── Prix par défaut — modifiables depuis admin Supabase ──────────────────────
const PRIX_DEFAUT = {
  'NFS':                   350,
  'Glycémie à jeun':       200,
  'Cholestérol total':     250,
  'HbA1c':                 400,
  'Créatinine':            200,
  'ECBU':                  350,
  'CRP':                   300,
  'TSH':                   450,
  'PSA total':             500,
  'Hépatite B (AgHBs)':   400,
  'HIV 1&2':               500,
  'Spermogramme complet': 1500,
  default:                 300,
};

// ─── Codes promo (test) ───────────────────────────────────────────────────────
const PROMO_CODES = {
  AZLAUNCH:  0.20,   // −20 %
  FAMILLE10: 0.10,   // −10 %
};

// ─── Labels étapes domicile ───────────────────────────────────────────────────
const DOMICILE_LABELS = ['Méthode', 'Analyses', 'Adresse', 'Date', 'Confirm.'];

// ─── Palette ──────────────────────────────────────────────────────────────────
const C = {
  primary:     '#1565C0',
  bg:          '#f5f7fb',
  white:       '#ffffff',
  cardBlue:    '#E3F2FD',
  text:        '#1A237E',
  textBody:    '#37474F',
  textMuted:   '#78909C',
  border:      '#E0E0E0',
  green:       '#2E7D32',
  greenLight:  '#E8F5E9',
  red:         '#C62828',
  redLight:    '#FFEBEE',
  yellow:      '#E65100',
  yellowBg:    '#FFFDE7',
  yellowBorder:'#F9A825',
};

// ─── PriceRow ─────────────────────────────────────────────────────────────────
function PriceRow({ label, amount, negative = false, bold = false, accent = false }) {
  const display = negative
    ? `\u2212${amount.toLocaleString('fr-DZ')} DA`
    : `${amount.toLocaleString('fr-DZ')} DA`;

  return (
    <View style={pr.row}>
      <Text
        style={[pr.label, bold && pr.bold, accent && pr.accent]}
        numberOfLines={2}
      >
        {label}
      </Text>
      <View style={pr.dots} />
      <Text style={[pr.amount, bold && pr.bold, accent && pr.accent, negative && pr.green]}>
        {display}
      </Text>
    </View>
  );
}

const pr = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
  },
  label: {
    fontSize: 13,
    color: C.textBody,
    flexShrink: 1,
    maxWidth: '55%',
  },
  dots: {
    flex: 1,
    height: 1,
    borderBottomWidth: 1,
    borderColor: C.border,
    borderStyle: 'dashed',
    marginHorizontal: 8,
    marginBottom: 1,
  },
  amount: {
    fontSize: 13,
    color: C.textBody,
    fontWeight: '600',
    textAlign: 'right',
    minWidth: 80,
  },
  bold:   { fontWeight: '800', fontSize: 16, color: C.text },
  accent: { color: C.primary },
  green:  { color: C.green },
});

// ─── Screen ───────────────────────────────────────────────────────────────────
export default function DevisScreen({ navigation, route }) {
  const {
    analyses         = [],
    lieu             = 'labo',
    adresse          = '',
    date             = '',
    heure            = '',
    fraisDeplacement = 0,
  } = route.params ?? {};

  const [codeInput,    setCodeInput]    = useState('');
  const [promoApplied, setPromoApplied] = useState(null); // { code, pct }
  const [promoError,   setPromoError]   = useState('');

  const isDomicile = lieu === 'domicile';
  const frais      = isDomicile ? (fraisDeplacement || 500) : 0;

  const sousTotal  = analyses.reduce(
    (sum, name) => sum + (PRIX_DEFAUT[name] ?? PRIX_DEFAUT.default),
    0
  );
  const baseTotal  = sousTotal + frais;
  const reduction  = promoApplied ? Math.round(baseTotal * promoApplied.pct) : 0;
  const totalFinal = baseTotal - reduction;

  const handleValiderCode = () => {
    const code = codeInput.trim().toUpperCase();
    const pct  = PROMO_CODES[code];
    if (pct) {
      setPromoApplied({ code, pct });
      setPromoError('');
    } else {
      setPromoApplied(null);
      setPromoError('Code promo invalide. Essayez : AZLAUNCH ou FAMILLE10');
    }
  };

  const handleConfirmer = () => {
    navigation.navigate('ConfirmationScreen', {
      analyses,
      lieu,
      adresse,
      date,
      heure,
      total:     totalFinal,
      codePromo: promoApplied ? promoApplied.code : null,
    });
  };

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <KeyboardAvoidingView
        style={s.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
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
                <Text style={s.hTitle}>{'DEVIS'}</Text>
                {(date || heure) ? (
                  <Text style={s.hSub}>
                    {[date, heure].filter(Boolean).join('  ·  ')}
                  </Text>
                ) : null}
              </View>

              <View style={s.hSpacer} />
            </View>
          </View>

          {/* ════════════ STEP INDICATOR ════════════ */}
          <StepIndicator
            total={5}
            current={4}
            labels={isDomicile ? DOMICILE_LABELS : undefined}
          />

          {/* ════════════ CONTENT ════════════ */}
          <ScrollView
            style={s.scroll}
            contentContainerStyle={s.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps={'handled'}
          >

            {/* ── 1 · Détail analyses ───────────────────────────────── */}
            <View style={s.sectionHead}>
              <Text style={s.sectionIcon}>{'🧪'}</Text>
              <Text style={s.sectionTitle}>{'Détail des analyses'}</Text>
              <View style={s.badge}>
                <Text style={s.badgeText}>{String(analyses.length)}</Text>
              </View>
            </View>

            <View style={s.card}>
              {analyses.length > 0 ? (
                analyses.map((name, i) => (
                  <React.Fragment key={i}>
                    {i > 0 ? <View style={s.divider} /> : null}
                    <PriceRow
                      label={name}
                      amount={PRIX_DEFAUT[name] ?? PRIX_DEFAUT.default}
                    />
                  </React.Fragment>
                ))
              ) : (
                <Text style={s.emptyText}>{'Aucune analyse sélectionnée'}</Text>
              )}
            </View>

            {/* ── 2 · Frais déplacement (domicile uniquement) ───────── */}
            {isDomicile ? (
              <>
                <View style={s.sectionHead}>
                  <Text style={s.sectionIcon}>{'🚗'}</Text>
                  <Text style={s.sectionTitle}>{'Frais de déplacement'}</Text>
                </View>
                <View style={[s.card, s.cardYellow]}>
                  <PriceRow label={'Déplacement à domicile'} amount={frais} />
                  <Text style={s.fraisNote}>
                    {'Selon la distance depuis Birkhadem'}
                  </Text>
                </View>
              </>
            ) : null}

            {/* ── 3 · Code promo ────────────────────────────────────── */}
            <View style={s.sectionHead}>
              <Text style={s.sectionIcon}>{'🎁'}</Text>
              <Text style={s.sectionTitle}>{'Code promo'}</Text>
            </View>

            <View style={s.card}>
              <View style={s.promoRow}>
                <TextInput
                  style={[
                    s.promoInput,
                    promoApplied ? s.promoInputOk  : null,
                    promoError   ? s.promoInputErr : null,
                  ]}
                  value={codeInput}
                  onChangeText={t => { setCodeInput(t); setPromoError(''); }}
                  placeholder={'Ex: AZLAUNCH'}
                  placeholderTextColor={C.textMuted}
                  autoCapitalize={'characters'}
                  autoCorrect={false}
                  returnKeyType={'done'}
                  onSubmitEditing={handleValiderCode}
                  editable={!promoApplied}
                />
                {promoApplied ? (
                  <TouchableOpacity
                    style={[s.promoBtn, s.promoBtnGrey]}
                    onPress={() => { setPromoApplied(null); setCodeInput(''); }}
                    activeOpacity={0.8}
                  >
                    <Text style={s.promoBtnGreyText}>{'Retirer'}</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    style={s.promoBtn}
                    onPress={handleValiderCode}
                    activeOpacity={0.8}
                  >
                    <Text style={s.promoBtnText}>{'Valider'}</Text>
                  </TouchableOpacity>
                )}
              </View>

              {promoApplied ? (
                <View style={s.promoOkBanner}>
                  <Text style={s.promoOkText}>
                    {'✓ Code '}
                    <Text style={s.promoOkCode}>{promoApplied.code}</Text>
                    {' appliqué — \u2212'}
                    {String(Math.round(promoApplied.pct * 100))}
                    {'% sur le total'}
                  </Text>
                </View>
              ) : null}

              {promoError ? (
                <Text style={s.promoErrText}>{promoError}</Text>
              ) : null}
            </View>

            {/* ── 4 · Récapitulatif total ───────────────────────────── */}
            <View style={s.totalCard}>
              <PriceRow label={'Sous-total analyses'} amount={sousTotal} />
              {isDomicile ? (
                <PriceRow label={'Frais déplacement'} amount={frais} />
              ) : null}
              {promoApplied ? (
                <>
                  <View style={s.divider} />
                  <PriceRow
                    label={`Réduction ${String(Math.round(promoApplied.pct * 100))}%`}
                    amount={reduction}
                    negative
                  />
                </>
              ) : null}
              <View style={s.totalSep} />
              <PriceRow label={'TOTAL À PAYER'} amount={totalFinal} bold accent />
            </View>

            {/* ── Récap RDV ─────────────────────────────────────────── */}
            <View style={s.rdvCard}>
              <Text style={s.rdvTitle}>{'Récapitulatif du rendez-vous'}</Text>
              <View style={s.rdvRow}>
                <Text style={s.rdvIcon}>{'📅'}</Text>
                <Text style={s.rdvText}>{date || '—'}</Text>
              </View>
              <View style={s.rdvRow}>
                <Text style={s.rdvIcon}>{'🕐'}</Text>
                <Text style={s.rdvText}>{heure || '—'}</Text>
              </View>
              <View style={s.rdvRow}>
                <Text style={s.rdvIcon}>{isDomicile ? '🏠' : '🏥'}</Text>
                <Text style={s.rdvText}>
                  {isDomicile
                    ? (adresse || 'À domicile')
                    : 'AZ Laboratoires — Birkhadem, Alger'}
                </Text>
              </View>
            </View>

            <View style={s.bottomSpacer} />

          </ScrollView>

          {/* ════════════ BOUTON BAS ════════════ */}
          <View style={s.bottomBar}>
            <TouchableOpacity
              style={s.confirmBtn}
              onPress={handleConfirmer}
              activeOpacity={0.82}
            >
              <Text style={s.confirmText}>
                {'Confirmer — '}
                <Text style={s.confirmAmount}>
                  {totalFinal.toLocaleString('fr-DZ')}
                  {' DA →'}
                </Text>
              </Text>
            </TouchableOpacity>
          </View>

        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const s = StyleSheet.create({

  safe:   { flex: 1, backgroundColor: C.primary },
  flex:   { flex: 1 },
  root:   { flex: 1, backgroundColor: C.bg },
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 24,
  },
  bottomSpacer: { height: 8 },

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
    fontSize: 14, fontWeight: '800', color: C.white,
    letterSpacing: 1.2, textAlign: 'center',
  },
  hSub: {
    fontSize: 12, color: 'rgba(255,255,255,0.75)',
    fontWeight: '500', marginTop: 2, textAlign: 'center',
  },

  // ── Section headers ─────────────────────────────────────
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 10,
    paddingHorizontal: 2,
    gap: 8,
  },
  sectionIcon:  { fontSize: 16 },
  sectionTitle: {
    fontSize: 12, fontWeight: '800', color: C.text,
    textTransform: 'uppercase', letterSpacing: 0.7, flex: 1,
  },
  badge: {
    backgroundColor: C.primary,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    minWidth: 22,
    alignItems: 'center',
  },
  badgeText: { fontSize: 11, fontWeight: '800', color: C.white },

  // ── Cards ───────────────────────────────────────────────
  card: {
    backgroundColor: C.white,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  cardYellow: {
    backgroundColor: C.yellowBg,
    borderLeftWidth: 4,
    borderLeftColor: C.yellowBorder,
  },
  divider: { height: 1, backgroundColor: C.border },
  emptyText: {
    fontSize: 13, color: C.textMuted,
    paddingVertical: 14, textAlign: 'center',
  },
  fraisNote: {
    fontSize: 11, color: C.yellow,
    marginBottom: 8, fontStyle: 'italic',
  },

  // ── Promo ───────────────────────────────────────────────
  promoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
  },
  promoInput: {
    flex: 1,
    height: 46,
    borderWidth: 1.5,
    borderColor: C.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 14,
    fontWeight: '700',
    color: C.text,
    letterSpacing: 1.5,
    backgroundColor: '#FAFAFA',
  },
  promoInputOk:  { borderColor: C.green, backgroundColor: C.greenLight },
  promoInputErr: { borderColor: C.red,   backgroundColor: C.redLight   },

  promoBtn: {
    backgroundColor: C.primary,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  promoBtnText:     { fontSize: 13, fontWeight: '700', color: C.white },
  promoBtnGrey:     { backgroundColor: '#EEEEEE' },
  promoBtnGreyText: { fontSize: 13, fontWeight: '700', color: C.textBody },

  promoOkBanner: {
    backgroundColor: C.greenLight,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 10,
  },
  promoOkText: { fontSize: 12, color: C.green, fontWeight: '600' },
  promoOkCode: { fontWeight: '900' },
  promoErrText: {
    fontSize: 12, color: C.red,
    marginBottom: 10, marginLeft: 2,
  },

  // ── Total card ──────────────────────────────────────────
  totalCard: {
    backgroundColor: C.white,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 4,
    marginTop: 22,
    borderWidth: 2,
    borderColor: C.primary + '28',
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.10,
    shadowRadius: 8,
    elevation: 3,
  },
  totalSep: {
    height: 2,
    backgroundColor: C.primary + '30',
    marginVertical: 6,
    borderRadius: 1,
  },

  // ── RDV recap ───────────────────────────────────────────
  rdvCard: {
    backgroundColor: C.cardBlue,
    borderRadius: 16,
    padding: 16,
    marginTop: 14,
  },
  rdvTitle: {
    fontSize: 11, fontWeight: '800', color: C.primary,
    textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10,
  },
  rdvRow:  { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 7 },
  rdvIcon: { fontSize: 14, lineHeight: 20, width: 22 },
  rdvText: { fontSize: 13, color: C.textBody, lineHeight: 20, flex: 1 },

  // ── Bottom bar ──────────────────────────────────────────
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
  confirmBtn: {
    backgroundColor: C.primary,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmText:   { fontSize: 15, fontWeight: '600', color: C.white },
  confirmAmount: { fontWeight: '800' },
});
