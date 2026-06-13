import React, { useContext, useState } from 'react';
import {
  ScrollView, View, Text, TextInput,
  TouchableOpacity, StyleSheet, Alert,
} from 'react-native';
import { AppContext } from '../context/AppContext';
import { DEFAULT_FORMULAS, FORMULA_META } from '../data/masterData';
import { changeAdminPassword } from '../utils/storage';
import { THEME } from '../utils/theme';

const PCT_KEYS = [
  'samplingPct','valueLossPct','overheadPct','agentCommissionPct',
  'financeRatePa','cifLogisticsExtra',
];

export default function FormulaScreen() {
  const { formulas, setFormulas } = useContext(AppContext);
  const [local, setLocal]         = useState({ ...formulas });
  const [saved, setSaved]         = useState(false);
  const [pwMode, setPwMode]       = useState(false);
  const [newPw,  setNewPw]        = useState('');
  const [newPw2, setNewPw2]       = useState('');
  const [pwMsg,  setPwMsg]        = useState('');

  const displayVal = (key, v) => PCT_KEYS.includes(key) ? (v * 100) : v;
  const storeVal   = (key, v) => PCT_KEYS.includes(key) ? (v / 100) : v;

  const saveFormulas = async () => {
    await setFormulas(local);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const resetFormulas = () => {
    Alert.alert('Reset Formulas', 'Restore all formulas to default values?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: async () => {
        setLocal({ ...DEFAULT_FORMULAS });
        await setFormulas(DEFAULT_FORMULAS);
      }},
    ]);
  };

  const handlePwChange = async () => {
    if (newPw.length < 6)   { setPwMsg('Password must be at least 6 characters.'); return; }
    if (newPw !== newPw2)   { setPwMsg('Passwords do not match.'); return; }
    await changeAdminPassword(newPw);
    setPwMsg('✓ Password changed successfully!');
    setNewPw(''); setNewPw2('');
    setTimeout(() => { setPwMsg(''); setPwMode(false); }, 2000);
  };

  return (
    <ScrollView style={fStyles.container} contentContainerStyle={fStyles.content}>

      {/* Header */}
      <View style={fStyles.header}>
        <View>
          <Text style={fStyles.pageTitle}>⚙ Formula Editor</Text>
          <Text style={fStyles.pageSub}>All calculations use these values. Save to apply changes immediately.</Text>
        </View>
        <View style={{ gap: 8 }}>
          <TouchableOpacity style={fStyles.resetBtn} onPress={resetFormulas}>
            <Text style={fStyles.resetBtnText}>↺ Reset</Text>
          </TouchableOpacity>
          <TouchableOpacity style={fStyles.saveBtn} onPress={saveFormulas}>
            <Text style={fStyles.saveBtnText}>💾 Save</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Saved Banner */}
      {saved && (
        <View style={fStyles.savedBanner}>
          <Text style={fStyles.savedBannerText}>✓ Formulas saved and applied to all calculations</Text>
        </View>
      )}

      {/* Formula Cards */}
      {FORMULA_META.map(({ key, label, desc, unit }) => {
        const isPct  = PCT_KEYS.includes(key);
        const dispV  = displayVal(key, local[key]);
        const defV   = displayVal(key, DEFAULT_FORMULAS[key]);
        const changed = Math.abs(dispV - defV) > 0.0001;
        return (
          <View key={key} style={[fStyles.formulaCard, changed && fStyles.formulaCardChanged]}>
            <View style={fStyles.formulaTop}>
              <Text style={fStyles.formulaLabel}>{label}</Text>
              {changed && <View style={fStyles.changedBadge}><Text style={fStyles.changedBadgeText}>Modified</Text></View>}
            </View>
            <Text style={fStyles.formulaDesc}>{desc}</Text>
            <View style={fStyles.formulaInputRow}>
              <TextInput
                style={fStyles.formulaInput}
                value={String(dispV)}
                keyboardType="decimal-pad"
                onChangeText={v => setLocal(p => ({ ...p, [key]: storeVal(key, parseFloat(v) || 0) }))}
              />
              <Text style={fStyles.formulaUnit}>{unit}</Text>
            </View>
            <Text style={fStyles.formulaMeta}>
              Default: <Text style={{ fontWeight: '700' }}>{defV}{unit !== '×' ? unit : ''}</Text>
              {'  ·  '}Current: <Text style={{ color: THEME.gold, fontWeight: '700' }}>{Number(dispV.toFixed(4))}{unit !== '×' ? unit : ''}</Text>
            </Text>
          </View>
        );
      })}

      {/* Change Password */}
      <View style={fStyles.pwCard}>
        <View style={fStyles.pwCardHeader}>
          <Text style={fStyles.pwCardTitle}>🔐 Change Admin Password</Text>
          <TouchableOpacity onPress={() => { setPwMode(!pwMode); setPwMsg(''); setNewPw(''); setNewPw2(''); }}>
            <Text style={fStyles.pwToggle}>{pwMode ? 'Cancel' : 'Change Password'}</Text>
          </TouchableOpacity>
        </View>
        {pwMode && (
          <View style={fStyles.pwForm}>
            <Text style={fStyles.pwLabel}>NEW PASSWORD</Text>
            <TextInput style={fStyles.pwInput} value={newPw} onChangeText={setNewPw}
              secureTextEntry placeholder="Min 6 characters" placeholderTextColor={THEME.textLight} />
            <Text style={[fStyles.pwLabel, { marginTop: 10 }]}>CONFIRM PASSWORD</Text>
            <TextInput style={fStyles.pwInput} value={newPw2} onChangeText={setNewPw2}
              secureTextEntry placeholder="Repeat password" placeholderTextColor={THEME.textLight}
              onSubmitEditing={handlePwChange} />
            {!!pwMsg && (
              <Text style={[fStyles.pwMsg, { color: pwMsg.startsWith('✓') ? THEME.profit : THEME.loss }]}>
                {pwMsg}
              </Text>
            )}
            <TouchableOpacity style={fStyles.pwSaveBtn} onPress={handlePwChange}>
              <Text style={fStyles.pwSaveBtnText}>Update Password</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const fStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.pageBg },
  content:   { padding: 14 },
  header:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14, gap: 12 },
  pageTitle: { fontSize: 18, fontWeight: '700', color: THEME.maroon },
  pageSub:   { fontSize: 11, color: THEME.textLight, marginTop: 3, maxWidth: 220 },
  resetBtn:  { padding: 8, backgroundColor: THEME.cardBg, borderRadius: 8, borderWidth: 1, borderColor: THEME.blueBorder, alignItems: 'center' },
  resetBtnText: { fontSize: 11, color: THEME.textMid, fontWeight: '600' },
  saveBtn:   { padding: 8, backgroundColor: THEME.maroon, borderRadius: 8, alignItems: 'center' },
  saveBtnText: { fontSize: 11, color: THEME.white, fontWeight: '700' },
  savedBanner: { backgroundColor: '#FDF8E8', borderRadius: 8, borderWidth: 1, borderColor: THEME.gold, padding: 10, marginBottom: 14 },
  savedBannerText: { fontSize: 12, color: THEME.maroon, fontWeight: '600', textAlign: 'center' },
  formulaCard: {
    backgroundColor: THEME.white, borderRadius: 12,
    borderWidth: 1.5, borderColor: THEME.blueBorder,
    padding: 14, marginBottom: 12,
    elevation: 2, shadowColor: THEME.shadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 4,
  },
  formulaCardChanged: { borderColor: THEME.gold },
  formulaTop:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  formulaLabel:{ fontSize: 13, fontWeight: '700', color: THEME.maroon },
  changedBadge:{ backgroundColor: '#FDF8E8', borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2, borderWidth: 1, borderColor: THEME.gold },
  changedBadgeText: { fontSize: 9, color: THEME.gold, fontWeight: '700' },
  formulaDesc: { fontSize: 11, color: THEME.textLight, marginBottom: 10, lineHeight: 16 },
  formulaInputRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  formulaInput: { flex: 1, backgroundColor: THEME.pageBg, borderWidth: 1.5, borderColor: THEME.blueBorder, borderRadius: 8, padding: 10, fontSize: 16, fontWeight: '700', color: THEME.textDark },
  formulaUnit:  { fontSize: 13, fontWeight: '600', color: THEME.textMid, width: 36 },
  formulaMeta:  { fontSize: 10, color: THEME.textLight, marginTop: 8 },
  pwCard: { backgroundColor: THEME.white, borderRadius: 12, borderWidth: 1.5, borderColor: THEME.blueBorder, overflow: 'hidden', marginTop: 8, elevation: 2 },
  pwCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 14, backgroundColor: THEME.cardBg, borderBottomWidth: 1, borderBottomColor: THEME.blueBorder },
  pwCardTitle:  { fontSize: 13, fontWeight: '700', color: THEME.maroon },
  pwToggle:     { fontSize: 12, color: THEME.maroon, fontWeight: '600' },
  pwForm:       { padding: 14 },
  pwLabel:      { fontSize: 9, fontWeight: '700', color: THEME.textLight, textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 5 },
  pwInput:      { backgroundColor: THEME.pageBg, borderWidth: 1.5, borderColor: THEME.blueBorder, borderRadius: 8, padding: 11, fontSize: 14, color: THEME.textDark, marginBottom: 4 },
  pwMsg:        { fontSize: 12, fontWeight: '600', marginTop: 6, marginBottom: 6 },
  pwSaveBtn:    { backgroundColor: THEME.maroon, borderRadius: 9, padding: 12, alignItems: 'center', marginTop: 12 },
  pwSaveBtnText:{ color: THEME.white, fontSize: 13, fontWeight: '700' },
});
