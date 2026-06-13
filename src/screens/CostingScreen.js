import React, { useContext, useMemo } from 'react';
import { ScrollView, View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { AppContext } from '../context/AppContext';
import { calculateCosting, fmtINR, fmtPct, fmt2 } from '../utils/calculations';
import {
  SectionCard, Field, FieldRow, AppInput, AppPicker,
  DisplayValue, PrimaryBtn, OutlineBtn, ResultRow, WaterfallBar,
} from '../components/UIComponents';
import { THEME } from '../utils/theme';

export default function CostingScreen({ navigation }) {
  const { state, setState, formulas, saveCosting } = useContext(AppContext);
  const { matrix } = useContext(AppContext);

  const C = useMemo(() => calculateCosting(state, formulas), [state, formulas]);

  const set = (key, val) => setState(prev => ({ ...prev, [key]: val }));
  const setNum = (key, val) => {
    const n = parseFloat(val);
    setState(prev => ({ ...prev, [key]: isNaN(n) ? 0 : n }));
  };

  const pct = (v) => C.revenue > 0 ? fmtPct(v / C.revenue) : '—';

  const wfMax = Math.max(C.revenue, 1);
  const waterfallData = [
    { label: 'Revenue',    value: C.revenue,    color: THEME.gold },
    { label: 'Material',   value: -C.totalMat,  color: '#CC4444' },
    { label: 'CM1',        value: C.cm1,        color: THEME.profit },
    { label: 'Conversion', value: -C.totalConv, color: '#CC4444' },
    { label: 'CM2',        value: C.cm2,        color: THEME.profit },
    { label: 'Overheads',  value: -C.totalOvh,  color: '#CC4444' },
    { label: 'EBITDA',     value: C.ebitda,     color: THEME.profit },
    { label: 'Comm+Fin',   value: -C.totalCF,   color: '#CC4444' },
    { label: 'Net',        value: C.netReal,    color: C.profit ? THEME.profit : THEME.loss },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>

      {/* Profit Banner */}
      <View style={[styles.profitBanner, C.profit ? styles.profitBannerGreen : styles.profitBannerRed]}>
        <Text style={[styles.profitBannerText, { color: C.profit ? THEME.profit : THEME.loss }]}>
          {C.profit ? '✓ PROFITABLE' : '✗ LOSS MAKING'} · Net {fmtINR(C.netReal)}/pcs
        </Text>
        <Text style={[styles.profitBannerSub, { color: C.profit ? THEME.profit : THEME.loss }]}>
          {pct(C.netReal)} of Revenue
        </Text>
      </View>

      {/* A. Order Information */}
      <SectionCard letter="A" title="Order Information">
        <FieldRow>
          <Field label="Style / Product">
            <AppPicker value={state.style} onValueChange={v => set('style', v)} items={matrix.styles} />
          </Field>
          <Field label="Customer / Buyer">
            <AppPicker value={state.buyer} onValueChange={v => set('buyer', v)} items={matrix.buyers} />
          </Field>
        </FieldRow>
        <FieldRow>
          <Field label="Customer PO No.">
            <AppInput value={state.poNo} onChangeText={v => set('poNo', v)} placeholder="e.g. 003M630801" />
          </Field>
          <Field label="Merchandiser">
            <AppPicker value={state.merchandiser} onValueChange={v => set('merchandiser', v)} items={matrix.merchandisers} />
          </Field>
        </FieldRow>
        <FieldRow>
          <Field label="Marketing Segment">
            <AppPicker value={state.segment} onValueChange={v => set('segment', v)} items={matrix.segments} />
          </Field>
          <Field label="Garment Category">
            <AppPicker value={state.category} onValueChange={v => set('category', v)} items={matrix.categories} />
          </Field>
        </FieldRow>
        <FieldRow>
          <Field label="Order Type">
            <AppPicker value={state.orderType} onValueChange={v => set('orderType', v)} items={matrix.orderTypes} />
          </Field>
          <Field label="Costing Date">
            <AppInput value={state.costingDate} onChangeText={v => set('costingDate', v)} placeholder="YYYY-MM-DD" />
          </Field>
        </FieldRow>
        <FieldRow>
          <Field label="Order Qty (pcs)">
            <AppInput value={String(state.orderQty)} onChangeText={v => setNum('orderQty', v)} keyboardType="numeric" />
          </Field>
          <Field label="Production Type">
            <AppPicker value={state.productionType} onValueChange={v => set('productionType', v)} items={matrix.productionTypes} />
          </Field>
        </FieldRow>
        <FieldRow>
          <Field label="FOB Currency">
            <AppPicker value={state.currency} onValueChange={v => set('currency', v)} items={matrix.currencies} />
          </Field>
          <Field label="Exchange Rate → INR">
            <AppInput value={String(state.exRate)} onChangeText={v => setNum('exRate', v)} keyboardType="numeric" suffix="INR" />
          </Field>
        </FieldRow>
      </SectionCard>

      {/* B. Revenue */}
      <SectionCard letter="B" title="Revenue">
        <FieldRow>
          <Field label={`FOB / CIF Price (${state.currency})`}>
            <AppInput value={String(state.fobPrice)} onChangeText={v => setNum('fobPrice', v)} keyboardType="decimal-pad" prefix="$" />
          </Field>
          <Field label="FOB in INR (Calculated)">
            <DisplayValue value={fmtINR(C.revenue)} />
          </Field>
        </FieldRow>
        <FieldRow>
          <Field label={`Plan Cut Qty (+${((formulas.planCutQtyPct - 1) * 100).toFixed(0)}%)`}>
            <DisplayValue value={fmt2(C.planCutQty, 0) + ' pcs'} color={THEME.textMid} />
          </Field>
        </FieldRow>
      </SectionCard>

      {/* C. Material */}
      <SectionCard letter="C" title="Material Cost">
        <FieldRow>
          <Field label="Body Fabric Description">
            <AppPicker value={state.fabDesc} onValueChange={v => set('fabDesc', v)} items={matrix.fabricDescriptions} />
          </Field>
          <Field label="Fabric Source">
            <AppPicker value={state.fabSource} onValueChange={v => set('fabSource', v)} items={matrix.fabricSources} />
          </Field>
        </FieldRow>
        <FieldRow>
          <Field label="Fabric Price / Mtr">
            <AppInput value={String(state.fabRate)} onChangeText={v => setNum('fabRate', v)} keyboardType="decimal-pad" prefix="₹" />
          </Field>
          <Field label="Fabric Consumption">
            <AppInput value={String(state.fabCons)} onChangeText={v => setNum('fabCons', v)} keyboardType="decimal-pad" suffix="Mtrs" />
          </Field>
        </FieldRow>
        <FieldRow>
          <Field label="Trim Fabric 1 — Rate/Mtr">
            <AppInput value={String(state.tf1Rate)} onChangeText={v => setNum('tf1Rate', v)} keyboardType="decimal-pad" prefix="₹" />
          </Field>
          <Field label="Trim Fabric 1 — Consump.">
            <AppInput value={String(state.tf1Cons)} onChangeText={v => setNum('tf1Cons', v)} keyboardType="decimal-pad" suffix="Mtrs" />
          </Field>
        </FieldRow>
        {/* Material breakdown chips */}
        <View style={styles.chipRow}>
          {[
            ['Body Fab', C.bodyFab],
            ['Trims Fab', C.trimF1 + C.trimF2],
            ['Dom Trims', C.domTotal],
            ['Imp Trims', C.impTotal],
          ].map(([l, v]) => (
            <View key={l} style={styles.chip}>
              <Text style={styles.chipLabel}>{l}</Text>
              <Text style={styles.chipValue}>{fmtINR(v)}</Text>
            </View>
          ))}
        </View>
      </SectionCard>

      {/* D. Conversion */}
      <SectionCard letter="D" title="Conversion Cost">
        <FieldRow>
          <Field label="CM / Making Charges">
            <AppInput value={String(state.cm)} onChangeText={v => setNum('cm', v)} keyboardType="decimal-pad" prefix="₹" />
          </Field>
          <Field label="Testing Charges">
            <AppInput value={String(state.testing)} onChangeText={v => setNum('testing', v)} keyboardType="decimal-pad" prefix="₹" />
          </Field>
        </FieldRow>
        <FieldRow>
          <Field label="Emb / Print / VA">
            <AppInput value={String(state.va)} onChangeText={v => setNum('va', v)} keyboardType="decimal-pad" prefix="₹" />
          </Field>
          <Field label="Sampling %">
            <AppInput value={String((state.sampPct * 100).toFixed(2))} onChangeText={v => setState(p => ({ ...p, sampPct: (parseFloat(v) || 0) / 100 }))} keyboardType="decimal-pad" suffix="%" />
          </Field>
        </FieldRow>
        <FieldRow>
          <Field label="Sampling Amt (Calc.)">
            <DisplayValue value={fmtINR(C.sampCost)} color={THEME.textMid} />
          </Field>
          <Field label="Total Conversion">
            <DisplayValue value={fmtINR(C.totalConv)} />
          </Field>
        </FieldRow>
      </SectionCard>

      {/* E. Overheads */}
      <SectionCard letter="E" title="Overheads">
        <FieldRow>
          <Field label="Outbound Logistics (Auto)">
            <DisplayValue value={fmtINR(C.logistics)} color={THEME.textMid} />
          </Field>
          <Field label="Value Loss %">
            <AppInput value={String((state.valLoss * 100).toFixed(2))} onChangeText={v => setState(p => ({ ...p, valLoss: (parseFloat(v) || 0) / 100 }))} keyboardType="decimal-pad" suffix="%" />
          </Field>
        </FieldRow>
        <FieldRow>
          <Field label="Overhead %">
            <AppInput value={String((state.ovhPct * 100).toFixed(1))} onChangeText={v => setState(p => ({ ...p, ovhPct: (parseFloat(v) || 0) / 100 }))} keyboardType="decimal-pad" suffix="%" />
          </Field>
          <Field label="Total Overheads">
            <DisplayValue value={fmtINR(C.totalOvh)} />
          </Field>
        </FieldRow>
      </SectionCard>

      {/* F. Commission & Finance */}
      <SectionCard letter="F" title="Commission & Finance">
        <FieldRow>
          <Field label="Agent Commission %">
            <AppInput value={String((state.commPct * 100).toFixed(1))} onChangeText={v => setState(p => ({ ...p, commPct: (parseFloat(v) || 0) / 100 }))} keyboardType="decimal-pad" suffix="%" />
          </Field>
          <Field label="Credit Days">
            <AppInput value={String(state.creditDays)} onChangeText={v => setNum('creditDays', v)} keyboardType="numeric" suffix="days" />
          </Field>
        </FieldRow>
        <FieldRow>
          <Field label="Finance Rate p.a.">
            <AppInput value={String((state.finRate * 100).toFixed(1))} onChangeText={v => setState(p => ({ ...p, finRate: (parseFloat(v) || 0) / 100 }))} keyboardType="decimal-pad" suffix="%" />
          </Field>
        </FieldRow>
      </SectionCard>

      {/* G. Waterfall */}
      <SectionCard letter="G" title="Profitability Waterfall">
        <View style={{ padding: 14 }}>
          {waterfallData.map((d) => (
            <WaterfallBar key={d.label} label={d.label} value={d.value} maxValue={wfMax} color={d.color} />
          ))}
        </View>
      </SectionCard>

      {/* H. Per Piece Summary */}
      <SectionCard letter="H" title="Per Piece Summary">
        {[
          ['Revenue (FOB in INR)',     fmtINR(C.revenue),    THEME.gold,   '100%',        false],
          ['Material Cost (A)',        fmtINR(C.totalMat),   THEME.loss,   pct(C.totalMat),false],
          ['CM1',                      fmtINR(C.cm1),        THEME.profit, pct(C.cm1),    true],
          ['Conversion Cost (B)',      fmtINR(C.totalConv),  THEME.loss,   pct(C.totalConv),false],
          ['CM2',                      fmtINR(C.cm2),        THEME.profit, pct(C.cm2),    true],
          ['Overheads (C)',            fmtINR(C.totalOvh),   THEME.loss,   pct(C.totalOvh),false],
          ['EBITDA',                   fmtINR(C.ebitda),     THEME.profit, pct(C.ebitda), true],
          ['Commission & Finance (D)', fmtINR(C.totalCF),    THEME.loss,   pct(C.totalCF), false],
          ['NET REALISATION',          fmtINR(C.netReal),    C.profit ? THEME.profit : THEME.loss, pct(C.netReal), true],
        ].map(([label, value, color, p, hl]) => (
          <ResultRow key={label} label={label} value={value} pct={p} color={color} highlight={hl} />
        ))}
      </SectionCard>

      {/* I. Order Totals */}
      <SectionCard letter="I" title="Order Level Totals">
        {[
          ['Total Revenue',    fmtINR(C.oRev),    THEME.gold],
          ['Total Material',   fmtINR(C.oMat),    THEME.loss],
          ['Total Conversion', fmtINR(C.oConv),   THEME.loss],
          ['Total Overheads',  fmtINR(C.oOvh),    THEME.loss],
          ['EBITDA (Order)',   fmtINR(C.oEbitda),  THEME.profit],
          ['Comm & Finance',   fmtINR(C.oCf),     THEME.loss],
          ['Net Realisation',  fmtINR(C.oNet),    C.oNet >= 0 ? THEME.profit : THEME.loss],
        ].map(([label, value, color], i) => (
          <ResultRow key={label} label={label} value={value} color={color} highlight={i === 6} />
        ))}
      </SectionCard>

      {/* Action Buttons */}
      <View style={styles.actionRow}>
        <PrimaryBtn label="💾 Save to History" onPress={saveCosting} style={{ flex: 2 }} />
        <OutlineBtn label="📧 Send Email" onPress={() => navigation.navigate('Email')} style={{ flex: 1 }} />
      </View>
      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.pageBg },
  content:   { padding: 14 },
  profitBanner: {
    borderRadius: 10, padding: 12, marginBottom: 14,
    borderWidth: 1.5, alignItems: 'center',
  },
  profitBannerGreen: { backgroundColor: THEME.profitBg, borderColor: THEME.profitBorder },
  profitBannerRed:   { backgroundColor: THEME.lossBg,   borderColor: THEME.lossBorder },
  profitBannerText:  { fontSize: 13, fontWeight: '700' },
  profitBannerSub:   { fontSize: 11, marginTop: 2 },
  chipRow: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 8,
    paddingHorizontal: 12, paddingBottom: 12,
  },
  chip: {
    backgroundColor: THEME.cardBg, borderRadius: 8,
    borderWidth: 1, borderColor: THEME.blueBorder,
    paddingHorizontal: 10, paddingVertical: 6,
  },
  chipLabel: { fontSize: 9, color: THEME.textLight, textTransform: 'uppercase' },
  chipValue: { fontSize: 12, fontWeight: '700', color: THEME.maroon, marginTop: 2 },
  actionRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
});
