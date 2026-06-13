import React, { useContext, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, TextInput, Alert,
} from 'react-native';
import { AppContext } from '../context/AppContext';
import { fmtINR, fmtPct } from '../utils/calculations';
import { THEME } from '../utils/theme';
import { PrimaryBtn, DangerBtn, OutlineBtn } from '../components/UIComponents';

function HistoryItem({ item, onExpand, expanded, onLoad, onDelete }) {
  const pl = [
    ['Revenue/Pcs',      item.revenue,  THEME.gold],
    ['Material/Pcs',     item.totalMat, THEME.loss],
    ['CM1/Pcs',          item.cm1,      THEME.profit],
    ['CM2/Pcs',          item.cm2,      THEME.profit],
    ['EBITDA/Pcs',       item.ebitda,   THEME.profit],
    ['Net Real./Pcs',    item.netReal,  item.profit ? THEME.profit : THEME.loss],
    ['Order Revenue',    item.oRev,     THEME.gold],
    ['Order Net',        item.oNet,     item.profit ? THEME.profit : THEME.loss],
  ];

  return (
    <View style={styles.card}>
      {/* Header Row */}
      <TouchableOpacity style={styles.cardTop} onPress={onExpand} activeOpacity={0.8}>
        <View style={[styles.statusDot, { backgroundColor: item.profit ? THEME.profit : THEME.loss }]}>
          <Text style={styles.statusDotText}>{item.profit ? '✓' : '✗'}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.itemTitle} numberOfLines={1}>{item.style} — {item.buyer}</Text>
          <Text style={styles.itemSub}>PO: {item.poNo || '—'} · {(item.orderQty || 0).toLocaleString()} pcs · {item.orderType}</Text>
          <Text style={styles.itemDate}>{new Date(item.savedAt).toLocaleString()}</Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={[styles.netVal, { color: item.profit ? THEME.profit : THEME.loss }]}>
            {fmtINR(item.netReal)}
          </Text>
          <Text style={[styles.netSub, { color: item.profit ? THEME.profit : THEME.loss }]}>
            {item.profit ? '✓ Profit' : '✗ Loss'}
          </Text>
          <Text style={styles.fobInfo}>{item.currency} {item.fobPrice}</Text>
        </View>
        <Text style={styles.chevron}>{expanded ? '▲' : '▼'}</Text>
      </TouchableOpacity>

      {/* Expanded Detail */}
      {expanded && (
        <View style={styles.expandedWrap}>
          {/* KPI Grid */}
          <View style={styles.kpiGrid}>
            {pl.map(([label, val, color]) => (
              <View key={label} style={styles.kpiCard}>
                <Text style={styles.kpiLabel}>{label}</Text>
                <Text style={[styles.kpiValue, { color }]}>{fmtINR(val)}</Text>
              </View>
            ))}
          </View>

          {/* Order Details */}
          <View style={styles.detailGrid}>
            {[
              ['Style', item.style], ['Buyer', item.buyer],
              ['PO No.', item.poNo || '—'], ['Merchandiser', item.merchandiser],
              ['Order Type', item.orderType], ['Production', item.productionType],
              ['Order Qty', (item.orderQty || 0).toLocaleString() + ' pcs'],
              ['Currency', item.currency + ' @ ₹' + item.exRate],
              ['Fabric Rate', '₹' + item.fabRate + '/Mtr'],
              ['Consumption', item.fabCons + ' Mtrs'],
              ['CM Charges', '₹' + item.cm],
              ['Sampling %', fmtPct(item.sampPct)],
              ['Overhead %', fmtPct(item.ovhPct)],
              ['Agent Comm %', fmtPct(item.commPct)],
            ].map(([l, v]) => (
              <View key={l} style={styles.detailRow}>
                <Text style={styles.detailLabel}>{l}:</Text>
                <Text style={styles.detailValue}>{v}</Text>
              </View>
            ))}
          </View>

          {/* Full P&L Table */}
          <View style={styles.plTable}>
            <View style={styles.plHeader}>
              <Text style={[styles.plCell, { flex: 2 }]}>Metric</Text>
              <Text style={styles.plCell}>Per Pcs</Text>
              <Text style={styles.plCell}>Order Total</Text>
            </View>
            {[
              ['Revenue',              item.revenue,    item.oRev,    false],
              ['Less: Material',      -item.totalMat,  -item.oMat,   false],
              ['CM1',                  item.cm1,        item.oCm1,   true],
              ['Less: Conversion',    -item.totalConv, -item.oConv,  false],
              ['CM2',                  item.cm2,        item.oCm2,   true],
              ['Less: Overheads',     -item.totalOvh,  -item.oOvh,  false],
              ['EBITDA',               item.ebitda,     item.oEbitda,true],
              ['Less: Comm & Fin',    -item.totalCF,   -item.oCf,   false],
              ['NET REALISATION',      item.netReal,    item.oNet,   true],
            ].map(([l, pp, tot, sub]) => (
              <View key={l} style={[styles.plRow, sub && styles.plRowHL]}>
                <Text style={[styles.plCell, { flex: 2 }, sub && styles.plCellBold]}>{l}</Text>
                <Text style={[styles.plCell, { color: pp < 0 ? THEME.loss : l === 'NET REALISATION' ? (item.profit ? THEME.profit : THEME.loss) : THEME.gold, fontWeight: sub ? '700' : '500' }]}>
                  {fmtINR(pp)}
                </Text>
                <Text style={[styles.plCell, { color: tot < 0 ? THEME.loss : l === 'NET REALISATION' ? (item.profit ? THEME.profit : THEME.loss) : THEME.gold, fontWeight: sub ? '700' : '500' }]}>
                  {fmtINR(tot)}
                </Text>
              </View>
            ))}
          </View>

          {/* Actions */}
          <View style={styles.actionRow}>
            <PrimaryBtn label="📋 Load Costing" onPress={onLoad} style={{ flex: 1 }} small />
            <DangerBtn label="🗑 Delete" onPress={onDelete} style={{ flex: 0 }} />
          </View>
        </View>
      )}
    </View>
  );
}

