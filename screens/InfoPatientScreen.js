import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Switch,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import StepIndicator from '../components/StepIndicator';

// ─── Options notifications ────────────────────────────────────────────────────
const NOTIF_OPTIONS = [
  { id: 'whatsapp', icon: '📱', label: 'WhatsApp' },
  { id: 'sms',      icon: '💬', label: 'SMS'      },
  { id: 'les_deux', icon: '📲', label: 'Les deux' },
];

// ─── Labels étapes ────────────────────────────────────────────────────────────
const DOMICILE_LABELS = ['Méthode', 'Analyses', 'Adresse', 'Date', 'Confirm.'];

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
  red:         '#C62828',
  redLight:    '#FFEBEE',
  required:    '#E53935',
};

// ─── FieldBlock ───────────────────────────────────────────────────────────────
function FieldBlock({ label, required = false, error = null, children }) {
  return (
    <View style={fb.wrap}>
      <View style={fb.labelRow}>
        <Text style={fb.label}>{label}</Text>
        {required ? <Text style={fb.star}>{'✱'}</Text> : null}
      </View>
      {children}
      {error ? <Text style={fb.error}>{error}</Text> : null}
    </View>
  );
}

const fb = StyleSheet.create({
  wrap:     { marginBottom: 18 },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 8 },
  label:    { fontSize: 13, fontWeight: '700', color: C.textBody },
  star:     { fontSize: 11, color: C.required, fontWeight: '800', marginTop: 1 },
  error:    { fontSize: 11, color: C.red, marginTop: 5, marginLeft: 2 },
});

// ─── StyledInput ──────────────────────────────────────────────────────────────
function StyledInput({ hasError, ...props }) {
  return (
    <TextInput
      style={[inp.input, hasError && inp.inputErr]}
      placeholderTextColor={C.textMuted}
      {...props}
    />
  );
}

const inp = StyleSheet.create({
  input: {
    backgroundColor: C.white,
    borderWidth: 1.5,
    borderColor: C.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: C.textBody,
  },
  inputErr: {
    borderColor: C.red,
    backgroundColor: C.redLight,
  },
});

// ─── ModeSelector ─────────────────────────────────────────────────────────────
function ModeSelector({ mode, onSelect, loading }) {
  return (
    <View style={ms.wrap}>
      <Text style={ms.title}>{'Pour qui est ce rendez-vous ?'}</Text>
      <View style={ms.row}>

        {/* Card C'est moi */}
        <TouchableOpacity
          style={[ms.card, mode === 'moi' && ms.cardActive]}
          onPress={() => onSelect('moi')}
          activeOpacity={0.82}
        >
          {loading && mode === 'moi' ? (
            <ActivityIndicator color={C.white} size={'small'} style={ms.icon} />
          ) : (
            <Text style={ms.icon}>{'⚡'}</Text>
          )}
          <Text style={[ms.cardTitle, mode === 'moi' && ms.cardTitleActive]}>
            {'C\'est moi'}
          </Text>
          <Text style={[ms.cardSub, mode === 'moi' && ms.cardSubActive]}>
            {'Mes informations sauvegardées'}
          </Text>
          {mode === 'moi' ? (
            <View style={ms.checkWrap}>
              <Text style={ms.check}>{'✓'}</Text>
            </View>
          ) : null}
        </TouchableOpacity>

        {/* Card Autre personne */}
        <TouchableOpacity
          style={[ms.card, ms.cardWhite, mode === 'autre' && ms.cardWhiteActive]}
          onPress={() => onSelect('autre')}
          activeOpacity={0.82}
        >
          <Text style={ms.icon}>{'👤'}</Text>
          <Text style={[ms.cardTitle, mode === 'autre' && ms.cardTitleOther]}>
            {'Autre personne'}
          </Text>
          <Text style={ms.cardSub}>
            {'Nouveau patient'}
          </Text>
          {mode === 'autre' ? (
            <View style={[ms.checkWrap, ms.checkWrapOther]}>
              <Text style={[ms.check, ms.checkOther]}>{'✓'}</Text>
            </View>
          ) : null}
        </TouchableOpacity>

      </View>
    </View>
  );
}

