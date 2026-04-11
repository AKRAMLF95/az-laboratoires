import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

import HomeScreen        from './screens/HomeScreen';
import NewRdvStep1Screen from './screens/NewRdvStep1Screen';
import AnalysesScreen    from './screens/AnalysesScreen';
import LieuScreen        from './screens/LieuScreen';
import AdresseScreen        from './screens/AdresseScreen';
import DateScreen           from './screens/DateScreen';
import InfoPatientScreen    from './screens/InfoPatientScreen';
import DevisScreen          from './screens/DevisScreen';
import ConfirmationScreen   from './screens/ConfirmationScreen';
import MesRdvScreen              from './screens/MesRdvScreen';
import MesResultatsScreen        from './screens/MesResultatsScreen';
import MesResultatsDetailScreen  from './screens/MesResultatsDetailScreen';
import ProfilScreen              from './screens/ProfilScreen';
import CompletProfilScreen       from './screens/CompletProfilScreen';

const Stack = createNativeStackNavigator();

// ─── Placeholder pour les écrans pas encore construits ────────────────────────
function ComingSoonScreen({ navigation, route }) {
  return (
    <View style={ph.root}>
      <Text style={ph.emoji}>{'🚧'}</Text>
      <Text style={ph.title}>{route.name}</Text>
      <Text style={ph.sub}>{'Écran en construction'}</Text>
      <TouchableOpacity
        style={ph.btn}
        onPress={() => navigation.goBack()}
        activeOpacity={0.8}
      >
        <Text style={ph.btnText}>{'← Retour'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const ph = StyleSheet.create({
  root:    { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f5f7fb', padding: 32 },
  emoji:   { fontSize: 52, marginBottom: 16 },
  title:   { fontSize: 20, fontWeight: '800', color: '#1A237E', marginBottom: 6 },
  sub:     { fontSize: 14, color: '#78909C', marginBottom: 28 },
  btn:     { backgroundColor: '#1565C0', paddingHorizontal: 28, paddingVertical: 14, borderRadius: 14 },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});

// ─── Navigation ───────────────────────────────────────────────────────────────
export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style={'light'} backgroundColor={'#1565C0'} />
      <NavigationContainer>
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
            animation: 'slide_from_right',
            contentStyle: { backgroundColor: '#f5f7fb' },
          }}
        >
          {/* ── Écrans construits ── */}
          <Stack.Screen name={'Home'}        component={HomeScreen} />
          <Stack.Screen name={'NewRdvStep1'} component={NewRdvStep1Screen} />
          <Stack.Screen name={'Analyses'}    component={AnalysesScreen} />
          <Stack.Screen name={'NewRdvStep3'} component={LieuScreen} />

          {/* ── Placeholders (écrans à venir) ── */}
          <Stack.Screen name={'Scan'}          component={ComingSoonScreen} />
          <Stack.Screen name={'NewRdvStep4'}   component={ComingSoonScreen} />
          <Stack.Screen name={'DateScreen'}    component={DateScreen} />
          <Stack.Screen name={'AdresseScreen'} component={AdresseScreen} />
          <Stack.Screen name={'DevisScreen'}        component={DevisScreen} />
          <Stack.Screen name={'InfoPatientScreen'}   component={InfoPatientScreen} />
          <Stack.Screen name={'ConfirmationScreen'} component={ConfirmationScreen} />
          <Stack.Screen name={'MesRdv'}             component={MesRdvScreen} />
          <Stack.Screen name={'MesResultats'}      component={MesResultatsScreen} />
          <Stack.Screen name={'MesResultatsDetail'} component={MesResultatsDetailScreen} />
          <Stack.Screen name={'Profil'}              component={ProfilScreen} />
          <Stack.Screen name={'CompletProfil'}      component={CompletProfilScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