export default function HistoryScreen({ navigation }) {
  const { history, loadHistoryEntry, deleteHistoryEntry } = useContext(AppContext);
  const [expanded, setExpanded] = useState(null);
  const [search, setSearch] = useState('');

  const filtered = history.filter(h => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      h.style?.toLowerCase().includes(q) ||
      h.buyer?.toLowerCase().includes(q) ||
      h.poNo?.toLowerCase().includes(q) ||
      h.merchandiser?.toLowerCase().includes(q)
    );
  });

  const handleDelete = (id) => {
    Alert.alert('Delete Costing', 'Are you sure you want to delete this costing record?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteHistoryEntry(id) },
    ]);
  };

  if (history.length === 0) {
    return (
      <View style={styles.emptyWrap}>
        <Text style={styles.emptyIcon}>📋</Text>
        <Text style={styles.emptyTitle}>No Costing History Yet</Text>
        <Text style={styles.emptyText}>
          Save a costing from the Costing Sheet tab — it will appear here with full details.
        </Text>
        <PrimaryBtn label="Go to Costing Sheet" onPress={() => navigation.navigate('Costing')} style={{ marginTop: 20 }} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Search */}
      <View style={styles.searchWrap}>
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Search by style, buyer, PO…"
          placeholderTextColor={THEME.textLight}
        />
      </View>
      <Text style={styles.countText}>{filtered.length} of {history.length} costing{history.length !== 1 ? 's' : ''}</Text>
      <FlatList
        data={filtered}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={{ padding: 12, paddingBottom: 30 }}
        renderItem={({ item }) => (
          <HistoryItem
            item={item}
            expanded={expanded === item.id}
            onExpand={() => setExpanded(expanded === item.id ? null : item.id)}
            onLoad={() => { loadHistoryEntry(item); navigation.navigate('Costing'); }}
            onDelete={() => handleDelete(item.id)}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.pageBg },
  emptyWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  emptyIcon: { fontSize: 52, marginBottom: 12 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: THEME.maroon, marginBottom: 8 },
  emptyText: { fontSize: 13, color: THEME.textLight, textAlign: 'center', lineHeight: 20 },
  searchWrap: { padding: 12, paddingBottom: 0 },
  searchInput: {
    backgroundColor: THEME.white, borderWidth: 1.5, borderColor: THEME.blueBorder,
    borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10,
    fontSize: 13, color: THEME.textDark,
  },
  countText: { paddingHorizontal: 14, paddingVertical: 6, fontSize: 11, color: THEME.textLight },
  card: {
    backgroundColor: THEME.white, borderRadius: 12,
    borderWidth: 1.5, borderColor: THEME.blueBorder,
    marginBottom: 10, overflow: 'hidden',
    elevation: 2, shadowColor: THEME.shadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 4,
  },
  cardTop: {
    flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12,
  },
  statusDot: {
    width: 36, height: 36, borderRadius: 8,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  statusDotText: { color: THEME.white, fontSize: 16, fontWeight: '700' },
  itemTitle: { fontSize: 13, fontWeight: '700', color: THEME.textDark },
  itemSub:   { fontSize: 11, color: THEME.textLight, marginTop: 2 },
  itemDate:  { fontSize: 10, color: THEME.textLight, marginTop: 1 },
  netVal: { fontSize: 14, fontWeight: '700' },
  netSub: { fontSize: 10, marginTop: 1 },
  fobInfo: { fontSize: 10, color: THEME.textLight, marginTop: 1 },
  chevron: { fontSize: 14, color: THEME.textLight, marginLeft: 6 },
  expandedWrap: { borderTopWidth: 1, borderTopColor: THEME.blueBorder, padding: 12 },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  kpiCard: {
    backgroundColor: THEME.cardBg, borderRadius: 8,
    borderWidth: 1, borderColor: THEME.blueBorder,
    paddingHorizontal: 10, paddingVertical: 8,
    minWidth: '45%', flex: 1,
  },
  kpiLabel: { fontSize: 9, color: THEME.textLight, textTransform: 'uppercase', letterSpacing: 0.4 },
  kpiValue: { fontSize: 14, fontWeight: '700', marginTop: 3 },
  detailGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
  detailRow: { flexDirection: 'row', gap: 4, minWidth: '45%' },
  detailLabel: { fontSize: 11, color: THEME.textLight },
  detailValue: { fontSize: 11, color: THEME.textDark, fontWeight: '600', flex: 1 },
  plTable: { borderRadius: 8, borderWidth: 1, borderColor: THEME.blueBorder, overflow: 'hidden', marginBottom: 12 },
  plHeader: { flexDirection: 'row', backgroundColor: THEME.cardBg, paddingVertical: 6, paddingHorizontal: 10 },
  plRow: { flexDirection: 'row', paddingVertical: 5, paddingHorizontal: 10, borderTopWidth: 1, borderTopColor: THEME.cardBg },
  plRowHL: { backgroundColor: THEME.cardBg },
  plCell: { flex: 1, fontSize: 10, color: THEME.textMid, textAlign: 'right' },
  plCellBold: { fontWeight: '700', color: THEME.textDark },
  actionRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
});