const ms = StyleSheet.create({
  wrap: { marginBottom: 18, paddingHorizontal: 4 },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: C.text,
    marginBottom: 12,
    textAlign: 'center',
  },
  row: { flexDirection: 'row', gap: 12 },

  card: {
    flex: 1,
    backgroundColor: C.primary,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    gap: 6,
    borderWidth: 2,
    borderColor: C.primary,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
    position: 'relative',
    overflow: 'hidden',
  },
  cardActive: {
    borderColor: C.primaryDark,
    shadowOpacity: 0.40,
  },
  cardWhite: {
    backgroundColor: C.white,
    borderColor: C.border,
    shadowColor: '#000',
    shadowOpacity: 0.06,
  },
  cardWhiteActive: {
    borderColor: C.primary,
    shadowColor: C.primary,
    shadowOpacity: 0.18,
  },

  icon:          { fontSize: 28 },
  cardTitle:     { fontSize: 14, fontWeight: '800', color: C.white, textAlign: 'center' },
  cardTitleActive: { color: C.white },
  cardTitleOther:  { color: C.primary },
  cardSub:       { fontSize: 11, color: 'rgba(255,255,255,0.80)', textAlign: 'center', lineHeight: 15 },
  cardSubActive: { color: 'rgba(255,255,255,0.90)' },

  checkWrap: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkWrapOther: { backgroundColor: C.primary },
  check:          { fontSize: 11, color: C.white, fontWeight: '900' },
  checkOther:     { color: C.white },
});

