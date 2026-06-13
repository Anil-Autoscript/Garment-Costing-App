import React, { useContext, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Modal, TextInput, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { AppProvider, AppContext } from './src/context/AppContext';
import { checkAdminPassword } from './src/utils/storage';
import { THEME } from './src/utils/theme';

import CostingScreen  from './src/screens/CostingScreen';
import BomScreen      from './src/screens/BomScreen';
import HistoryScreen  from './src/screens/HistoryScreen';
import EmailScreen    from './src/screens/EmailScreen';
import SummaryScreen  from './src/screens/SummaryScreen';
import MatrixScreen   from './src/screens/MatrixScreen';
import FormulaScreen  from './src/screens/FormulaScreen';

const Tab   = createBottomTabNavigator();
const Stack = createStackNavigator();

// ── Admin Login Modal ──────────────────────────────────────────────────────
function AdminModal({ visible, onSuccess, onCancel }) {
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');

  const attempt = async () => {
    const ok = await checkAdminPassword(pw);
    if (ok) { setPw(''); setErr(''); onSuccess(); }
    else { setErr('Incorrect password. Please try again.'); setPw(''); }
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.modalBox}>
          {/* Logo */}
          <View style={styles.modalLogoWrap}>
            <View style={styles.modalLogo}>
              <Text style={styles.modalLogoF}>F</Text>
            </View>
            <Text style={styles.modalTitle}>Admin Login</Text>
            <Text style={styles.modalSub}>Enter your administrator password</Text>
          </View>

          <Text style={styles.pwLabel}>PASSWORD</Text>
          <TextInput
            style={[styles.pwInput, err ? { borderColor: THEME.loss } : {}]}
            value={pw}
            onChangeText={t => { setPw(t); setErr(''); }}
            secureTextEntry
            placeholder="Enter admin password"
            placeholderTextColor={THEME.textLight}
            autoFocus
            onSubmitEditing={attempt}
          />
          {!!err && <Text style={styles.pwErr}>⚠ {err}</Text>}

          <View style={styles.modalBtns}>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => { setPw(''); setErr(''); onCancel(); }}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.unlockBtn} onPress={attempt}>
              <Text style={styles.unlockBtnText}>Unlock →</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

// ── Custom Header ────────────────────────────────────────────────────────────
function AppHeader({ title }) {
  const { adminUnlocked, setAdminUnlocked } = useContext(AppContext);
  const [modalVisible, setModalVisible] = useState(false);

  return (
    <View style={styles.header}>
      <View style={styles.headerBrand}>
        <View style={styles.headerLogo}>
          <Text style={styles.headerLogoF}>F</Text>
        </View>
        <View>
          <Text style={styles.headerTitle}>Woven Fabric Company</Text>
          <Text style={styles.headerSub}>French Terrain · Garment Costing</Text>
        </View>
      </View>
      <TouchableOpacity
        style={[styles.adminBtn, adminUnlocked && styles.adminBtnActive]}
        onPress={() => {
          if (adminUnlocked) {
            Alert.alert('Lock Admin', 'Lock admin session?', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Lock', onPress: () => setAdminUnlocked(false) },
            ]);
          } else {
            setModalVisible(true);
          }
        }}
      >
        <Text style={[styles.adminBtnText, adminUnlocked && styles.adminBtnTextActive]}>
          {adminUnlocked ? '🔓 Admin' : '🔐 Admin'}
        </Text>
      </TouchableOpacity>
      <AdminModal
        visible={modalVisible}
        onSuccess={() => { setAdminUnlocked(true); setModalVisible(false); }}
        onCancel={() => setModalVisible(false)}
      />
    </View>
  );
}

// ── Tab Navigator ─────────────────────────────────────────────────────────────
function MainTabs() {
  const { adminUnlocked } = useContext(AppContext);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          const icons = {
            Costing: focused ? 'calculator' : 'calculator-outline',
            BOM:     focused ? 'list'       : 'list-outline',
            History: focused ? 'time'       : 'time-outline',
            Email:   focused ? 'mail'       : 'mail-outline',
            Summary: focused ? 'bar-chart'  : 'bar-chart-outline',
            Matrix:  focused ? 'grid'       : 'grid-outline',
            Formulas:focused ? 'settings'   : 'settings-outline',
          };
          return <Ionicons name={icons[route.name] || 'ellipse'} size={size} color={color} />;
        },
        tabBarActiveTintColor:   THEME.maroon,
        tabBarInactiveTintColor: THEME.textLight,
        tabBarStyle: { backgroundColor: THEME.white, borderTopColor: THEME.blueBorder, borderTopWidth: 1.5, height: 58, paddingBottom: 6 },
        tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
        header: ({ route }) => <AppHeader title={route.name} />,
      })}
    >
      <Tab.Screen name="Costing"  component={CostingScreen}  options={{ title: '📋 Costing' }} />
      <Tab.Screen name="BOM"      component={BomScreen}      options={{ title: '📦 BOM' }} />
      <Tab.Screen name="History"  component={HistoryScreen}  options={{ title: '📋 History' }} />
      <Tab.Screen name="Email"    component={EmailScreen}    options={{ title: '📧 Email' }} />
      <Tab.Screen name="Summary"  component={SummaryScreen}  options={{ title: '📊 Summary' }} />
      {adminUnlocked && (
        <Tab.Screen name="Matrix"   component={MatrixScreen}   options={{ title: '🗂 Matrix', tabBarStyle: { backgroundColor: '#FDF8F0', borderTopColor: THEME.gold } }} />
      )}
      {adminUnlocked && (
        <Tab.Screen name="Formulas" component={FormulaScreen}  options={{ title: '⚙ Formulas' }} />
      )}
    </Tab.Navigator>
  );
}

