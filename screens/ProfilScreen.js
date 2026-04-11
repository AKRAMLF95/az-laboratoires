import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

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
  border:      '#E8EEF4',
  green:       '#2E7D32',
  greenLight:  '#E8F5E9',
  red:         '#C62828',
  redLight:    '#FFEBEE',
};

// ─── Profil vide par défaut ───────────────────────────────────────────────────
const PROFIL_VIDE = {
  nom:       '',
  telephone: '',
  whatsapp:  '',
  email:     '',
  prefNotif: '',
};

// ─── Initiales ────────────────────────────────────────────────────────────────
function getInitiales(nom) {
  if (!nom || !nom.trim()) return '?';
  const parts = nom.trim().split(' ');
  if (parts.length >= 2 && parts[1]) return (parts[0][0] + parts[1][0]).toUpperCase();
  return parts[0].slice(0, 2).toUpperCase();
}

// ─── InfoRow ──────────────────────────────────────────────────────────────────
function InfoRow({ icon, label, value }) {
  return (
    <View style={s.infoRow}>
      <Text style={s.infoIcon}>{icon}</Text>
      <View style={s.infoContent}>
        <Text style={s.infoLabel}>{label}</Text>
        <Text style={s.infoValue}>{value || '—'}</Text>
      </View>
    </View>
  );
}

// ─── StatCard ─────────────────────────────────────────────────────────────────
function StatCard({ icon, valeur, label }) {
  return (
    <View style={s.statCard}>
      <Text style={s.statIcon}>{icon}</Text>
      <Text style={s.statValeur}>{valeur}</Text>
      <Text style={s.statLabel}>{label}</Text>
    </View>
  );
}

