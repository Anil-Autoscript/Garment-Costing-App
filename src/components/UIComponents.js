import React from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Platform,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { THEME } from '../utils/theme';

// ── Section Card ──────────────────────────────────────────────────────────────
export function SectionCard({ letter, title, children, style }) {
  return (
    <View style={[styles.card, style]}>
      <View style={styles.cardHeader}>
        <View style={styles.cardLetter}>
          <Text style={styles.cardLetterText}>{letter}</Text>
        </View>
        <Text style={styles.cardTitle}>{title}</Text>
      </View>
      {children}
    </View>
  );
}

// ── Field Wrapper ─────────────────────────────────────────────────────────────
export function FieldRow({ children }) {
  return <View style={styles.fieldRow}>{children}</View>;
}

export function Field({ label, children, half }) {
  return (
    <View style={[styles.field, half && styles.fieldHalf]}>
      <Text style={styles.fieldLabel}>{label}</Text>
      {children}
    </View>
  );
}

// ── Text Input ────────────────────────────────────────────────────────────────
export function AppInput({
  value, onChangeText, keyboardType = 'default',
  placeholder, prefix, suffix, editable = true,
}) {
  return (
    <View style={styles.inputWrap}>
      {prefix ? <Text style={styles.inputAffix}>{prefix}</Text> : null}
      <TextInput
        style={[
          styles.input,
          prefix && { paddingLeft: 28 },
          suffix && { paddingRight: 36 },
          !editable && styles.inputReadOnly,
        ]}
        value={String(value ?? '')}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        placeholder={placeholder}
        placeholderTextColor={THEME.textLight}
        editable={editable}
      />
      {suffix ? <Text style={[styles.inputAffix, styles.inputSuffix]}>{suffix}</Text> : null}
    </View>
  );
}

// ── Display Value ─────────────────────────────────────────────────────────────
export function DisplayValue({ value, color }) {
  return (
    <View style={styles.displayVal}>
      <Text style={[styles.displayValText, color && { color }]}>{value}</Text>
    </View>
  );
}

// ── Picker / Select ───────────────────────────────────────────────────────────
export function AppPicker({ value, onValueChange, items }) {
  return (
    <View style={styles.pickerWrap}>
      <Picker
        selectedValue={value}
        onValueChange={onValueChange}
        style={styles.picker}
        dropdownIconColor={THEME.maroon}
        mode="dropdown"
      >
        {items.map((item) => (
          <Picker.Item key={item} label={item} value={item} />
        ))}
      </Picker>
    </View>
  );
}

// ── Button ────────────────────────────────────────────────────────────────────
export function PrimaryBtn({ label, onPress, style, small }) {
  return (
    <TouchableOpacity style={[styles.primaryBtn, small && styles.primaryBtnSm, style]} onPress={onPress} activeOpacity={0.8}>
      <Text style={[styles.primaryBtnText, small && styles.primaryBtnTextSm]}>{label}</Text>
    </TouchableOpacity>
  );
}

export function OutlineBtn({ label, onPress, style, small }) {
  return (
    <TouchableOpacity style={[styles.outlineBtn, small && styles.outlineBtnSm, style]} onPress={onPress} activeOpacity={0.8}>
      <Text style={[styles.outlineBtnText, small && styles.outlineBtnTextSm]}>{label}</Text>
    </TouchableOpacity>
  );
}

export function GoldBtn({ label, onPress, style }) {
  return (
    <TouchableOpacity style={[styles.goldBtn, style]} onPress={onPress} activeOpacity={0.8}>
      <Text style={styles.goldBtnText}>{label}</Text>
    </TouchableOpacity>
  );
}

export function DangerBtn({ label, onPress, style }) {
  return (
    <TouchableOpacity style={[styles.dangerBtn, style]} onPress={onPress} activeOpacity={0.8}>
      <Text style={styles.dangerBtnText}>{label}</Text>
    </TouchableOpacity>
  );
}