// ── Loading Screen ────────────────────────────────────────────────────────────
function LoadingScreen() {
  return (
    <View style={styles.loadingWrap}>
      <View style={styles.loadingLogo}>
        <Text style={styles.loadingF}>F</Text>
      </View>
      <Text style={styles.loadingTitle}>Woven Fabric Company</Text>
      <Text style={styles.loadingSub}>French Terrain · Garment Costing</Text>
      <ActivityIndicator color={THEME.gold} size="large" style={{ marginTop: 24 }} />
    </View>
  );
}

// ── Root ──────────────────────────────────────────────────────────────────────
function Root() {
  const { loading } = useContext(AppContext);
  if (loading) return <LoadingScreen />;
  return (
    <NavigationContainer>
      <MainTabs />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="light" backgroundColor={THEME.maroon} />
        <AppProvider>
          <Root />
        </AppProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  // Header
  header: {
    backgroundColor: THEME.maroon,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 14, paddingTop: 48, paddingBottom: 12,
  },
  headerBrand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerLogo: {
    width: 38, height: 38, borderRadius: 9,
    backgroundColor: THEME.gold,
    alignItems: 'center', justifyContent: 'center',
  },
  headerLogoF: { fontSize: 22, fontWeight: '700', color: THEME.white },
  headerTitle: { fontSize: 14, fontWeight: '700', color: THEME.white },
  headerSub:   { fontSize: 9,  color: THEME.goldPale, letterSpacing: 0.5, marginTop: 1 },
  adminBtn: {
    paddingHorizontal: 12, paddingVertical: 7,
    borderRadius: 8, borderWidth: 1.5,
    borderColor: 'rgba(240,208,128,0.5)',
    backgroundColor: 'rgba(240,208,128,0.15)',
  },
  adminBtnActive: {
    borderColor: THEME.gold, backgroundColor: 'rgba(201,168,76,0.25)',
  },
  adminBtnText: { fontSize: 11, fontWeight: '700', color: THEME.goldPale },
  adminBtnTextActive: { color: THEME.goldLight },

  // Admin Modal
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(26,10,15,0.6)',
    alignItems: 'center', justifyContent: 'center',
  },
  modalBox: {
    width: 320, backgroundColor: THEME.white,
    borderRadius: 16, padding: 28,
    borderWidth: 1.5, borderColor: THEME.blueBorder,
    shadowColor: THEME.shadow, shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 1, shadowRadius: 24, elevation: 12,
  },
  modalLogoWrap: { alignItems: 'center', marginBottom: 20 },
  modalLogo: {
    width: 56, height: 56, borderRadius: 14,
    backgroundColor: THEME.maroon,
    alignItems: 'center', justifyContent: 'center',
  },
  modalLogoF:  { fontSize: 34, fontWeight: '700', color: THEME.gold },
  modalTitle:  { fontSize: 18, fontWeight: '700', color: THEME.maroon, marginTop: 12 },
  modalSub:    { fontSize: 12, color: THEME.textLight, marginTop: 4, textAlign: 'center' },
  pwLabel:     { fontSize: 10, fontWeight: '700', color: THEME.textMid, letterSpacing: 0.6, marginBottom: 6, textTransform: 'uppercase' },
  pwInput:     { borderWidth: 1.5, borderColor: THEME.blueBorder, borderRadius: 9, padding: 12, fontSize: 15, color: THEME.textDark, backgroundColor: THEME.pageBg, marginBottom: 6 },
  pwErr:       { fontSize: 12, color: THEME.loss, marginBottom: 8 },
  modalBtns:   { flexDirection: 'row', gap: 10, marginTop: 12 },
  cancelBtn:   { flex: 1, padding: 11, backgroundColor: THEME.cardBg, borderRadius: 9, borderWidth: 1, borderColor: THEME.blueBorder, alignItems: 'center' },
  cancelBtnText:{ fontSize: 13, color: THEME.textMid, fontWeight: '600' },
  unlockBtn:   { flex: 2, padding: 11, backgroundColor: THEME.maroon, borderRadius: 9, alignItems: 'center' },
  unlockBtnText:{ fontSize: 13, color: THEME.white, fontWeight: '700' },

  // Loading
  loadingWrap: { flex: 1, backgroundColor: THEME.maroon, alignItems: 'center', justifyContent: 'center' },
  loadingLogo: { width: 80, height: 80, borderRadius: 18, backgroundColor: THEME.gold, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  loadingF:    { fontSize: 52, fontWeight: '700', color: THEME.white },
  loadingTitle:{ fontSize: 20, fontWeight: '700', color: THEME.white },
  loadingSub:  { fontSize: 11, color: THEME.goldPale, letterSpacing: 1, marginTop: 4 },
});
