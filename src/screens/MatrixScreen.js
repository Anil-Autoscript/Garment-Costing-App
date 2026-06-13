// ════════════════════════════════════════════════════════════════════════════
// MatrixScreen.js
// ════════════════════════════════════════════════════════════════════════════
import React, { useContext, useState } from 'react';
import {
  ScrollView, View, Text, TextInput, TouchableOpacity,
  StyleSheet, Alert,
} from 'react-native';
import { AppContext } from '../context/AppContext';
import { DEFAULT_MATRIX, MATRIX_META } from '../data/masterData';
import { THEME } from '../utils/theme';

export default function MatrixScreen() {
  const { matrix, setMatrix } = useContext(AppContext);
  const [newVals, setNewVals] = useState({});

  const addItem = (key) => {
    const val = (newVals[key] || '').trim();
    if (!val) return;
    if (matrix[key].includes(val)) { Alert.alert('Duplicate', `"${val}" already exists.`); return; }
    setMatrix({ ...matrix, [key]: [...matrix[key], val] });
    setNewVals(p => ({ ...p, [key]: '' }));
  };

  const removeItem = (key, idx) => {
    if (matrix[key].length <= 1) { Alert.alert('Cannot Remove', 'At least one item must remain.'); return; }
    Alert.alert('Remove Item', `Remove "${matrix[key][idx]}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => {
        const arr = matrix[key].filter((_, i) => i !== idx);
        setMatrix({ ...matrix, [key]: arr });
      }},
    ]);
  };

  const editItem = (key, idx, val) => {
    const arr = [...matrix[key]]; arr[idx] = val;
    setMatrix({ ...matrix, [key]: arr });
  };

  const resetDefaults = () => {
    Alert.alert('Reset to Defaults', 'This will restore all dropdown lists to their original values. Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: () => setMatrix(DEFAULT_MATRIX) },
    ]);
  };

  return (
    <ScrollView style={mStyles.container} contentContainerStyle={mStyles.content}>
      <View style={mStyles.header}>
        <View>
          <Text style={mStyles.pageTitle}>🗂 Matrix Editor</Text>
          <Text style={mStyles.pageSub}>All changes reflect instantly in every dropdown.</Text>
        </View>
        <TouchableOpacity style={mStyles.resetBtn} onPress={resetDefaults}>
          <Text style={mStyles.resetBtnText}>↺ Reset</Text>
        </TouchableOpacity>
      </View>

      {MATRIX_META.map(({ key, label }) => (
        <View key={key} style={mStyles.matrixCard}>
          <View style={mStyles.matrixCardHeader}>
            <Text style={mStyles.matrixCardTitle}>{label}</Text>
            <View style={mStyles.countBadge}>
              <Text style={mStyles.countBadgeText}>{matrix[key].length}</Text>
            </View>
          </View>

          {matrix[key].map((val, idx) => (
            <View key={idx} style={mStyles.itemRow}>
              <TextInput
                style={mStyles.itemInput}
                value={val}
                onChangeText={v => editItem(key, idx, v)}
                onBlur={() => { /* auto-saved via context */ }}
              />
              <TouchableOpacity style={mStyles.delBtn} onPress={() => removeItem(key, idx)}>
                <Text style={mStyles.delBtnText}>×</Text>
              </TouchableOpacity>
            </View>
          ))}

          <View style={mStyles.addRow}>
            <TextInput
              style={mStyles.addInput}
              value={newVals[key] || ''}
              onChangeText={v => setNewVals(p => ({ ...p, [key]: v }))}
              placeholder={`Add new ${label.toLowerCase()}…`}
              placeholderTextColor={THEME.textLight}
              onSubmitEditing={() => addItem(key)}
            />
            <TouchableOpacity style={mStyles.addBtn} onPress={() => addItem(key)}>
              <Text style={mStyles.addBtnText}>+ Add</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const mStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.pageBg },
  content:   { padding: 14 },
  header:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  pageTitle: { fontSize: 18, fontWeight: '700', color: THEME.maroon },
  pageSub:   { fontSize: 11, color: THEME.textLight, marginTop: 3 },
  resetBtn:  { padding: 8, backgroundColor: THEME.cardBg, borderRadius: 8, borderWidth: 1, borderColor: THEME.blueBorder },
  resetBtnText: { fontSize: 12, color: THEME.textMid, fontWeight: '600' },
  matrixCard: { backgroundColor: THEME.white, borderRadius: 12, borderWidth: 1.5, borderColor: THEME.blueBorder, marginBottom: 14, overflow: 'hidden', elevation: 2, shadowColor: THEME.shadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 4 },
  matrixCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12, backgroundColor: THEME.cardBg, borderBottomWidth: 1, borderBottomColor: THEME.blueBorder },
  matrixCardTitle:  { fontSize: 12, fontWeight: '700', color: THEME.maroon },
  countBadge:       { backgroundColor: THEME.maroon, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  countBadgeText:   { fontSize: 10, color: THEME.white, fontWeight: '700' },
  itemRow:   { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 10, paddingVertical: 5, borderBottomWidth: 1, borderBottomColor: THEME.cardBg },
  itemInput: { flex: 1, backgroundColor: THEME.pageBg, borderWidth: 1, borderColor: THEME.blueBorder, borderRadius: 6, paddingHorizontal: 9, paddingVertical: 6, fontSize: 12, color: THEME.textDark },
  delBtn:    { width: 24, height: 24, backgroundColor: THEME.paperBg, borderRadius: 6, borderWidth: 1, borderColor: '#DDB0BC', alignItems: 'center', justifyContent: 'center' },
  delBtnText:{ color: THEME.maroon, fontSize: 16, fontWeight: '700', lineHeight: 20 },
  addRow:    { flexDirection: 'row', gap: 8, padding: 10, borderTopWidth: 1, borderTopColor: THEME.blueBorder },
  addInput:  { flex: 1, backgroundColor: THEME.pageBg, borderWidth: 1, borderColor: THEME.blueBorder, borderRadius: 6, paddingHorizontal: 9, paddingVertical: 6, fontSize: 12, color: THEME.textDark },
  addBtn:    { backgroundColor: THEME.maroon, borderRadius: 6, paddingHorizontal: 12, paddingVertical: 7 },
  addBtnText:{ color: THEME.white, fontSize: 12, fontWeight: '700' },
});