// ── Profit / Loss Badge ───────────────────────────────────────────────────────
export function ProfitBadge({ profit, value }) {
  return (
    <View style={[styles.badge, profit ? styles.badgeProfit : styles.badgeLoss]}>
      <Text style={[styles.badgeText, profit ? styles.badgeProfitText : styles.badgeLossText]}>
        {profit ? '✓ PROFITABLE' : '✗ LOSS'} · {value}
      </Text>
    </View>
  );
}

// ── Divider ───────────────────────────────────────────────────────────────────
export function Divider({ style }) {
  return <View style={[styles.divider, style]} />;
}

// ── Result Row ────────────────────────────────────────────────────────────────
export function ResultRow({ label, value, pct, highlight, color }) {
  return (
    <View style={[styles.resultRow, highlight && styles.resultRowHL]}>
      <Text style={[styles.resultLabel, highlight && styles.resultLabelHL]}>{label}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
        {pct ? <Text style={styles.resultPct}>{pct}</Text> : null}
        <Text style={[styles.resultValue, color && { color }, highlight && styles.resultValueHL]}>
          {value}
        </Text>
      </View>
    </View>
  );
}

// ── Waterfall Bar ─────────────────────────────────────────────────────────────
export function WaterfallBar({ label, value, maxValue, color }) {
  const pct = maxValue > 0 ? Math.min(1, Math.abs(value) / maxValue) : 0;
  return (
    <View style={styles.wfRow}>
      <Text style={styles.wfLabel} numberOfLines={1}>{label}</Text>
      <View style={styles.wfBarWrap}>
        <View style={[styles.wfBar, { width: `${pct * 100}%`, backgroundColor: color }]} />
      </View>
      <Text style={[styles.wfValue, { color }]}>{value >= 0 ? '+' : ''}{value.toFixed(0)}</Text>
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  // Card
  card: {
    backgroundColor: THEME.white,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: THEME.blueBorder,
    marginBottom: 14,
    overflow: 'hidden',
    shadowColor: THEME.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: THEME.cardBg,
    borderBottomWidth: 1.5,
    borderBottomColor: THEME.blueBorder,
  },
  cardLetter: {
    width: 24, height: 24,
    borderRadius: 6,
    backgroundColor: THEME.maroon,
    justifyContent: 'center', alignItems: 'center',
  },
  cardLetterText: {
    color: THEME.white, fontSize: 10, fontWeight: '700',
  },
  cardTitle: {
    fontSize: 11, fontWeight: '700',
    color: THEME.maroon, letterSpacing: 0.5,
    textTransform: 'uppercase', flex: 1,
  },

  // Fields
  fieldRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, padding: 12 },
  field: { flex: 1, minWidth: '45%' },
  fieldHalf: { flex: 0.5 },
  fieldLabel: {
    fontSize: 9, fontWeight: '700', color: THEME.textLight,
    textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 4,
  },

  // Input
  inputWrap: { position: 'relative', flexDirection: 'row', alignItems: 'center' },
  input: {
    flex: 1,
    backgroundColor: THEME.pageBg,
    borderWidth: 1.5, borderColor: THEME.blueBorder,
    borderRadius: 7,
    paddingHorizontal: 10, paddingVertical: Platform.OS === 'ios' ? 10 : 7,
    fontSize: 13, color: THEME.textDark,
  },
  inputReadOnly: { backgroundColor: THEME.cardBg, color: THEME.textLight },
  inputAffix: {
    position: 'absolute', left: 9,
    fontSize: 12, color: THEME.textLight, zIndex: 1,
  },
  inputSuffix: { left: undefined, right: 9 },

  // Display
  displayVal: {
    backgroundColor: THEME.cardBg,
    borderWidth: 1.5, borderColor: THEME.blueBorder,
    borderRadius: 7, paddingHorizontal: 10,
    paddingVertical: Platform.OS === 'ios' ? 10 : 7,
  },
  displayValText: { fontSize: 13, fontWeight: '700', color: THEME.maroon },

  // Picker
  pickerWrap: {
    backgroundColor: THEME.pageBg,
    borderWidth: 1.5, borderColor: THEME.blueBorder, borderRadius: 7,
    overflow: 'hidden',
  },
  picker: { height: 44, color: THEME.textDark },

  // Buttons
  primaryBtn: {
    backgroundColor: THEME.maroon, borderRadius: 10,
    paddingVertical: 12, paddingHorizontal: 20,
    alignItems: 'center', justifyContent: 'center',
  },
  primaryBtnSm: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 8 },
  primaryBtnText: { color: THEME.white, fontSize: 13, fontWeight: '700', letterSpacing: 0.3 },
  primaryBtnTextSm: { fontSize: 11 },
  outlineBtn: {
    backgroundColor: THEME.white, borderRadius: 10,
    borderWidth: 1.5, borderColor: THEME.blueBorder,
    paddingVertical: 11, paddingHorizontal: 18,
    alignItems: 'center', justifyContent: 'center',
  },
  outlineBtnSm: { paddingVertical: 7, paddingHorizontal: 12, borderRadius: 8 },
  outlineBtnText: { color: THEME.textMid, fontSize: 12, fontWeight: '600' },
  outlineBtnTextSm: { fontSize: 11 },
  goldBtn: {
    backgroundColor: THEME.gold, borderRadius: 10,
    paddingVertical: 12, paddingHorizontal: 20,
    alignItems: 'center', justifyContent: 'center',
  },
  goldBtnText: { color: THEME.white, fontSize: 13, fontWeight: '700' },
  dangerBtn: {
    backgroundColor: THEME.paperBg, borderRadius: 8,
    borderWidth: 1, borderColor: '#DDB0BC',
    paddingVertical: 8, paddingHorizontal: 14,
    alignItems: 'center', justifyContent: 'center',
  },
  dangerBtnText: { color: THEME.maroon, fontSize: 12, fontWeight: '600' },

  // Badge
  badge: {
    paddingHorizontal: 14, paddingVertical: 7,
    borderRadius: 999, borderWidth: 1.5,
  },
  badgeProfit: { backgroundColor: THEME.profitBg, borderColor: THEME.profitBorder },
  badgeLoss:   { backgroundColor: THEME.lossBg,   borderColor: THEME.lossBorder },
  badgeText: { fontSize: 11, fontWeight: '700' },
  badgeProfitText: { color: THEME.profit },
  badgeLossText:   { color: THEME.loss },

  // Divider
  divider: { height: 1, backgroundColor: THEME.blueBorder, marginVertical: 6 },

  // Result Row
  resultRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 7,
    borderBottomWidth: 1, borderBottomColor: THEME.cardBg,
  },
  resultRowHL: { backgroundColor: THEME.cardBg },
  resultLabel: { fontSize: 11, color: THEME.textLight, flex: 1 },
  resultLabelHL: { color: THEME.textDark, fontWeight: '600', fontSize: 11 },
  resultValue: { fontSize: 11, fontWeight: '700', color: THEME.gold },
  resultValueHL: { fontSize: 12 },
  resultPct: { fontSize: 9, color: THEME.textLight, marginRight: 3 },

  // Waterfall
  wfRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 5 },
  wfLabel: { width: 68, fontSize: 9, color: THEME.textLight },
  wfBarWrap: {
    flex: 1, height: 12, backgroundColor: THEME.cardBg,
    borderRadius: 4, overflow: 'hidden',
    borderWidth: 1, borderColor: THEME.blueBorder,
  },
  wfBar: { height: '100%', borderRadius: 4 },
  wfValue: { width: 70, fontSize: 9, fontWeight: '700', textAlign: 'right' },
});
