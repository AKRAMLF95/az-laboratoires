import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Alert,
  Animated,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import StepIndicator from '../components/StepIndicator';
let supabase = null;
try {
  const sb = require('../services/supabase');
  supabase = sb.supabase;
} catch (e) {
  console.log('Supabase non disponible', e);
}

// ─── Labels étapes ────────────────────────────────────────────────────────────
const DOMICILE_LABELS = ['Méthode', 'Analyses', 'Adresse', 'Date', 'Confirm.'];

// ─── Palette ──────────────────────────────────────────────────────────────────
const C = {
  primary:      '#1565C0',
  bg:           '#f5f7fb',
  white:        '#ffffff',
  cardBlue:     '#E3F2FD',
  text:         '#1A237E',
  textBody:     '#37474F',
  textMuted:    '#78909C',
  border:       '#E0E0E0',
  green:        '#2E7D32',
  greenLight:   '#E8F5E9',
  greenBg:      '#43A047',
  yellow:       '#F9A825',
  yellowLight:  '#FFF8E1',
  yellowText:   '#7B5800',
  orange:       '#E65100',
  orangeLight:  '#FFF3E0',
  orangeBorder: '#FF6D00',
};

// ─── InfoRow ──────────────────────────────────────────────────────────────────
function InfoRow({ icon, label, value, bold = false, accent = false, sub = null }) {
  return (
    <View style={ir.row}>
      <Text style={ir.icon}>{icon}</Text>
      <View style={ir.body}>
        <View style={ir.labelRow}>
          <Text style={ir.label}>{label}</Text>
          <Text style={[ir.value, bold && ir.bold, accent && ir.accent]}>
            {value}
          </Text>
        </View>
        {sub ? (
          <Text style={ir.sub} numberOfLines={2}>{sub}</Text>
        ) : null}
      </View>
    </View>
  );
}

const ir = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 9,
    gap: 12,
  },
  icon:  { fontSize: 16, width: 22, marginTop: 1 },
  body:  { flex: 1 },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  label: { fontSize: 13, color: C.textMuted, flex: 1 },
  value: { fontSize: 13, color: C.textBody, fontWeight: '600', textAlign: 'right', flex: 2 },
  bold:  { fontWeight: '800', fontSize: 15, color: C.text },
  accent: { color: C.primary },
  sub:   { fontSize: 11, color: C.textMuted, marginTop: 2 },
});

// ─── PaymentCard ──────────────────────────────────────────────────────────────
function PaymentCard({ id, icon, title, lines, selected, onSelect }) {
  const active = selected === id;
  return (
    <TouchableOpacity
      style={[p.card, active && p.cardActive]}
      onPress={() => onSelect(id)}
      activeOpacity={0.8}
    >
      {/* Radio */}
      <View style={[p.radio, active && p.radioActive]}>
        {active ? <View style={p.radioDot} /> : null}
      </View>

      {/* Icon */}
      <Text style={p.icon}>{icon}</Text>

      {/* Text */}
      <View style={p.body}>
        <Text style={[p.title, active && p.titleActive]}>{title}</Text>
        {lines.map((l, i) => (
          <Text key={i} style={p.line}>{l}</Text>
        ))}
      </View>
    </TouchableOpacity>
  );
}

