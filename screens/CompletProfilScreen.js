import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Switch,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ─── Constantes ───────────────────────────────────────────────────────────────
const NOTIF_OPTIONS = [
  { id: 'whatsapp', icon: '📱', label: 'WhatsApp' },
  { id: 'sms',      icon: '💬', label: 'SMS'      },
  { id: 'les_deux', icon: '📲', label: 'Les deux' },
];

// ─── Palette ──────────────────────────────────────────────────────────────────
const C = {
  primary:  '#1565C0',
  bg:       '#f5f7fb',
  white:    '#ffffff',
  cardBlue: '#E3F2FD',
  text:     '#1A237E',
  textBody: '#37474F',
  textMuted:'#78909C',
  border:   '#E0E0E0',
  red:      '#C62828',
  redLight: '#FFEBEE',
  required: '#E53935',
};

// ─── Helper initiales ─────────────────────────────────────────────────────────
function getInitiales(nom, prenom) {
  const n = (nom    || '').trim();
  const p = (prenom || '').trim();
  if (!n && !p) return '?';
  if (n && p)   return (n[0] + p[0]).toUpperCase();
  const parts = (n || p).split(' ');
  if (parts.length >= 2 && parts[1]) return (parts[0][0] + parts[1][0]).toUpperCase();
  return (n || p).slice(0, 2).toUpperCase();
}

// ─── FieldBlock ───────────────────────────────────────────────────────────────
function FieldBlock({ label, required = false, error = null, children, style }) {
  return (
    <View style={[fb.wrap, style]}>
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
  wrap:     { marginBottom: 16 },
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
  inputErr: { borderColor: C.red, backgroundColor: C.redLight },
});

// ─── SectionCard ──────────────────────────────────────────────────────────────
function SectionCard({ title, children }) {
  return (
    <View style={sc.wrap}>
      <Text style={sc.title}>{title}</Text>
      <View style={sc.card}>{children}</View>
    </View>
  );
}
const sc = StyleSheet.create({
  wrap:  { marginBottom: 16 },
  title: {
    fontSize: 11, fontWeight: '800', color: C.primary,
    textTransform: 'uppercase', letterSpacing: 0.7,
    marginBottom: 10, marginLeft: 4,
  },
  card: {
    backgroundColor: C.white,
    borderRadius: 18,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 6,
    elevation: 2,
  },
});