// ─── Screen ───────────────────────────────────────────────────────────────────
export default function InfoPatientScreen({ navigation, route }) {
  const {
    analyses         = [],
    lieu             = 'labo',
    fraisDeplacement = 0,
    date             = '',
    heure            = '',
  } = route.params ?? {};

  const isDomicile = lieu === 'domicile';

  // ── Mode sélectionné ──
  const [mode,    setMode]    = useState(null);   // 'moi' | 'autre' | null
  const [loading, setLoading] = useState(false);

  // ── État formulaire ──
  const [nom,          setNom]          = useState('');
  const [telephone,    setTelephone]    = useState('');
  const [sameWhatsapp, setSameWhatsapp] = useState(true);
  const [whatsapp,     setWhatsapp]     = useState('');
  const [prefNotif,    setPrefNotif]    = useState(null);
  const [email,        setEmail]        = useState('');
  const [errors,       setErrors]       = useState({});

  // ── Sélection du mode ──
  const handleSelectMode = async (selected) => {
    setErrors({});
    if (selected === 'autre') {
      setMode('autre');
      setNom('');
      setTelephone('');
      setSameWhatsapp(true);
      setWhatsapp('');
      setPrefNotif(null);
      setEmail('');
      return;
    }

    // Mode "C'est moi" → charger depuis AsyncStorage
    setMode('moi');
    setLoading(true);
    try {
      const raw = await AsyncStorage.getItem('mon_profil');
      if (raw) {
        const data = JSON.parse(raw);
        setNom(data.nom          ?? '');
        setTelephone(data.telephone ?? '');
        setSameWhatsapp(data.telephone === data.whatsapp);
        setWhatsapp(data.whatsapp    ?? '');
        setPrefNotif(data.prefNotif  ?? null);
        setEmail(data.email         ?? '');
      } else {
        Alert.alert(
          'Aucun profil sauvegardé',
          'Créez d\'abord votre profil pour utiliser le remplissage automatique.',
          [
            { text: 'Remplir manuellement', style: 'cancel', onPress: () => setMode('autre') },
            { text: 'Créer mon profil', onPress: () => navigation.navigate('CompletProfil') },
          ]
        );
        setMode(null);
      }
    } catch {
      Alert.alert('Erreur', 'Impossible de charger votre profil.', [{ text: 'OK' }]);
      setMode('autre');
    } finally {
      setLoading(false);
    }
  };

  // ── Validation temps réel ──
  const phoneDigits = telephone.replace(/\D/g, '');
  const canProceed  =
    nom.trim().length > 0 &&
    phoneDigits.length >= 9 &&
    (sameWhatsapp || whatsapp.trim().length > 0) &&
    prefNotif !== null;

  const clearError = (field) =>
    setErrors(prev => { const next = { ...prev }; delete next[field]; return next; });

  const handleSuivant = () => {
    const errs = {};
    if (!nom.trim())            errs.nom       = 'Nom obligatoire';
    if (phoneDigits.length < 9) errs.telephone = 'Numéro invalide (9 chiffres minimum)';
    if (!sameWhatsapp && !whatsapp.trim())
                                errs.whatsapp  = 'Numéro WhatsApp obligatoire';
    if (!prefNotif)             errs.prefNotif = 'Choisissez une préférence';

    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    navigation.navigate('ConfirmationScreen', {
      ...route.params,
      nom:       nom.trim(),
      telephone: telephone.trim(),
      whatsapp:  sameWhatsapp ? telephone.trim() : whatsapp.trim(),
      email:     email.trim() || null,
      prefNotif,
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
                <Text style={s.hTitle}>{'VOS INFORMATIONS'}</Text>
                <Text style={s.hSub}>{'Étape 4 sur 5'}</Text>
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

          {/* ════════════ FORMULAIRE ════════════ */}
          <ScrollView
            style={s.scroll}
            contentContainerStyle={s.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps={'handled'}
          >

            {/* ── Sélecteur de mode ────────────────────────── */}
            <View style={s.introBlock}>
              <Text style={s.introTitle}>
                {'Dites-nous qui vous êtes'}
              </Text>
              <Text style={s.introSub}>
                {'Ces informations restent confidentielles'}
              </Text>
            </View>

            <ModeSelector
              mode={mode}
              onSelect={handleSelectMode}
              loading={loading}
            />

            {/* ── Formulaire (visible quelle que soit la sélection) ── */}

            {/* ── Section : Identité ────────────────────────── */}
            <View style={s.section}>
              <Text style={s.sectionLabel}>{'Identité'}</Text>

              <FieldBlock
                label={'Nom complet'}
                required
                error={errors.nom}
              >
                <StyledInput
                  hasError={!!errors.nom}
                  value={nom}
                  onChangeText={v => { setNom(v); clearError('nom'); }}
                  placeholder={'Ex: Mohamed Amrani'}
                  autoCapitalize={'words'}
                  autoCorrect={false}
                  returnKeyType={'next'}
                />
              </FieldBlock>
            </View>

            {/* ── Section : Contact ─────────────────────────── */}
            <View style={s.section}>
              <Text style={s.sectionLabel}>{'Contact'}</Text>

              <FieldBlock
                label={'Numéro de téléphone'}
                required
                error={errors.telephone}
              >
                <StyledInput
                  hasError={!!errors.telephone}
                  value={telephone}
                  onChangeText={v => { setTelephone(v); clearError('telephone'); }}
                  placeholder={'Ex: 0555 123 456'}
                  keyboardType={'phone-pad'}
                  returnKeyType={'next'}
                />
              </FieldBlock>

              <FieldBlock
                label={'WhatsApp'}
                required={!sameWhatsapp}
                error={errors.whatsapp}
              >
                <View style={s.toggleRow}>
                  <Text style={s.toggleText}>
                    {'Même numéro que le téléphone'}
                  </Text>
                  <Switch
                    value={sameWhatsapp}
                    onValueChange={v => {
                      setSameWhatsapp(v);
                      if (v) clearError('whatsapp');
                    }}
                    trackColor={{ false: C.border, true: C.primary + '70' }}
                    thumbColor={sameWhatsapp ? C.primary : '#EEEEEE'}
                    ios_backgroundColor={C.border}
                  />
                </View>

                {!sameWhatsapp ? (
                  <View style={s.extraInputWrap}>
                    <StyledInput
                      hasError={!!errors.whatsapp}
                      value={whatsapp}
                      onChangeText={v => { setWhatsapp(v); clearError('whatsapp'); }}
                      placeholder={'Ex: 0555 789 012'}
                      keyboardType={'phone-pad'}
                      returnKeyType={'next'}
                    />
                  </View>
                ) : null}
              </FieldBlock>

              <FieldBlock label={'Email (optionnel)'}>
                <StyledInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder={'votre@email.com'}
                  keyboardType={'email-address'}
                  autoCapitalize={'none'}
                  autoCorrect={false}
                  returnKeyType={'next'}
                />
              </FieldBlock>
            </View>

            {/* ── Section : Notifications ────────────────────── */}
            <View style={s.section}>
              <Text style={s.sectionLabel}>{'Résultats & notifications'}</Text>

              <FieldBlock
                label={'Recevoir mes résultats via'}
                required
                error={errors.prefNotif}
              >
                <View style={s.notifRow}>
                  {NOTIF_OPTIONS.map(opt => {
                    const active = prefNotif === opt.id;
                    return (
                      <TouchableOpacity
                        key={opt.id}
                        style={[s.notifBtn, active && s.notifBtnActive]}
                        onPress={() => { setPrefNotif(opt.id); clearError('prefNotif'); }}
                        activeOpacity={0.75}
                      >
                        <Text style={s.notifIcon}>{opt.icon}</Text>
                        <Text style={[s.notifLabel, active && s.notifLabelActive]}>
                          {opt.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </FieldBlock>
            </View>

            {/* Légende champs obligatoires */}
            <View style={s.legendRow}>
              <Text style={s.legendStar}>{'✱'}</Text>
              <Text style={s.legendText}>{'Champ obligatoire'}</Text>
            </View>

            <View style={s.spacer} />

          </ScrollView>

          {/* ════════════ BOUTON BAS ════════════ */}
          <View style={s.bottomBar}>
            <TouchableOpacity
              style={[s.nextBtn, !canProceed && s.nextBtnOff]}
              onPress={handleSuivant}
              activeOpacity={0.82}
            >
              <Text style={[s.nextBtnText, !canProceed && s.nextBtnTextOff]}>
                {'Suivant →'}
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

  safe:  { flex: 1, backgroundColor: C.primary },
  flex:  { flex: 1 },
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

  // ── Intro ────────────────────────────────────────────────
  introBlock: {
    paddingTop: 20,
    paddingBottom: 16,
    paddingHorizontal: 4,
  },
  introTitle: {
    fontSize: 20, fontWeight: '800', color: C.text, marginBottom: 4,
  },
  introSub: {
    fontSize: 13, color: C.textMuted,
  },

  // ── Sections ─────────────────────────────────────────────
  section: {
    backgroundColor: C.white,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 4,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 6,
    elevation: 2,
  },
  sectionLabel: {
    fontSize: 11, fontWeight: '800', color: C.primary,
    textTransform: 'uppercase', letterSpacing: 0.6,
    marginBottom: 16,
  },

  // ── Toggle WhatsApp ──────────────────────────────────────
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: C.cardBlue,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  toggleText: {
    fontSize: 13, color: C.textBody, fontWeight: '500', flex: 1, marginRight: 8,
  },
  extraInputWrap: { marginTop: 10 },

  // ── Notification options ─────────────────────────────────
  notifRow: {
    flexDirection: 'row',
    gap: 8,
  },
  notifBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: C.border,
    backgroundColor: '#FAFAFA',
    gap: 4,
  },
  notifBtnActive: {
    backgroundColor: C.primary,
    borderColor: C.primary,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25, shadowRadius: 4,
    elevation: 3,
  },
  notifIcon:  { fontSize: 20 },
  notifLabel: {
    fontSize: 11, fontWeight: '700', color: C.textMuted, textAlign: 'center',
  },
  notifLabelActive: { color: C.white },

  // ── Legend ───────────────────────────────────────────────
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 4,
    marginBottom: 4,
  },
  legendStar: { fontSize: 11, color: C.required, fontWeight: '800' },
  legendText: { fontSize: 11, color: C.textMuted },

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
    shadowOpacity: 0.06, shadowRadius: 8,
    elevation: 10,
  },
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