// ─── SettingRow ───────────────────────────────────────────────────────────────
function SettingRow({ icon, label, sub, onPress, right, danger }) {
  return (
    <TouchableOpacity
      style={s.settingRow}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <Text style={s.settingIcon}>{icon}</Text>
      <View style={s.settingContent}>
        <Text style={[s.settingLabel, danger && { color: C.red }]}>{label}</Text>
        {sub ? <Text style={s.settingSub}>{sub}</Text> : null}
      </View>
      {right ? right : <Text style={s.settingChevron}>{'›'}</Text>}
    </TouchableOpacity>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────
export default function ProfilScreen({ navigation }) {
  const [patient,     setPatient]     = useState(PROFIL_VIDE);
  const [notifActive, setNotifActive] = useState(true);
  const [langue,      setLangue]      = useState('Français');

  // Chargement du profil depuis AsyncStorage
  useEffect(() => {
    AsyncStorage.getItem('mon_profil')
      .then(raw => {
        if (raw) setPatient(JSON.parse(raw));
      })
      .catch(() => {});
  }, []);

  const LANGUES = ['Français', 'العربية', 'Darija'];

  const handleLangue = () => {
    Alert.alert(
      'Langue',
      'Choisissez votre langue',
      LANGUES.map((l) => ({
        text: l,
        onPress: () => setLangue(l),
        style: l === langue ? 'default' : 'default',
      })).concat([{ text: 'Annuler', style: 'cancel' }])
    );
  };

  const handleConfidentialite = () => {
    Alert.alert(
      'Confidentialité',
      'Vos données personnelles sont stockées de manière sécurisée et ne sont jamais partagées avec des tiers.',
      [{ text: 'OK' }]
    );
  };

  const handleNote = () => {
    Alert.alert(
      'Noter l\'application',
      'Merci pour votre soutien ! La redirection vers le store sera disponible prochainement.',
      [{ text: 'OK' }]
    );
  };

  const handleConditions = () => {
    Alert.alert(
      'Conditions d\'utilisation',
      'En utilisant AZ Laboratoires, vous acceptez que vos données médicales soient utilisées uniquement dans le cadre de votre suivi au laboratoire.',
      [{ text: 'OK' }]
    );
  };

  const handleDeconnecter = () => {
    Alert.alert(
      'Se déconnecter',
      'Vous allez quitter votre session. Voulez-vous continuer ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Se déconnecter',
          style: 'destructive',
          onPress: () => navigation.navigate('Home'),
        },
      ]
    );
  };

  const handleModifier = () => {
    navigation.navigate('CompletProfil');
  };

  return (
    <SafeAreaView style={s.safeArea} edges={['top']}>
      <View style={s.root}>

        {/* ══ HEADER ══ */}
        <View style={s.header}>
          <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
            <Text style={s.backText}>{'←'}</Text>
          </TouchableOpacity>
          <View style={s.headerCenter}>
            <Text style={s.headerTitle}>{'MON PROFIL'}</Text>
          </View>
          <View style={s.backBtn} />
        </View>

        <ScrollView
          style={s.scroll}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >

          {/* ══ SECTION 1 — Avatar ══ */}
          <View style={s.avatarSection}>
            <View style={s.avatarCircle}>
              <Text style={s.avatarInitiales}>{getInitiales(patient.nom)}</Text>
            </View>
            <Text style={s.avatarNom}>
              {patient.nom || 'Profil non renseigné'}
            </Text>
            <Text style={s.avatarTel}>
              {patient.telephone || 'Prenez un RDV pour sauvegarder votre profil'}
            </Text>
            <View style={s.badge}>
              <Text style={s.badgeText}>{'Patient AZ'}</Text>
            </View>
          </View>

          {/* ══ SECTION 2 — Informations ══ */}
          <View style={s.sectionBlock}>
            <View style={s.sectionHeaderRow}>
              <Text style={s.sectionTitle}>{'Mes informations'}</Text>
              <TouchableOpacity style={s.btnModifier} onPress={handleModifier}>
                <Text style={s.btnModifierText}>{'Modifier'}</Text>
              </TouchableOpacity>
            </View>
            <View style={s.card}>
              <InfoRow icon={'👤'} label={'Nom complet'}              value={patient.nom} />
              <View style={s.sep} />
              <InfoRow icon={'📱'} label={'Téléphone'}                value={patient.telephone} />
              <View style={s.sep} />
              <InfoRow icon={'💬'} label={'WhatsApp'}                 value={patient.whatsapp} />
              <View style={s.sep} />
              <InfoRow icon={'📧'} label={'Email'}                    value={patient.email} />
              <View style={s.sep} />
              <InfoRow icon={'🔔'} label={'Préférence notification'}  value={patient.prefNotif} />
            </View>
          </View>

          {/* ══ SECTION 3 — Statistiques ══ */}
          <View style={s.sectionBlock}>
            <Text style={s.sectionTitle}>{'Mes statistiques'}</Text>
            <View style={s.statsRow}>
              <StatCard icon={'📅'} valeur={'2'} label={'RDV total'} />
              <StatCard icon={'🧪'} valeur={'7'} label={'Analyses'} />
              <StatCard icon={'📊'} valeur={'2'} label={'Résultats'} />
            </View>
          </View>

          {/* ══ SECTION 4 — Paramètres ══ */}
          <View style={s.sectionBlock}>
            <Text style={s.sectionTitle}>{'Paramètres'}</Text>
            <View style={s.card}>

              <SettingRow
                icon={'🔔'}
                label={'Notifications'}
                sub={notifActive ? 'Activées' : 'Désactivées'}
                right={
                  <Switch
                    value={notifActive}
                    onValueChange={setNotifActive}
                    trackColor={{ false: '#CFD8DC', true: '#90CAF9' }}
                    thumbColor={notifActive ? C.primary : '#90A4AE'}
                  />
                }
              />
              <View style={s.sep} />

              <SettingRow
                icon={'🌐'}
                label={'Langue'}
                sub={langue}
                onPress={handleLangue}
              />
              <View style={s.sep} />

              <SettingRow
                icon={'🔒'}
                label={'Confidentialité'}
                onPress={handleConfidentialite}
              />
              <View style={s.sep} />

              <SettingRow
                icon={'📞'}
                label={'Contacter le labo'}
                sub={'023 XX XX XX — Birkhadem, Alger'}
                onPress={() => Linking.openURL('tel:023XXXXXX')}
              />
              <View style={s.sep} />

              <SettingRow
                icon={'⭐'}
                label={'Noter l\'application'}
                onPress={handleNote}
              />
              <View style={s.sep} />

              <SettingRow
                icon={'📋'}
                label={'Conditions d\'utilisation'}
                onPress={handleConditions}
              />
              <View style={s.sep} />

              <SettingRow
                icon={'🚪'}
                label={'Se déconnecter'}
                onPress={handleDeconnecter}
                danger
                right={null}
              />

            </View>
          </View>

          {/* ══ SECTION 5 — Contact rapide ══ */}
          <View style={s.sectionBlock}>
            <Text style={s.sectionTitle}>{'Contact rapide'}</Text>
            <View style={s.contactCard}>
              <View style={s.contactRow}>
                <Text style={s.contactIcon}>{'📍'}</Text>
                <Text style={s.contactText}>{'AZ Laboratoires — Birkhadem, Alger'}</Text>
              </View>
              <View style={s.contactRow}>
                <Text style={s.contactIcon}>{'⏰'}</Text>
                <Text style={s.contactText}>{'Lun – Sam : 07h00 – 17h00'}</Text>
              </View>
              <View style={s.contactBtns}>
                <TouchableOpacity
                  style={s.contactBtn}
                  onPress={() => Linking.openURL('tel:023XXXXXX')}
                  activeOpacity={0.85}
                >
                  <Text style={s.contactBtnText}>{'📞  Appeler'}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[s.contactBtn, s.contactBtnWa]}
                  onPress={() => Linking.openURL('whatsapp://send?phone=213XXXXXXXXX')}
                  activeOpacity={0.85}
                >
                  <Text style={[s.contactBtnText, s.contactBtnWaText]}>{'💬  WhatsApp'}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          <Text style={s.version}>{'AZ Laboratoires v1.0.0'}</Text>
          <View style={{ height: 32 }} />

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
  scrollContent: { paddingBottom: 16 },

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
  headerTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: 1.5,
  },

  // Avatar section
  avatarSection: {
    backgroundColor: C.primary,
    alignItems: 'center',
    paddingBottom: 32,
    paddingTop: 8,
  },
  avatarCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  avatarInitiales: {
    fontSize: 32,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: 1,
  },
  avatarNom: {
    fontSize: 20,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 4,
  },
  avatarTel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.75)',
    marginBottom: 12,
  },
  badge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.45)',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 5,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: 0.5,
  },

  // Section
  sectionBlock: {
    marginTop: 24,
    paddingHorizontal: 18,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: C.text,
    letterSpacing: 0.2,
    marginBottom: 12,
  },

  // Card
  card: {
    backgroundColor: C.white,
    borderRadius: 16,
    paddingVertical: 4,
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },

  // Modifier button
  btnModifier: {
    backgroundColor: C.cardBlue,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 6,
    marginBottom: 12,
  },
  btnModifierText: { fontSize: 13, fontWeight: '700', color: C.primary },

  // Info row
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    gap: 12,
  },
  infoIcon:    { fontSize: 18, width: 26, textAlign: 'center' },
  infoContent: { flex: 1 },
  infoLabel:   { fontSize: 11, color: C.textMuted, fontWeight: '600', marginBottom: 2, textTransform: 'uppercase', letterSpacing: 0.5 },
  infoValue:   { fontSize: 14, color: C.textBody, fontWeight: '500' },

  // Sep
  sep: { height: 1, backgroundColor: C.border, marginHorizontal: -16 },

  // Stats
  statsRow: { flexDirection: 'row', gap: 12 },
  statCard: {
    flex: 1,
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  statIcon:   { fontSize: 24, marginBottom: 8 },
  statValeur: { fontSize: 24, fontWeight: '900', color: C.primary, marginBottom: 4 },
  statLabel:  { fontSize: 11, color: C.textMuted, fontWeight: '600', textAlign: 'center' },

  // Setting row
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    gap: 12,
  },
  settingIcon:    { fontSize: 18, width: 26, textAlign: 'center' },
  settingContent: { flex: 1 },
  settingLabel:   { fontSize: 14, color: C.textBody, fontWeight: '500' },
  settingSub:     { fontSize: 12, color: C.textMuted, marginTop: 2 },
  settingChevron: { fontSize: 22, color: C.textMuted, fontWeight: '300' },

  // Contact card
  contactCard: {
    backgroundColor: C.cardBlue,
    borderRadius: 16,
    padding: 18,
    borderLeftWidth: 4,
    borderLeftColor: C.primary,
    gap: 8,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  contactIcon: { fontSize: 16 },
  contactText: { fontSize: 13, color: C.textBody, fontWeight: '500', flex: 1 },
  contactBtns: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  contactBtn: {
    flex: 1,
    backgroundColor: C.primary,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  contactBtnWa:     { backgroundColor: '#25D366' },
  contactBtnText:   { color: '#fff', fontWeight: '700', fontSize: 13 },
  contactBtnWaText: { color: '#fff' },

  // Version
  version: {
    textAlign: 'center',
    fontSize: 11,
    color: C.textMuted,
    marginTop: 28,
  },
});
