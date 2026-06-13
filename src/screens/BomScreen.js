import React, { useContext, useMemo } from 'react';
import { ScrollView, View, Text, TextInput, StyleSheet } from 'react-native';
import { AppContext } from '../context/AppContext';
import { calculateCosting, fmtINR, fmt2 } from '../utils/calculations';
import { SectionCard } from '../components/UIComponents';
import { THEME } from '../utils/theme';

function TrimRow({ row, index, onChange, isImport }) {
  return (
    <View style={[styles.trimRow, row.pp > 0 && styles.trimRowActive]}>
      <Text style={styles.trimName} numberOfLines={2}>{row.name}</Text>
      <Text style={styles.trimUnit}>{row.unit}</Text>
      <TextInput style={styles.trimInput} value={String(row.consumption)} keyboardType="decimal-pad"
        onChangeText={v => onChange(index, 'consumption', parseFloat(v) || 0)} />
      {isImport && (
        <TextInput style={styles.trimInput} value={String(row.duty)} keyboardType="decimal-pad"
          onChangeText={v => onChange(index, 'duty', parseFloat(v) || 0)} />
      )}
      <TextInput style={styles.trimInput} value={String(row.wastage)} keyboardType="decimal-pad"
        onChangeText={v => onChange(index, 'wastage', parseFloat(v) || 0)} />
      <TextInput style={styles.trimInput} value={String(row.rate)} keyboardType="decimal-pad"
        onChangeText={v => onChange(index, 'rate', parseFloat(v) || 0)} />
      <Text style={styles.trimResult}>{fmtINR(row.pp)}</Text>
    </View>
  );
}