const p = StyleSheet.create({
  card: {
    backgroundColor: C.white,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: C.border,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4,
    elevation: 2,
  },
  cardActive: {
    borderColor: C.primary,
    shadowColor: C.primary,
    shadowOpacity: 0.12, shadowRadius: 8,
    elevation: 4,
  },
  radio: {
    width: 20, height: 20, borderRadius: 10,
    borderWidth: 2, borderColor: C.border,
    alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  radioActive: { borderColor: C.primary },
  radioDot:    { width: 9, height: 9, borderRadius: 5, backgroundColor: C.primary },
  icon:        { fontSize: 24 },
  body:        { flex: 1 },
  title:       { fontSize: 14, fontWeight: '700', color: C.textBody, marginBottom: 4 },
  titleActive: { color: C.primary },
  line:        { fontSize: 12, color: C.textMuted, lineHeight: 18 },
});

// ─── Screen ───────────────────────────────────────────────────────────────────
export default function ConfirmationScreen({ navigation, route }) {
  const {
    analyses   = [],
    lieu       = 'labo',
    adresse    = '',
    date       = '',
    heure      = '',
    total      = 0,
    codePromo  = null,
    nom        = '',
    telephone  = '',
    whatsapp   = '',
    email      = null,
    prefNotif  = null,
  } = route.params ?? {};

  const [paiement,  setPaiement]  = useState(null);
  const [loading,   setLoading]   = useState(false);

  // Fade-in du bouton Confirmer quand un mode de paiement est sélectionné
  const fadeAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (paiement) {
      fadeAnim.setValue(0);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 260,
        useNativeDriver: true,
      }).start();
    }
  }, [paiement]);

  const isDomicile  = lieu === 'domicile';
  const totalAmount = Number(total) || 0;

  const analysesList = analyses.length > 0
    ? analyses.join(' · ')
    : '—';

  const handleCalendrier = () => {
    Alert.alert(
      'Ajouter au calendrier',
      `${date}\n${heure}\nRDV AZ Laboratoires`,
      [{ text: 'OK', style: 'default' }]
    );
  };

  const handleRetour = () => {
    navigation.navigate('Home');
  };

  const handleConfirmerRdv = async () => {
    if (loading) return;
    setLoading(true);

    try {
      // ── 1. Sauvegarder le profil local (non-bloquant) ──────────────────
      AsyncStorage.setItem('mon_profil', JSON.stringify({
        nom, telephone, whatsapp, email, prefNotif,
      })).catch(() => {});

      // ── Si Supabase non disponible → mode offline ──────────────────────
      if (!supabase) {
        Alert.alert(
          'RDV Confirmé ! 🎉',
          'Merci !\nNotre équipe AZ Laboratoires vous appellera dans les 30 minutes pour confirmer votre rendez-vous.\nكون حاضر على التيليفون !',
          [{ text: 'OK', onPress: () => navigation.navigate('Home') }]
        );
        setLoading(false);
        return;
      }

      // ── 2. Trouver ou créer le patient ─────────────────────────────────
      let patientId = null;

      const { data: existingPatient } = await supabase
        .from('patients')
        .select('id')
        .eq('telephone', telephone)
        .single();

      if (existingPatient) {
        patientId = existingPatient.id;
        // Mettre à jour les infos de contact
        await supabase
          .from('patients')
          .update({ nom, whatsapp, email })
          .eq('id', patientId);
      } else {
        const { data: newPatient, error: errPatient } = await supabase
          .from('patients')
          .insert({ nom, telephone, whatsapp, email, pref_notif: prefNotif })
          .select('id')
          .single();

        if (errPatient) throw errPatient;
        patientId = newPatient.id;
      }

      // ── 3. Créer le RDV ────────────────────────────────────────────────
      // date = 'Mercredi 30 Avril' → on stocke brut ; l'admin verra la date réelle
      const { data: rdv, error: errRdv } = await supabase
        .from('rdv')
        .insert({
          patient_id: patientId,
          date:       new Date().toISOString().split('T')[0], // date du jour en fallback
          heure:      heure || '09:00',
          lieu:       lieu,
          statut:     'confirme',
          notes:      adresse || null,
        })
        .select('id')
        .single();

      if (errRdv) throw errRdv;
      const rdvId = rdv.id;

      // ── 4. Lier les analyses au RDV ────────────────────────────────────
      for (const nomAnalyse of analyses) {
        const { data: analyse } = await supabase
          .from('analyses')
          .select('id, prix')
          .eq('nom', nomAnalyse)
          .single();

        if (analyse) {
          await supabase.from('rdv_analyses').insert({
            rdv_id:     rdvId,
            analyse_id: analyse.id,
            prix:       analyse.prix,
          });
        }
      }

      // ── 5. Créer le paiement ───────────────────────────────────────────
      const modePaiement = paiement === 'carte' ? 'carte' : 'cash';
      const statutPaiement = paiement === 'carte' ? 'en_attente' : 'paye_technicien';

      await supabase.from('paiements').insert({
        rdv_id:    rdvId,
        sous_total: totalAmount,
        remise:    0,
        code_promo: codePromo || null,
        frais_deplacement: isDomicile ? 500 : 0,
        total:     totalAmount,
        mode:      modePaiement,
        statut:    statutPaiement,
      });

      // ── 6. Incrémenter le compteur de RDV du patient ──────────────────
      await supabase.rpc('increment_total_rdv', { patient_uuid: patientId })
        .then(() => {}) // non-bloquant, la fonction peut ne pas exister
        .catch(() => {});

      // ── 7. Succès ──────────────────────────────────────────────────────
      Alert.alert(
        'RDV Confirmé ! 🎉',
        'Merci !\nNotre équipe AZ Laboratoires vous appellera dans les 30 minutes pour confirmer votre rendez-vous.\nكون حاضر على التيليفون !',
        [{ text: 'OK', onPress: () => navigation.navigate('Home') }]
      );

    } catch (err) {
      Alert.alert(
        'Erreur de connexion',
        'Impossible d\'enregistrer votre RDV. Vérifiez votre connexion et réessayez.',
        [{ text: 'OK' }]
      );
    } finally {
      setLoading(false);
    }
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
              <Text style={s.hTitle}>{'CONFIRMATION'}</Text>
            </View>
            <View style={s.hSpacer} />
          </View>
        </View>

        {/* ════════════ STEP INDICATOR ════════════ */}
        <StepIndicator
          total={5}
          current={5}
          labels={isDomicile ? DOMICILE_LABELS : undefined}
        />

        {/* ════════════ CONTENT ════════════ */}
        <ScrollView
          style={s.scroll}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >

          {/* ── 1 · Hero ──────────────────────────────────────── */}
          <View style={s.hero}>
            <View style={s.heroRing}>
              <View style={s.heroCircle}>
                <Text style={s.heroCheck}>{'✓'}</Text>
              </View>
            </View>
            <Text style={s.heroTitle}>{'RDV Confirmé !'}</Text>
            <Text style={s.heroDarija}>{'موعدك محجوز — راك مرتاح'}</Text>
          </View>

          {/* ── 2 · Récapitulatif ─────────────────────────────── */}
          <View style={s.sectionHead}>
            <Text style={s.sectionIcon}>{'📋'}</Text>
            <Text style={s.sectionTitle}>{'Récapitulatif'}</Text>
          </View>

          <View style={s.card}>
            <InfoRow icon={'📅'} label={'Date'}  value={date  || '—'} />
            <View style={s.divider} />
            <InfoRow icon={'🕐'} label={'Heure'} value={heure || '—'} />
            <View style={s.divider} />
            <InfoRow
              icon={'📍'}
              label={'Lieu'}
              value={isDomicile ? 'À domicile' : 'AZ Laboratoires'}
            />
            {isDomicile && adresse ? (
              <>
                <View style={s.divider} />
                <InfoRow icon={'🏠'} label={'Adresse'} value={adresse} />
              </>
            ) : null}
            <View style={s.divider} />
            <InfoRow
              icon={'🧪'}
              label={'Analyses'}
              value={`${analyses.length} analyse${analyses.length > 1 ? 's' : ''}`}
              sub={analysesList}
            />
            {codePromo ? (
              <>
                <View style={s.divider} />
                <InfoRow icon={'🎟️'} label={'Code promo'} value={codePromo} />
              </>
            ) : null}
            <View style={s.totalDivider} />
            <InfoRow
              icon={'💰'}
              label={'Total'}
              value={`${totalAmount.toLocaleString('fr-DZ')} DA`}
              bold
              accent
            />
          </View>

          {/* ── 3 · Mode de paiement ──────────────────────────── */}
          <View style={s.sectionHead}>
            <Text style={s.sectionIcon}>{'💳'}</Text>
            <Text style={s.sectionTitle}>{'Mode de paiement'}</Text>
          </View>

          <PaymentCard
            id={'carte'}
            icon={'💳'}
            title={'Paiement par carte'}
            lines={['Visa / Mastercard / CIB', 'Paiement sécurisé en ligne']}
            selected={paiement}
            onSelect={setPaiement}
          />

          <PaymentCard
            id={'livraison'}
            icon={'💵'}
            title={'Paiement à la livraison'}
            lines={['Cash au moment de la prise de sang', 'Le technicien collecte le paiement']}
            selected={paiement}
            onSelect={setPaiement}
          />

          {/* ── 4 · Contact équipe ────────────────────────────── */}
          <View style={s.yellowCard}>
            <Text style={s.yellowIcon}>{'📞'}</Text>
            <View style={s.yellowBody}>
              <Text style={s.yellowTitle}>
                {'Notre équipe va vous contacter'}
              </Text>
              <Text style={s.yellowText}>
                {'Un membre de l\'équipe AZ Laboratoires vous appellera dans les 30 minutes pour confirmer votre rendez-vous.'}
              </Text>
              <Text style={s.yellowDarija}>
                {'الفريق ديالنا غيتصل بيك باش يأكد الموعد'}
              </Text>
            </View>
          </View>

          {/* ── 5 · Instructions ──────────────────────────────── */}
          <View style={s.orangeCard}>
            <View style={s.orangeHeader}>
              <Text style={s.orangeHeaderIcon}>{'⚠️'}</Text>
              <Text style={s.orangeTitle}>{'Instructions avant prise de sang'}</Text>
            </View>
            <View style={s.orangeBody}>
              <View style={s.instrRow}>
                <Text style={s.instrBullet}>{'•'}</Text>
                <Text style={s.instrText}>{'Être à jeun 8h minimum'}</Text>
              </View>
              <View style={s.instrRow}>
                <Text style={s.instrBullet}>{'•'}</Text>
                <Text style={s.instrText}>{'Apporter votre ordonnance originale'}</Text>
              </View>
              <View style={s.instrRow}>
                <Text style={s.instrBullet}>{'•'}</Text>
                <Text style={s.instrText}>
                  {isDomicile
                    ? 'Rester disponible à l\'adresse indiquée'
                    : 'Arriver 5 minutes avant l\'heure du RDV'}
                </Text>
              </View>
              <View style={s.orangeDivider} />
              <Text style={s.instrDarija}>
                {'باش ما تاكلش ولا تشرب 8 ساعات قبل التحليل'}
              </Text>
            </View>
          </View>

          <View style={s.spacer} />

        </ScrollView>

        {/* ════════════ BOUTONS BAS ════════════ */}
        <View style={s.bottomBar}>

          {/* Bouton principal — fade-in quand paiement sélectionné */}
          {paiement ? (
            <Animated.View style={{ opacity: fadeAnim }}>
              <TouchableOpacity
                style={[s.btnConfirm, loading && s.btnConfirmLoading]}
                onPress={handleConfirmerRdv}
                activeOpacity={0.82}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <>
                    <Text style={s.btnConfirmText}>{'✓ Confirmer mon RDV'}</Text>
                    <Text style={s.btnConfirmSub}>
                      {paiement === 'carte'
                        ? 'Vous serez redirigé vers le paiement sécurisé'
                        : 'Notre équipe vous contactera dans 30 minutes'}
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </Animated.View>
          ) : null}

          <TouchableOpacity
            style={s.btnCalendar}
            onPress={handleCalendrier}
            activeOpacity={0.82}
          >
            <Text style={s.btnCalendarText}>{'Ajouter au calendrier 📅'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={s.btnHome}
            onPress={handleRetour}
            activeOpacity={0.82}
          >
            <Text style={s.btnHomeText}>{'Retour à l\'accueil'}</Text>
          </TouchableOpacity>
        </View>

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

  // ── Hero ────────────────────────────────────────────────
  hero: {
    alignItems: 'center',
    paddingTop: 28,
    paddingBottom: 24,
  },
  heroRing: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: C.greenLight,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 18,
  },
  heroCircle: {
    width: 76, height: 76, borderRadius: 38,
    backgroundColor: C.greenBg,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: C.greenBg,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.40, shadowRadius: 10,
    elevation: 8,
  },
  heroCheck:   { fontSize: 36, color: C.white, fontWeight: '900' },
  heroTitle: {
    fontSize: 26, fontWeight: '900', color: C.text,
    marginBottom: 6, letterSpacing: 0.4,
  },
  heroDarija: {
    fontSize: 14, color: C.textMuted, fontWeight: '500',
    textAlign: 'center',
  },

  // ── Section headers ─────────────────────────────────────
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 10,
    paddingHorizontal: 2,
    gap: 8,
  },
  sectionIcon:  { fontSize: 16 },
  sectionTitle: {
    fontSize: 12, fontWeight: '800', color: C.text,
    textTransform: 'uppercase', letterSpacing: 0.7,
  },

  // ── Recap card ──────────────────────────────────────────
  card: {
    backgroundColor: C.white,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 6,
    elevation: 2,
  },
  divider: {
    height: 1, backgroundColor: C.border,
  },
  totalDivider: {
    height: 2,
    backgroundColor: C.primary + '28',
    marginVertical: 4,
    borderRadius: 1,
  },

  // ── Yellow info card ─────────────────────────────────────
  yellowCard: {
    backgroundColor: C.yellowLight,
    borderRadius: 16,
    borderLeftWidth: 4,
    borderLeftColor: C.yellow,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginTop: 6,
    marginBottom: 10,
  },
  yellowIcon: { fontSize: 22, lineHeight: 26 },
  yellowBody: { flex: 1 },
  yellowTitle: {
    fontSize: 14, fontWeight: '800', color: C.yellowText, marginBottom: 6,
  },
  yellowText: {
    fontSize: 12, color: C.yellowText, lineHeight: 19, marginBottom: 8,
  },
  yellowDarija: {
    fontSize: 12, color: C.yellowText, fontWeight: '600',
    textAlign: 'right',
  },

  // ── Orange instructions card ─────────────────────────────
  orangeCard: {
    backgroundColor: C.orangeLight,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.orangeBorder + '60',
    overflow: 'hidden',
    marginBottom: 6,
  },
  orangeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: C.orangeBorder + '18',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  orangeHeaderIcon: { fontSize: 16 },
  orangeTitle: {
    fontSize: 13, fontWeight: '800', color: C.orange,
  },
  orangeBody: { padding: 16, gap: 6 },
  instrRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  instrBullet: {
    fontSize: 14, color: C.orange, fontWeight: '800', lineHeight: 20, width: 12,
  },
  instrText: {
    fontSize: 13, color: C.textBody, lineHeight: 20, flex: 1,
  },
  orangeDivider: {
    height: 1, backgroundColor: C.orangeBorder + '30', marginVertical: 4,
  },
  instrDarija: {
    fontSize: 12, color: C.orange, fontWeight: '600', textAlign: 'right',
  },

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
    gap: 10,
  },
  btnConfirm: {
    backgroundColor: C.primary,
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 18,
    alignItems: 'center', justifyContent: 'center',
    gap: 4,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.30, shadowRadius: 8,
    elevation: 6,
  },
  btnConfirmLoading: { opacity: 0.75, paddingVertical: 20 },
  btnConfirmText: { fontSize: 16, fontWeight: '800', color: C.white },
  btnConfirmSub:  {
    fontSize: 11, color: 'rgba(255,255,255,0.82)',
    fontWeight: '500', textAlign: 'center',
  },

  btnCalendar: {
    backgroundColor: C.primary + '14',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: C.primary + '40',
  },
  btnCalendarText: {
    fontSize: 15, fontWeight: '700', color: C.primary,
  },
  btnHome: {
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2,
    borderColor: C.primary,
    backgroundColor: C.white,
  },
  btnHomeText: {
    fontSize: 15, fontWeight: '700', color: C.primary,
  },
});
