/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { CalculatorForm } from './components/CalculatorForm';
import { HistoryTable } from './components/HistoryTable';
import { ResultPanel } from './components/ResultPanel';
import {
  CalculationInput,
  CalculationResult,
  CalculationSuccess,
  calculateShippingAndPayment,
} from './utils/calculator';

const HISTORY_STORAGE_KEY = 'free_shipping_calc_history_v1';
const MAX_HISTORY_ITEMS = 8;

const EMPTY_INPUT: CalculationInput = {
  originalPrice: '',
  discountAmount: '',
  freeShippingThreshold: '',
};

function loadHistory(): CalculationSuccess[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .slice(0, MAX_HISTORY_ITEMS)
      .map((item) => {
        if (typeof item?.effectiveFreeShippingThreshold === 'number') {
          return item as CalculationSuccess;
        }
        const recalculated = calculateShippingAndPayment({
          originalPrice: String(item?.originalPrice ?? ''),
          discountAmount: String(item?.discountAmount ?? ''),
          freeShippingThreshold: String(item?.freeShippingThreshold ?? ''),
        });
        if (!recalculated.ok) return null;
        return {
          ...recalculated,
          id: typeof item?.id === 'string' ? item.id : recalculated.id,
          calculatedAt:
            typeof item?.calculatedAt === 'string'
              ? item.calculatedAt
              : recalculated.calculatedAt,
        };
      })
      .filter((item): item is CalculationSuccess => item !== null);
  } catch {
    return [];
  }
}

export default function App() {
  const [inputs, setInputs] = useState<CalculationInput>(EMPTY_INPUT);
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [hasUnsavedEdits, setHasUnsavedEdits] = useState(false);
  const [history, setHistory] = useState<CalculationSuccess[]>(() => loadHistory());

  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  const handleFieldChange = (field: keyof CalculationInput, value: string) => {
    setInputs((prev) => ({ ...prev, [field]: value }));
    if (result !== null) {
      setHasUnsavedEdits(true);
    }
  };

  const runCalculation = (targetInputs: CalculationInput) => {
    const calculated = calculateShippingAndPayment(targetInputs);
    setResult(calculated);
    setHasUnsavedEdits(false);

    if (calculated.ok) {
      setHistory((prev) => {
        const isDuplicateTop =
          prev.length > 0 &&
          prev[0].originalPrice === calculated.originalPrice &&
          prev[0].discountAmount === calculated.discountAmount &&
          prev[0].freeShippingThreshold === calculated.freeShippingThreshold;
        if (isDuplicateTop) {
          return prev;
        }
        return [calculated, ...prev].slice(0, MAX_HISTORY_ITEMS);
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runCalculation(inputs);
  };

  const handleReset = () => {
    setInputs(EMPTY_INPUT);
    setResult(null);
    setHasUnsavedEdits(false);
  };

  const handleApplyExample = (example: CalculationInput) => {
    setInputs(example);
    runCalculation(example);
  };

  const handleSelectHistory = (item: CalculationSuccess) => {
    const restored: CalculationInput = {
      originalPrice: item.originalPrice.toLocaleString('ko-KR'),
      discountAmount: item.discountAmount.toLocaleString('ko-KR'),
      freeShippingThreshold: item.freeShippingThreshold.toLocaleString('ko-KR'),
    };
    setInputs(restored);
    setResult(item);
    setHasUnsavedEdits(false);
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  const invalidFields = result && !result.ok ? result.invalidFields : [];

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#111827]">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-8 px-6 py-4">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-base font-bold tracking-tight text-[#111827] whitespace-nowrap shrink-0"
          >
            무료배송·결제 금액 계산기
          </a>

          <button
            type="button"
            onClick={handleReset}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            새로 계산
          </button>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-5xl px-6 py-10 sm:py-12">
        <div className="mb-8 max-w-2xl">
          <h1 className="text-balance text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
            결제 금액과 무료 배송 여부를 한눈에 계산하세요
          </h1>
          <p className="mt-2 text-[15px] leading-relaxed text-slate-500">
            결제 금액(상품 정가 - 할인 금액)이 무료 배송 기준에서 할인 금액을 뺀 금액 이상이면
            무료 배송으로 판정합니다.
          </p>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <CalculatorForm
              values={inputs}
              invalidFields={invalidFields}
              onChange={handleFieldChange}
              onSubmit={handleSubmit}
              onReset={handleReset}
            />
          </div>

          <div className="lg:col-span-6">
            <ResultPanel
              result={result}
              hasUnsavedEdits={hasUnsavedEdits}
              onApplyExample={handleApplyExample}
            />
          </div>
        </div>

        <HistoryTable
          items={history}
          onSelect={handleSelectHistory}
          onClear={handleClearHistory}
        />
      </main>
    </div>
  );
}
