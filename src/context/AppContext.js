import React, { createContext, useState, useEffect, useCallback } from 'react';
import {
  loadMatrix, loadFormulas, loadHistory, saveHistoryEntry,
  deleteHistoryEntry as deleteEntry, loadEmailSettings,
  saveEmailSettings as saveES,
} from '../utils/storage';
import { DEFAULT_MATRIX, DEFAULT_FORMULAS } from '../data/masterData';
import { calculateCosting, makeDefaultState } from '../utils/calculations';

export const AppContext = createContext({});

export function AppProvider({ children }) {
  const [matrix,        setMatrixState]  = useState(DEFAULT_MATRIX);
  const [formulas,      setFormulasState]= useState(DEFAULT_FORMULAS);
  const [state,         setState]        = useState(null);   // costing form state
  const [history,       setHistory]      = useState([]);
  const [emailSettings, setEmailSettingsState] = useState({ recipients: [] });
  const [adminUnlocked, setAdminUnlocked]= useState(false);
  const [loading,       setLoading]      = useState(true);

  // ── Bootstrap ──────────────────────────────────────────────────────────────
  useEffect(() => {
    async function init() {
      const [mx, fm, hist, es] = await Promise.all([
        loadMatrix(DEFAULT_MATRIX),
        loadFormulas(DEFAULT_FORMULAS),
        loadHistory(),
        loadEmailSettings(),
      ]);
      setMatrixState(mx);
      setFormulasState(fm);
      setHistory(hist);
      setEmailSettingsState(es);
      setState(makeDefaultState(mx, fm));
      setLoading(false);
    }
    init();
  }, []);

  // ── Matrix ─────────────────────────────────────────────────────────────────
  const setMatrix = useCallback(async (newMatrix) => {
    setMatrixState(newMatrix);
    const { saveMatrix } = await import('../utils/storage');
    await saveMatrix(newMatrix);
    // Fix any dropdown values that no longer exist
    setState(prev => {
      if (!prev) return prev;
      const fix = (v, arr) => arr.includes(v) ? v : (arr[0] || v);
      return {
        ...prev,
        style:          fix(prev.style,          newMatrix.styles),
        buyer:          fix(prev.buyer,          newMatrix.buyers),
        merchandiser:   fix(prev.merchandiser,   newMatrix.merchandisers),
        segment:        fix(prev.segment,        newMatrix.segments),
        category:       fix(prev.category,       newMatrix.categories),
        orderType:      fix(prev.orderType,      newMatrix.orderTypes),
        productionType: fix(prev.productionType, newMatrix.productionTypes),
        fabDesc:        fix(prev.fabDesc,        newMatrix.fabricDescriptions),
        fabSource:      fix(prev.fabSource,      newMatrix.fabricSources),
        currency:       fix(prev.currency,       newMatrix.currencies),
      };
    });
  }, []);

  // ── Formulas ───────────────────────────────────────────────────────────────
  const setFormulas = useCallback(async (newFormulas) => {
    setFormulasState(newFormulas);
    const { saveFormulas } = await import('../utils/storage');
    await saveFormulas(newFormulas);
  }, []);

  // ── Save Costing to History ────────────────────────────────────────────────
  const saveCosting = useCallback(async () => {
    if (!state) return;
    const C = calculateCosting(state, formulas);
    const entry = {
      id:      Date.now(),
      savedAt: new Date().toISOString(),
      // form values
      ...state,
      // calculated values
      revenue:   C.revenue,
      totalMat:  C.totalMat,
      cm1:       C.cm1,
      totalConv: C.totalConv,
      cm2:       C.cm2,
      totalOvh:  C.totalOvh,
      ebitda:    C.ebitda,
      totalCF:   C.totalCF,
      netReal:   C.netReal,
      profit:    C.profit,
      domTotal:  C.domTotal,
      impTotal:  C.impTotal,
      oRev:      C.oRev,
      oMat:      C.oMat,
      oCm1:      C.oCm1,
      oConv:     C.oConv,
      oCm2:      C.oCm2,
      oOvh:      C.oOvh,
      oEbitda:   C.oEbitda,
      oCf:       C.oCf,
      oNet:      C.oNet,
    };
    const updated = await saveHistoryEntry(entry);
    setHistory(updated);
    return entry;
  }, [state, formulas]);

  // ── Load Historical Costing ────────────────────────────────────────────────
  const loadHistoryEntry = useCallback((entry) => {
    setState({
      style:          entry.style,
      buyer:          entry.buyer,
      poNo:           entry.poNo,
      merchandiser:   entry.merchandiser,
      segment:        entry.segment,
      category:       entry.category,
      orderType:      entry.orderType,
      costingDate:    entry.costingDate,
      orderQty:       entry.orderQty,
      productionType: entry.productionType,
      currency:       entry.currency,
      exRate:         entry.exRate,
      fobPrice:       entry.fobPrice,
      fabDesc:        entry.fabDesc,
      fabSource:      entry.fabSource,
      fabRate:        entry.fabRate,
      fabCons:        entry.fabCons,
      tf1Rate:        entry.tf1Rate || 0,
      tf1Cons:        entry.tf1Cons || 0,
      tf2Rate:        entry.tf2Rate || 0,
      tf2Cons:        entry.tf2Cons || 0,
      cm:             entry.cm,
      testing:        entry.testing,
      va:             entry.va,
      sampPct:        entry.sampPct,
      valLoss:        entry.valLoss,
      ovhPct:         entry.ovhPct,
      commPct:        entry.commPct,
      creditDays:     entry.creditDays,
      finRate:        entry.finRate,
      domTrims:       entry.domTrims,
      impTrims:       entry.impTrims,
    });
  }, []);

  // ── Delete from History ────────────────────────────────────────────────────
  const deleteHistoryEntry = useCallback(async (id) => {
    const updated = await deleteEntry(id);
    setHistory(updated);
  }, []);

  // ── Email Settings ─────────────────────────────────────────────────────────
  const setEmailSettings = useCallback(async (settings) => {
    setEmailSettingsState(settings);
    await saveES(settings);
  }, []);

  return (
    <AppContext.Provider value={{
      matrix, setMatrix,
      formulas, setFormulas,
      state, setState,
      history,
      saveCosting, loadHistoryEntry, deleteHistoryEntry,
      emailSettings, setEmailSettings,
      adminUnlocked, setAdminUnlocked,
      loading,
    }}>
      {children}
    </AppContext.Provider>
  );
}
