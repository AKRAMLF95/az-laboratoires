import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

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
};

// ─── Logo avec fallback texte ────────────────────────────────────────────────
function LogoImage() {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <View style={s.logoWrap}>
        <Text style={s.logoAZ}>{'AZ'}</Text>
        <Text style={s.logoSub}>{'LABORATOIRES'}</Text>
      </View>
    );
  }

  return (
    <Image
      // Remplacez assets/images/logo.png par votre vrai logo
      source={require('../assets/images/logo.png')}
      style={s.logoImage}
      resizeMode={'contain'}
      onError={() => setHasError(true)}
    />
  );
}

// ─── Action Button ────────────────────────────────────────────────────────────
function ActionButton({ icon, label, onPress }) {
  return (
    <TouchableOpacity style={s.actionBtn} onPress={onPress} activeOpacity={0.82}>
      <View style={s.actionIconWrap}>
        <Text style={s.actionIcon}>{icon}</Text>
      </View>
      <Text style={s.actionLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────
export default function HomeScreen({ navigation }) {
  return (
    <SafeAreaView style={s.safeArea} edges={['top']}>
      <View style={s.root}>

        <ScrollView
          style={s.scroll}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >

          {/* ── HEADER ── */}
          <View style={s.header}>
            <View style={s.headerRow}>

              {/* Gauche : bouton profil */}
              <TouchableOpacity
                style={s.profilBtn}
                onPress={() => navigation.navigate('Profil')}
                activeOpacity={0.8}
              >
                <Text style={s.profilIcon}>{'👤'}</Text>
              </TouchableOpacity>

              {/* Centre : logo */}
              <LogoImage />

              {/* Droite : espace symétrique */}
              <View style={s.profilBtn} />

            </View>
          </View>

          {/* ── HERO CARD ── */}
          <View style={s.hero}>
            <Text style={s.heroTitle}>
              {'Bienvenue chez AZ Laboratoires'}
            </Text>
            <Text style={s.heroBody}>
              {'Vos analyses médicales, rapides et fiables.\nPrenez rendez-vous en quelques secondes.'}
            </Text>
            <View style={s.heroDivider} />
            <Text style={s.heroArabic}>
              {'مرحبا — حجز موعدك في دقيقة'}
            </Text>
          </View>

          {/* ── SERVICES ── */}
          <Text style={s.sectionTitle}>{'Nos services'}</Text>

          <View style={s.actionsGrid}>
            <ActionButton
              icon={'🩸'}
              label={'Prendre un RDV'}
              onPress={() => navigation.navigate('NewRdvStep1')}
            />
            <ActionButton
              icon={'📋'}
              label={'Mes RDV'}
              onPress={() => navigation.navigate('MesRdv')}
            />
            <ActionButton
              icon={'📊'}
              label={'Mes résultats'}
              onPress={() => navigation.navigate('MesResultats')}
            />
            <ActionButton
              icon={'📍'}
              label={'Notre localisation'}
              onPress={() => {}}
            />
          </View>

          {/* ── INFO CARD ── */}
          <View style={s.infoCard}>
            <View style={s.infoRow}>
              <Text style={s.infoEmoji}>{'🏥'}</Text>
              <View style={s.infoTextBlock}>
                <Text style={s.infoName}>{'AZ Laboratoires'}</Text>
                <Text style={s.infoAddress}>{'Birkhadem, Alger'}</Text>
              </View>
            </View>
            <View style={s.infoSep} />
            <View style={s.infoRow}>
              <Text style={s.infoEmoji}>{'🕐'}</Text>
              <View style={s.infoTextBlock}>
                <Text style={s.infoHoursLabel}>{"Horaires d'ouverture"}</Text>
                <Text style={s.infoHours}>{'Lun \u2013 Sam\u00a0: 07h00 \u2013 17h00'}</Text>
              </View>
            </View>
          </View>

          <View style={s.spacer} />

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
  scrollContent: { paddingBottom: 32 },
  spacer: { height: 28 },

  // ── Header ─────────────────────────────────────────────────────────────────────
  header: {
    backgroundColor: C.primary,
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 32,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  // Bouton profil (cercle 40×40)
  profilBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: C.cardBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profilIcon: { fontSize: 18 },

  // Logo centré
  logoImage: { width: 120, height: 50 },
  logoWrap: { alignItems: 'center' },
  logoAZ: {
    fontSize: 46,
    fontWeight: '900',
    color: C.white,
    letterSpacing: 3,
    lineHeight: 52,
    textAlign: 'center',
  },
  logoSub: {
    fontSize: 11,
    fontWeight: '700',
    color: C.lightBlue,
    letterSpacing: 5,
    textAlign: 'center',
  },

  // ── Hero card ───────────────────────────────────────────────────────────────
  hero: {
    backgroundColor: C.primary,
    marginHorizontal: 18,
    marginTop: -16,
    borderRadius: 18,
    padding: 20,
    shadowColor: C.primaryDark,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.30,
    shadowRadius: 10,
    elevation: 7,
  },
  heroTitle:   { fontSize: 17, fontWeight: '700', color: C.white, marginBottom: 8 },
  heroBody:    { fontSize: 14, color: 'rgba(255,255,255,0.82)', lineHeight: 22 },
  heroDivider: { height: 1, backgroundColor: 'rgba(255,255,255,0.22)', marginVertical: 14 },
  heroArabic:  { fontSize: 16, fontWeight: '600', color: C.lightBlue, textAlign: 'right' },

  // ── Section title ────────────────────────────────────────────────────────────
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: C.text,
    marginTop: 26,
    marginBottom: 14,
    marginHorizontal: 22,
    letterSpacing: 0.3,
  },

  // ── Actions grid ─────────────────────────────────────────────────────────────
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 14,
    gap: 12,
    justifyContent: 'center',
  },
  actionBtn: {
    width: '45%',
    backgroundColor: C.white,
    borderRadius: 18,
    paddingVertical: 22,
    paddingHorizontal: 10,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 3,
  },
  actionIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: C.cardBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  actionIcon:  { fontSize: 26 },
  actionLabel: { fontSize: 13, fontWeight: '600', color: C.primary, textAlign: 'center' },

  // ── Info card ────────────────────────────────────────────────────────────────
  infoCard: {
    backgroundColor: C.cardBlue,
    marginHorizontal: 18,
    marginTop: 22,
    borderRadius: 18,
    padding: 18,
    borderLeftWidth: 4,
    borderLeftColor: C.primary,
  },
  infoRow:       { flexDirection: 'row', alignItems: 'center', gap: 12 },
  infoEmoji:     { fontSize: 28 },
  infoTextBlock: { flex: 1 },
  infoName:      { fontSize: 15, fontWeight: '700', color: C.primary },
  infoAddress:   { fontSize: 13, color: C.textBody, marginTop: 2 },
  infoSep: {
    height: 1,
    backgroundColor: 'rgba(21,101,192,0.14)',
    marginVertical: 14,
  },
  infoHoursLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: C.textMuted,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  infoHours: { fontSize: 14, fontWeight: '700', color: C.primary, marginTop: 3 },
});