// ─── Screen ───────────────────────────────────────────────────────────────────
export default function CompletProfilScreen({ navigation }) {
  const [nom,       setNom]       = useState('');
  const [prenom,    setPrenom]    = useState('');
  const [dateNaiss, setDateNaiss] = useState('');
  const [sexe,      setSexe]      = useState(null);
  const [telephone, setTelephone] = useState('');
  const [sameWa,    setSameWa]    = useState(true);
  const [whatsapp,  setWhatsapp]  = useState('');
  const [email,     setEmail]     = useState('');
  const [prefNotif, setPrefNotif] = useState(null);
  const [errors,    setErrors]    = useState({});

  // ── Chargement depuis AsyncStorage ──
  useEffect(() => {
    AsyncStorage.getItem('mon_profil')
      .then(raw => {
        if (!raw) return;
        const d = JSON.parse(raw);
        if (d.nom)       setNom(d.nom);
        if (d.prenom)    setPrenom(d.prenom);
        if (d.dateNaiss) setDateNaiss(d.dateNaiss);
        if (d.sexe)      setSexe(d.sexe);
        if (d.telephone) setTelephone(d.telephone);
        setSameWa(d.telephone === d.whatsapp);
        if (d.whatsapp)  setWhatsapp(d.whatsapp);
        setEmail(d.email ?? '');
        if (d.prefNotif) setPrefNotif(d.prefNotif);
      })
      .catch(() => {});
  }, []);

  // ── Sauvegarde ──
  const handleSauvegarder = async () => {
    const errs = {};
    if (!nom.trim())                              errs.nom       = 'Nom obligatoire';
    if (!prenom.trim())                           errs.prenom    = 'Prénom obligatoire';
    if (telephone.replace(/\D/g, '').length < 9)  errs.telephone = 'Numéro invalide (9 chiffres min.)';
    if (!sameWa && !whatsapp.trim())              errs.whatsapp  = 'Numéro WhatsApp obligatoire';

    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    try {
      await AsyncStorage.setItem('mon_profil', JSON.stringify({
        nom:       nom.trim(),
        prenom:    prenom.trim(),
        dateNaiss: dateNaiss.trim(),
        sexe,
        telephone: telephone.trim(),
        whatsapp:  sameWa ? telephone.trim() : whatsapp.trim(),
        email:     email.trim() || null,
        prefNotif,
      }));
      Alert.alert(
        '✅ Profil sauvegardé !',
        'Vos informations seront pré-remplies lors de votre prochain RDV.',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch {
      Alert.alert('Erreur', 'Impossible de sauvegarder. Réessayez.', [{ text: 'OK' }]);
    }
  };

  // ── Suppression ──
  const handleSupprimer = () => {
    Alert.alert(
      'Supprimer le profil',
      'Toutes vos informations sauvegardées seront effacées. Continuer ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.removeItem('mon_profil');
            setNom(''); setPrenom(''); setDateNaiss(''); setSexe(null);
            setTelephone(''); setSameWa(true); setWhatsapp('');
            setEmail(''); setPrefNotif(null);
            Alert.alert('Profil supprimé', 'Vos données ont été effacées.', [
              { text: 'OK', onPress: () => navigation.goBack() },
            ]);
          },
        },
      ]
    );
  };

  const clearError = (field) =>
    setErrors(prev => { const next = { ...prev }; delete next[field]; return next; });

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <KeyboardAvoidingView
        style={s.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={s.root}>

          {/* ══ HEADER ══ */}
          <View style={s.header}>
            <View style={s.hRow}>

              {/* Gauche : cercle initiales */}
              <View style={s.hInitialesCircle}>
                <Text style={s.hInitialesText}>{getInitiales(nom, prenom)}</Text>
              </View>

              {/* Centre : titre */}
              <View style={s.hCenter}>
                <Text style={s.hTitle}>{'MON PROFIL'}</Text>
                <Text style={s.hSub}>{'Créer / modifier'}</Text>
              </View>

              {/* Droite : bouton sauvegarder */}
              <TouchableOpacity
                style={s.hSaveBtn}
                onPress={handleSauvegarder}
                activeOpacity={0.8}
              >
                <Text style={s.hSaveBtnText}>{'💾 Sauvegarder'}</Text>
              </TouchableOpacity>

            </View>
          </View>

          {/* ══ FORMULAIRE ══ */}
          <ScrollView
            style={s.scroll}
            contentContainerStyle={s.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps={'handled'}
          >

            {/* ── Section Identité ────────────────────────── */}
            <SectionCard title={'Identité'}>

              <FieldBlock label={'Nom complet'} required error={errors.nom}>
                <StyledInput
                  hasError={!!errors.nom}
                  value={nom}
                  onChangeText={v => { setNom(v); clearError('nom'); }}
                  placeholder={'Amrani'}
                  autoCapitalize={'words'}
                  autoCorrect={false}
                />
              </FieldBlock>

              <FieldBlock label={'Prénom'} required error={errors.prenom}>
                <StyledInput
                  hasError={!!errors.prenom}
                  value={prenom}
                  onChangeText={v => { setPrenom(v); clearError('prenom'); }}
                  placeholder={'Mohamed'}
                  autoCapitalize={'words'}
                  autoCorrect={false}
                />
              </FieldBlock>

              <FieldBlock label={'Date de naissance'}>
                <StyledInput
                  value={dateNaiss}
                  onChangeText={setDateNaiss}
                  placeholder={'JJ/MM/AAAA'}
                  keyboardType={'numeric'}
                  maxLength={10}
                />
              </FieldBlock>

              <FieldBlock label={'Sexe'} style={{ marginBottom: 4 }}>
                <View style={s.sexeRow}>
                  {[
                    { id: 'homme', icon: '👨', label: 'Homme' },
                    { id: 'femme', icon: '👩', label: 'Femme' },
                  ].map(opt => {
                    const active = sexe === opt.id;
                    return (
                      <TouchableOpacity
                        key={opt.id}
                        style={[s.sexeBtn, active && s.sexeBtnActive]}
                        onPress={() => setSexe(opt.id)}
                        activeOpacity={0.8}
                      >
                        <Text style={s.sexeIcon}>{opt.icon}</Text>
                        <Text style={[s.sexeLabel, active && s.sexeLabelActive]}>
                          {opt.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </FieldBlock>

            </SectionCard>

            {/* ── Section Contact ──────────────────────────── */}
            <SectionCard title={'Contact'}>

              <FieldBlock label={'Numéro de téléphone'} required error={errors.telephone}>
                <StyledInput
                  hasError={!!errors.telephone}
                  value={telephone}
                  onChangeText={v => { setTelephone(v); clearError('telephone'); }}
                  placeholder={'0555 123 456'}
                  keyboardType={'phone-pad'}
                />
              </FieldBlock>

              <FieldBlock label={'WhatsApp'} error={errors.whatsapp}>
                <View style={s.toggleRow}>
                  <Text style={s.toggleText}>{'Même numéro que le téléphone'}</Text>
                  <Switch
                    value={sameWa}
                    onValueChange={v => { setSameWa(v); if (v) clearError('whatsapp'); }}
                    trackColor={{ false: C.border, true: C.primary + '70' }}
                    thumbColor={sameWa ? C.primary : '#EEEEEE'}
                    ios_backgroundColor={C.border}
                  />
                </View>
                {!sameWa ? (
                  <View style={{ marginTop: 10 }}>
                    <StyledInput
                      hasError={!!errors.whatsapp}
                      value={whatsapp}
                      onChangeText={v => { setWhatsapp(v); clearError('whatsapp'); }}
                      placeholder={'0555 789 012'}
                      keyboardType={'phone-pad'}
                    />
                  </View>
                ) : null}
              </FieldBlock>

              <FieldBlock label={'Email'} style={{ marginBottom: 4 }}>
                <StyledInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder={'email@example.com'}
                  keyboardType={'email-address'}
                  autoCapitalize={'none'}
                  autoCorrect={false}
                />
              </FieldBlock>

            </SectionCard>

            {/* ── Section Notifications ────────────────────── */}
            <SectionCard title={'Résultats & notifications'}>
              <FieldBlock label={'Recevoir mes résultats via'} style={{ marginBottom: 4 }}>
                <View style={s.notifRow}>
                  {NOTIF_OPTIONS.map(opt => {
                    const active = prefNotif === opt.id;
                    return (
                      <TouchableOpacity
                        key={opt.id}
                        style={[s.notifBtn, active && s.notifBtnActive]}
                        onPress={() => setPrefNotif(opt.id)}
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
            </SectionCard>

            {/* ── Légende ──────────────────────────────────── */}
            <View style={s.legendRow}>
              <Text style={s.legendStar}>{'✱'}</Text>
              <Text style={s.legendText}>{'Champ obligatoire'}</Text>
            </View>

            {/* ── Bouton Supprimer ─────────────────────────── */}
            <TouchableOpacity style={s.btnSupprimer} onPress={handleSupprimer} activeOpacity={0.82}>
              <Text style={s.btnSupprimerText}>{'🗑️  Supprimer mon profil'}</Text>
            </TouchableOpacity>

            <View style={{ height: 32 }} />

          </ScrollView>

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
  scrollContent: { paddingHorizontal: 18, paddingTop: 16, paddingBottom: 16 },

  // ── Header ──────────────────────────────────────────────────────────────────
  header: {
    backgroundColor: C.primary,
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 14,
  },
  hRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  // Cercle initiales (36×36)
  hInitialesCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: C.cardBlue,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  hInitialesText: {
    fontSize: 13,
    fontWeight: '900',
    color: C.primary,
    letterSpacing: 0.5,
  },

  // Titre centré
  hCenter: { flex: 1, alignItems: 'center' },
  hTitle:  { fontSize: 14, fontWeight: '800', color: C.white, letterSpacing: 1.2 },
  hSub:    { fontSize: 11, color: 'rgba(255,255,255,0.68)', fontWeight: '500', marginTop: 1 },

  // Bouton sauvegarder header
  hSaveBtn: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    flexShrink: 0,
  },
  hSaveBtnText: { fontSize: 12, fontWeight: '700', color: C.white },

  // ── Sexe ────────────────────────────────────────────────────────────────────
  sexeRow: { flexDirection: 'row', gap: 12 },
  sexeBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 12, borderRadius: 12,
    borderWidth: 1.5, borderColor: C.border, backgroundColor: '#FAFAFA',
  },
  sexeBtnActive:   { backgroundColor: C.primary, borderColor: C.primary },
  sexeIcon:        { fontSize: 20 },
  sexeLabel:       { fontSize: 14, fontWeight: '700', color: C.textBody },
  sexeLabelActive: { color: C.white },

  // ── Toggle WA ───────────────────────────────────────────────────────────────
  toggleRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: C.cardBlue, borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 10,
  },
  toggleText: { fontSize: 13, color: C.textBody, fontWeight: '500', flex: 1, marginRight: 8 },

  // ── Notifications ───────────────────────────────────────────────────────────
  notifRow: { flexDirection: 'row', gap: 8 },
  notifBtn: {
    flex: 1, alignItems: 'center', paddingVertical: 12,
    borderRadius: 12, borderWidth: 1.5, borderColor: C.border,
    backgroundColor: '#FAFAFA', gap: 4,
  },
  notifBtnActive: {
    backgroundColor: C.primary, borderColor: C.primary,
    shadowColor: C.primary, shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25, shadowRadius: 4, elevation: 3,
  },
  notifIcon:        { fontSize: 20 },
  notifLabel:       { fontSize: 11, fontWeight: '700', color: C.textMuted, textAlign: 'center' },
  notifLabelActive: { color: C.white },

  // ── Légende ─────────────────────────────────────────────────────────────────
  legendRow: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 4, marginBottom: 16,
  },
  legendStar: { fontSize: 11, color: C.required, fontWeight: '800' },
  legendText: { fontSize: 11, color: C.textMuted },

  // ── Supprimer ───────────────────────────────────────────────────────────────
  btnSupprimer: {
    borderWidth: 1.5, borderColor: C.red,
    borderRadius: 14, paddingVertical: 14,
    alignItems: 'center',
  },
  btnSupprimerText: { fontSize: 14, fontWeight: '700', color: C.red },
});
