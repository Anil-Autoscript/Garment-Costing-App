import React, { useContext, useMemo } from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { AppContext } from '../context/AppContext';
import { calculateCosting, fmtINR, fmtPct } from '../utils/calculations';
import { SectionCard, PrimaryBtn, OutlineBtn } from '../components/UIComponents';
import { THEME } from '../utils/theme';

export default function SummaryScreen({ navigation }) {
  const { state, formulas, saveCosting } = useContext(AppContext);
  const C = useMemo(() => calculateCosting(state, formulas), [state, formulas]);

  const pct = (v) => C.revenue > 0 ? fmtPct(v / C.revenue) : '—';

  const plRows = [
    ['Revenue',               C.revenue,    C.oRev,     false, THEME.gold],
    ['Less: Material',       -C.totalMat,  -C.oMat,     false, THEME.loss],
    ['CM1',                   C.cm1,        C.oCm1,     true,  C.cm1 >= 0 ? THEME.profit : THEME.loss],
    ['Less: Conversion',     -C.totalConv, -C.oConv,    false, THEME.loss],
    ['CM2',                   C.cm2,        C.oCm2,     true,  C.cm2 >= 0 ? THEME.profit : THEME.loss],
    ['Less: Overheads',      -C.totalOvh,  -C.oOvh,     false, THEME.loss],
    ['EBITDA',                C.ebitda,     C.oEbitda,  true,  C.ebitda >= 0 ? THEME.profit : THEME.loss],
    ['Less: Comm & Finance', -C.totalCF,   -C.oCf,      false, THEME.loss],
    ['NET REALISATION',       C.netReal,    C.oNet,     true,  C.profit ? THEME.profit : THEME.loss],
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>

      {/* Header */}
      <View style={styles.headerCard}>
        <Text style={styles.headerStyle}>{state?.style}</Text>
        <Text style={styles.headerSub}>
          {state?.buyer} · {state?.poNo || 'No PO'} · {state?.orderType} · {(state?.orderQty || 0).toLocaleString()} pcs
        </Text>
        <View style={[styles.statusBadge, C.profit ? styles.statusGreen : styles.statusRed]}>
          <Text style={[styles.statusText, { color: C.profit ? THEME.profit : THEME.loss }]}>
            {C.profit ? '✓ ORDER IS PROFITABLE' : '✗ ORDER IS LOSS MAKING'}
          </Text>
        </View>
        <View style={styles.actionRow}>
          <PrimaryBtn label="💾 Save to History" onPress={saveCosting} style={{ flex: 2 }} small />
          <OutlineBtn label="📧 Send" onPress={() => navigation.navigate('Email')} style={{ flex: 1 }} small />
        </View>
      </View>

      {/* KPI Strip */}
      <View style={styles.kpiStrip}>
        {[
          { label: 'Revenue/Pcs',  value: fmtINR(C.revenue),  color: THEME.gold },
          { label: 'Net/Pcs',      value: fmtINR(C.netReal),  color: C.profit ? THEME.profit : THEME.loss },
          { label: 'EBITDA/Pcs',   value: fmtINR(C.ebitda),   color: THEME.profit },
          { label: 'Material/Pcs', value: fmtINR(C.totalMat), color: THEME.loss },
        ].map(({ label, value, color }) => (
          <View key={label} style={styles.kpi}>
            <Text style={styles.kpiLabel}>{label}</Text>
            <Text style={[styles.kpiValue, { color }]}>{value}</Text>
          </View>
        ))}
      </View>

      {/* Material Breakdown */}
      <SectionCard letter="A" title="Material Cost Breakdown">
        {[
          ['Body Fabric',             fmtINR(C.bodyFab)],
          ['Trim Fabric 1',           fmtINR(C.trimF1)],
          ['Trim Fabric 2',           fmtINR(C.trimF2)],
          ['Domestic Trims (BOM)',    fmtINR(C.domTotal)],
          ['Import Trims (BOM)',      fmtINR(C.impTotal)],
        ].map(([l, v]) => (
          <View key={l} style={styles.detailRow}>
            <Text style={styles.detailLabel}>{l}</Text>
            <Text style={styles.detailValue}>{v}</Text>
          </View>
        ))}
        <View style={[styles.detailRow, styles.totalRow]}>
          <Text style={styles.totalLabel}>TOTAL MATERIAL</Text>
          <Text style={[styles.totalValue, { color: THEME.loss }]}>{fmtINR(C.totalMat)}</Text>
        </View>
      </SectionCard>

      {/* Conversion Breakdown */}
      <SectionCard letter="B" title="Conversion Cost Breakdown">
        {[
          ['CM / Making Charges',         fmtINR(state?.cm || 0)],
          ['Testing Charges',             fmtINR(state?.testing || 0)],
          ['Value Addition',              fmtINR(state?.va || 0)],
          ['Sampling (' + fmtPct(state?.sampPct || 0) + ')', fmtINR(C.sampCost)],
        ].map(([l, v]) => (
          <View key={l} style={styles.detailRow}>
            <Text style={styles.detailLabel}>{l}</Text>
            <Text style={styles.detailValue}>{v}</Text>
          </View>
        ))}
        <View style={[styles.detailRow, styles.totalRow]}>
          <Text style={styles.totalLabel}>TOTAL CONVERSION</Text>
          <Text style={[styles.totalValue, { color: THEME.loss }]}>{fmtINR(C.totalConv)}</Text>
        </View>
      </SectionCard>

      {/* Overheads */}
      <SectionCard letter="C" title="Overheads Breakdown">
        {[
          ['Outbound Logistics',                                              fmtINR(C.logistics)],
          ['Value Loss (' + fmtPct(state?.valLoss || 0) + ')',               fmtINR(C.valLoss)],
          ['Overhead (' + fmtPct(state?.ovhPct || 0) + ' on Mat+Conv)',      fmtINR(C.ovhAmt)],
        ].map(([l, v]) => (
          <View key={l} style={styles.detailRow}>
            <Text style={styles.detailLabel}>{l}</Text>
            <Text style={styles.detailValue}>{v}</Text>
          </View>
        ))}
        <View style={[styles.detailRow, styles.totalRow]}>
          <Text style={styles.totalLabel}>TOTAL OVERHEADS</Text>
          <Text style={[styles.totalValue, { color: THEME.loss }]}>{fmtINR(C.totalOvh)}</Text>
        </View>
      </SectionCard>

      {/* Commission & Finance */}
      <SectionCard letter="D" title="Commission & Finance">
        {[
          ['Agent Commission (' + fmtPct(state?.commPct || 0) + ')',                                    fmtINR(C.commAmt)],
          ['Finance (' + (state?.creditDays || 0) + 'd @ ' + fmtPct(state?.finRate || 0) + ' p.a.)',   fmtINR(C.finAmt)],
        ].map(([l, v]) => (
          <View key={l} style={styles.detailRow}>
            <Text style={styles.detailLabel}>{l}</Text>
            <Text style={styles.detailValue}>{v}</Text>
          </View>
        ))}
        <View style={[styles.detailRow, styles.totalRow]}>
          <Text style={styles.totalLabel}>TOTAL COMM & FINANCE</Text>
          <Text style={[styles.totalValue, { color: THEME.loss }]}>{fmtINR(C.totalCF)}</Text>
        </View>
      </SectionCard>

      {/* Full P&L Table */}
      <SectionCard letter="P&L" title="Full P&L Waterfall">
        {/* Header */}
        <View style={styles.plHeader}>
          <Text style={[styles.plCell, { flex: 2, textAlign: 'left' }]}>Metric</Text>
          <Text style={styles.plCell}>Per Pcs</Text>
          <Text style={styles.plCell}>% Rev</Text>
          <Text style={styles.plCell}>Order Total</Text>
        </View>
        {plRows.map(([label, pp, tot, sub, color]) => (
          <View key={label} style={[styles.plRow, sub && styles.plRowHL]}>
            <Text style={[styles.plCell, { flex: 2, textAlign: 'left', color: THEME.textDark, fontWeight: sub ? '700' : '400', fontSize: label === 'NET REALISATION' ? 12 : 11 }]}>
              {label}
            </Text>
            <Text style={[styles.plCell, { color, fontWeight: sub ? '700' : '500' }]}>{fmtINR(pp)}</Text>
            <Text style={[styles.plCell, { color: THEME.textLight, fontSize: 10 }]}>{pct(pp)}</Text>
            <Text style={[styles.plCell, { color, fontWeight: sub ? '700' : '500' }]}>{fmtINR(tot)}</Text>
          </View>
        ))}
      </SectionCard>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.pageBg },
  content:   { padding: 14 },
  headerCard: {
    backgroundColor: THEME.white, borderRadius: 12,
    borderWidth: 1.5, borderColor: THEME.blueBorder,
    padding: 16, marginBottom: 14,
    elevation: 3, shadowColor: THEME.shadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 6,
  },
  headerStyle: { fontSize: 18, fontWeight: '700', color: THEME.maroon },
  headerSub:   { fontSize: 11, color: THEME.textLight, marginTop: 3 },
  statusBadge: { borderRadius: 8, padding: 10, marginTop: 10, borderWidth: 1.5 },
  statusGreen: { backgroundColor: THEME.profitBg, borderColor: THEME.profitBorder },
  statusRed:   { backgroundColor: THEME.lossBg,   borderColor: THEME.lossBorder },
  statusText:  { fontSize: 13, fontWeight: '700', textAlign: 'center' },
  actionRow:   { flexDirection: 'row', gap: 10, marginTop: 12 },
  kpiStrip:    { flexDirection: 'row', gap: 8, marginBottom: 14 },
  kpi: {
    flex: 1, backgroundColor: THEME.white, borderRadius: 10,
    borderWidth: 1.5, borderColor: THEME.blueBorder,
    padding: 10, alignItems: 'center',
    elevation: 2, shadowColor: THEME.shadow, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 1, shadowRadius: 3,
  },
  kpiLabel: { fontSize: 8, color: THEME.textLight, textTransform: 'uppercase', letterSpacing: 0.4, textAlign: 'center' },
  kpiValue: { fontSize: 12, fontWeight: '700', marginTop: 4, textAlign: 'center' },
  detailRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: THEME.cardBg,
  },
  detailLabel: { fontSize: 12, color: THEME.textMid, flex: 1 },
  detailValue: { fontSize: 12, fontWeight: '600', color: THEME.textDark },
  totalRow:    { backgroundColor: THEME.cardBg },
  totalLabel:  { fontSize: 12, fontWeight: '700', color: THEME.textDark, flex: 1 },
  totalValue:  { fontSize: 13, fontWeight: '700' },
  plHeader: {
    flexDirection: 'row', backgroundColor: THEME.cardBg,
    paddingHorizontal: 12, paddingVertical: 7,
    borderBottomWidth: 1, borderBottomColor: THEME.blueBorder,
  },
  plRow:   { flexDirection: 'row', paddingHorizontal: 12, paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: THEME.cardBg },
  plRowHL: { backgroundColor: THEME.cardBg },
  plCell:  { flex: 1, fontSize: 11, textAlign: 'right', color: THEME.textMid },
});
