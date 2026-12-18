import React from 'react';
import { Calculator, RotateCcw } from 'lucide-react';
import { CalculationInput, formatInputNumber } from '../utils/calculator';

interface CalculatorFormProps {
  values: CalculationInput;
  invalidFields: Array<'originalPrice' | 'discountAmount' | 'freeShippingThreshold'>;
  onChange: (field: keyof CalculationInput, value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onReset: () => void;
}

const THRESHOLD_PRESETS = [30000, 50000, 70000, 100000];

export function CalculatorForm({
  values,
  invalidFields,
  onChange,
  onSubmit,
  onReset,
}: CalculatorFormProps) {
  const handleInputChange = (field: keyof CalculationInput, rawValue: string) => {
    const cleaned = rawValue.replace(/,/g, '');
    if (cleaned === '' || /^-?\d*$/.test(cleaned)) {
      onChange(field, formatInputNumber(cleaned));
      return;
    }
    onChange(field, rawValue);
  };

  const isInvalid = (field: keyof CalculationInput) => invalidFields.includes(field);

  const inputBaseClass =
    'w-full h-12 rounded-lg border bg-white pl-4 pr-11 text-right text-[16px] font-medium tabular-nums text-[#111827] placeholder:text-slate-400 transition-colors duration-150 focus:outline-none focus:ring-2';

  const getInputClass = (field: keyof CalculationInput) =>
    isInvalid(field)
      ? `${inputBaseClass} border-red-400 bg-red-50/30 focus:border-red-500 focus:ring-red-500/20`
      : `${inputBaseClass} border-slate-200 hover:border-slate-300 focus:border-[#1D4ED8] focus:ring-[#1D4ED8]/15`;

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
    >
      <div>
        <div className="mb-6 flex items-baseline justify-between gap-4 border-b border-slate-100 pb-4">
          <h2 className="text-lg font-semibold tracking-tight text-[#111827]">
            금액 입력
          </h2>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors duration-150 hover:text-[#111827] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>초기화</span>
          </button>
        </div>

        <div className="space-y-5">
          {/* 상품 정가 */}
          <div>
            <label
              htmlFor="original-price"
              className="mb-1.5 flex items-center justify-between text-sm font-medium text-slate-700"
            >
              <span>상품 정가</span>
              <span className="text-xs font-normal text-slate-400">할인 전 가격</span>
            </label>
            <div className="relative">
              <input
                id="original-price"
                name="originalPrice"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                placeholder="35,000"
                value={values.originalPrice}
                onChange={(e) => handleInputChange('originalPrice', e.target.value)}
                aria-invalid={isInvalid('originalPrice')}
                className={getInputClass('originalPrice')}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-medium text-slate-400"
              >
                원
              </span>
            </div>
          </div>

          {/* 할인 금액 */}
          <div>
            <label
              htmlFor="discount-amount"
              className="mb-1.5 flex items-center justify-between text-sm font-medium text-slate-700"
            >
              <span>할인 금액</span>
              <span className="text-xs font-normal text-slate-400">쿠폰·즉시 할인 등 (없으면 0)</span>
            </label>
            <div className="relative">
              <input
                id="discount-amount"
                name="discountAmount"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                placeholder="5,000"
                value={values.discountAmount}
                onChange={(e) => handleInputChange('discountAmount', e.target.value)}
                aria-invalid={isInvalid('discountAmount')}
                className={getInputClass('discountAmount')}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-medium text-slate-400"
              >
                원
              </span>
            </div>
          </div>

          {/* 무료 배송 기준 */}
          <div>
            <label
              htmlFor="free-shipping-threshold"
              className="mb-1.5 flex items-center justify-between text-sm font-medium text-slate-700"
            >
              <span>무료 배송 기준</span>
              <span className="text-xs font-normal text-slate-400">무료 배송 최소 주문액</span>
            </label>
            <div className="relative">
              <input
                id="free-shipping-threshold"
                name="freeShippingThreshold"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                placeholder="30,000"
                value={values.freeShippingThreshold}
                onChange={(e) => handleInputChange('freeShippingThreshold', e.target.value)}
                aria-invalid={isInvalid('freeShippingThreshold')}
                className={getInputClass('freeShippingThreshold')}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-medium text-slate-400"
              >
                원
              </span>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              {THRESHOLD_PRESETS.map((preset) => {
                const formatted = preset.toLocaleString('ko-KR');
                const isSelected = values.freeShippingThreshold.replace(/,/g, '').trim() === String(preset);
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onChange('freeShippingThreshold', formatted)}
                    className={`rounded-md border px-2.5 py-1 text-xs font-medium tabular-nums transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'border-[#1D4ED8] bg-[#1D4ED8]/5 text-[#1D4ED8]'
                        : 'border-slate-200 bg-slate-50/70 text-slate-600 hover:border-slate-300 hover:bg-slate-100/70'
                    }`}
                  >
                    {formatted}원
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 pt-2">
        <button
          type="submit"
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] px-5 text-[15px] font-semibold text-white transition-all duration-150 hover:bg-[#1E40AF] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 whitespace-nowrap cursor-pointer"
        >
          <Calculator className="h-4 w-4" aria-hidden="true" />
          <span>계산하기</span>
        </button>
      </div>
    </form>
  );
}