export default function BomScreen() {
  const { state, setState, formulas } = useContext(AppContext);
  const C = useMemo(() => calculateCosting(state, formulas), [state, formulas]);

  const updateDom = (i, key, val) => {
    setState(prev => {
      const rows = [...prev.domTrims]; rows[i] = { ...rows[i], [key]: val };
      return { ...prev, domTrims: rows };
    });
  };
  const updateImp = (i, key, val) => {
    setState(prev => {
      const rows = [...prev.impTrims]; rows[i] = { ...rows[i], [key]: val };
      return { ...prev, impTrims: rows };
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 12 }}>

      {/* BOM Header Info */}
      <View style={styles.infoBar}>
        {[
          ['Buyer', state?.buyer],
          ['Style', state?.style],
          ['PO', state?.poNo || '—'],
          ['Qty', (state?.orderQty || 0).toLocaleString() + ' pcs'],
        ].map(([l, v]) => (
          <View key={l} style={styles.infoChip}>
            <Text style={styles.infoLabel}>{l}</Text>
            <Text style={styles.infoValue} numberOfLines={1}>{v}</Text>
          </View>
        ))}
      </View>

      {/* DOM TRIMS */}
      <SectionCard letter="D" title="Domestic Trims (INR)">
        {/* Table Header */}
        <View style={[styles.trimRow, styles.trimHeader]}>
          <Text style={[styles.trimName, styles.trimHdrTxt]}>Item</Text>
          <Text style={[styles.trimUnit, styles.trimHdrTxt]}>Unit</Text>
          <Text style={[styles.trimInput, styles.trimHdrTxt]}>Cons.</Text>
          <Text style={[styles.trimInput, styles.trimHdrTxt]}>Wstg</Text>
          <Text style={[styles.trimInput, styles.trimHdrTxt]}>Rate₹</Text>
          <Text style={[styles.trimResult, styles.trimHdrTxt]}>Per Pcs</Text>
        </View>
        {C.domRows.map((row, i) => (
          <TrimRow key={i} row={row} index={i} onChange={updateDom} isImport={false} />
        ))}
        <View style={styles.totalBar}>
          <Text style={styles.totalLabel}>Total Domestic Trims / Pcs</Text>
          <Text style={styles.totalValue}>{fmtINR(C.domTotal)}</Text>
        </View>
        <View style={styles.totalBar}>
          <Text style={styles.totalLabel}>Total Domestic Trims (Order)</Text>
          <Text style={styles.totalValue}>{fmtINR(C.domTotal * (state?.orderQty || 0))}</Text>
        </View>
      </SectionCard>

      {/* IMP TRIMS */}
      <SectionCard letter="I" title="Import Trims (USD → INR)">
        <View style={[styles.trimRow, styles.trimHeader]}>
          <Text style={[styles.trimName, styles.trimHdrTxt]}>Item</Text>
          <Text style={[styles.trimUnit, styles.trimHdrTxt]}>Unit</Text>
          <Text style={[styles.trimInput, styles.trimHdrTxt]}>Cons.</Text>
          <Text style={[styles.trimInput, styles.trimHdrTxt]}>Duty</Text>
          <Text style={[styles.trimInput, styles.trimHdrTxt]}>Wstg</Text>
          <Text style={[styles.trimInput, styles.trimHdrTxt]}>Rate$</Text>
          <Text style={[styles.trimResult, styles.trimHdrTxt]}>Per Pcs</Text>
        </View>
        {C.impRows.map((row, i) => (
          <TrimRow key={i} row={row} index={i} onChange={updateImp} isImport={true} />
        ))}
        <View style={styles.totalBar}>
          <Text style={styles.totalLabel}>Total Import Trims / Pcs</Text>
          <Text style={styles.totalValue}>{fmtINR(C.impTotal)}</Text>
        </View>
        <View style={styles.totalBar}>
          <Text style={styles.totalLabel}>Total Import Trims (Order)</Text>
          <Text style={styles.totalValue}>{fmtINR(C.impTotal * (state?.orderQty || 0))}</Text>
        </View>
      </SectionCard>

      {/* Grand Summary */}
      <SectionCard letter="Σ" title="BOM Grand Total">
        {[
          ['Domestic Trims / Pcs', fmtINR(C.domTotal)],
          ['Import Trims / Pcs',   fmtINR(C.impTotal)],
          ['Total Trims / Pcs',    fmtINR(C.domTotal + C.impTotal)],
          ['Dom Trims (Order)',     fmtINR(C.domTotal * (state?.orderQty || 0))],
          ['Imp Trims (Order)',     fmtINR(C.impTotal * (state?.orderQty || 0))],
          ['Grand Total (Order)',   fmtINR((C.domTotal + C.impTotal) * (state?.orderQty || 0))],
        ].map(([l, v], i) => (
          <View key={l} style={[styles.totalBar, i >= 2 && { backgroundColor: THEME.cardBg }]}>
            <Text style={[styles.totalLabel, i >= 2 && { color: THEME.textDark, fontWeight: '700' }]}>{l}</Text>
            <Text style={[styles.totalValue, i >= 2 && { fontSize: 15 }]}>{v}</Text>
          </View>
        ))}
      </SectionCard>
      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.pageBg },
  infoBar: { flexDirection: 'row', gap: 8, marginBottom: 12, flexWrap: 'wrap' },
  infoChip: { backgroundColor: THEME.cardBg, borderRadius: 8, padding: 8, borderWidth: 1, borderColor: THEME.blueBorder, flex: 1, minWidth: '20%' },
  infoLabel: { fontSize: 8, color: THEME.textLight, textTransform: 'uppercase', letterSpacing: 0.4 },
  infoValue: { fontSize: 11, fontWeight: '700', color: THEME.maroon, marginTop: 2 },
  trimHeader: { backgroundColor: THEME.cardBg, borderBottomWidth: 1, borderBottomColor: THEME.blueBorder },
  trimHdrTxt: { fontSize: 8, fontWeight: '700', color: THEME.textLight, textTransform: 'uppercase' },
  trimRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, borderBottomWidth: 1, borderBottomColor: THEME.cardBg, gap: 6 },
  trimRowActive: { backgroundColor: THEME.pageBg },
  trimName:   { flex: 2, fontSize: 10, color: THEME.textMid },
  trimUnit:   { width: 30, fontSize: 9,  color: THEME.textLight, textAlign: 'center' },
  trimInput:  { width: 54, fontSize: 10, backgroundColor: THEME.pageBg, borderWidth: 1, borderColor: THEME.blueBorder, borderRadius: 5, paddingHorizontal: 5, paddingVertical: 3, color: THEME.textDark, textAlign: 'center' },
  trimResult: { width: 66, fontSize: 10, fontWeight: '700', color: THEME.maroon, textAlign: 'right' },
  totalBar:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 9, borderTopWidth: 1, borderTopColor: THEME.blueBorder },
  totalLabel: { fontSize: 12, color: THEME.textMid },
  totalValue: { fontSize: 13, fontWeight: '700', color: THEME.maroon },
});
