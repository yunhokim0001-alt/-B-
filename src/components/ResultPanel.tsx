import { AlertCircle, CheckCircle2, ReceiptText, Truck } from 'lucide-react';
import { CalculationResult, formatWon } from '../utils/calculator';

interface ResultPanelProps {
  result: CalculationResult | null;
  hasUnsavedEdits: boolean;
  onApplyExample: (example: {
    originalPrice: string;
    discountAmount: string;
    freeShippingThreshold: string;
  }) => void;
}

export function ResultPanel({
  result,
  hasUnsavedEdits,
  onApplyExample,
}: ResultPanelProps) {
  if (result === null) {
    return (
      <section
        aria-label="계산 결과"
        className="flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
      >
        <div>
          <div className="mb-6 border-b border-slate-100 pb-4">
            <h2 className="text-lg font-semibold tracking-tight text-[#111827]">
              계산 결과
            </h2>
          </div>

          <div className="py-10 text-center">
            <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
              <ReceiptText className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="text-[15px] font-medium text-[#111827]">
              금액을 입력하고 계산하기를 눌러주세요
            </p>
            <p className="mt-1.5 text-sm text-slate-500">
              총 결제 금액과 무료 배송 여부, 남은 금액이 여기에 표시됩니다.
            </p>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-5">
          <p className="mb-2.5 text-xs font-medium text-slate-500">빠른 예시 입력</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() =>
                onApplyExample({
                  originalPrice: '30,000',
                  discountAmount: '5,000',
                  freeShippingThreshold: '30,000',
                })
              }
              className="rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-left transition-colors duration-150 hover:border-slate-300 hover:bg-slate-100/70 cursor-pointer"
            >
              <span className="block text-xs font-semibold text-[#111827]">
                무료 배송 충족 예시
              </span>
              <span className="mt-0.5 block text-xs tabular-nums text-slate-500">
                정가 30,000 · 할인 5,000 · 기준 30,000
              </span>
            </button>
            <button
              type="button"
              onClick={() =>
                onApplyExample({
                  originalPrice: '28,000',
                  discountAmount: '4,000',
                  freeShippingThreshold: '30,000',
                })
              }
              className="rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-left transition-colors duration-150 hover:border-slate-300 hover:bg-slate-100/70 cursor-pointer"
            >
              <span className="block text-xs font-semibold text-[#111827]">
                배송비 부과 예시
              </span>
              <span className="mt-0.5 block text-xs tabular-nums text-slate-500">
                정가 28,000 · 할인 4,000 · 기준 30,000
              </span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (!result.ok) {
    return (
      <section
        aria-label="계산 결과"
        aria-live="polite"
        className="flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
      >
        <div>
          <div className="mb-6 border-b border-slate-100 pb-4">
            <h2 className="text-lg font-semibold tracking-tight text-[#111827]">
              계산 결과
            </h2>
          </div>

          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50/80 p-5"
          >
            <div className="flex items-start gap-3">
              <AlertCircle
                className="mt-0.5 h-5 w-5 shrink-0 text-red-600"
                aria-hidden="true"
              />
              <div>
                <p className="text-base font-bold text-red-700">
                  {result.message}
                </p>
                <p className="mt-1 text-sm text-red-700/90">{result.reason}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-100 pt-4 text-xs text-slate-500">
          입력 규칙: 빈칸 불가 · 0 이상의 숫자만 입력 · 할인 금액 ≤ 상품 정가
        </div>
      </section>
    );
  }

  const {
    originalPrice,
    discountAmount,
    freeShippingThreshold,
    effectiveFreeShippingThreshold,
    paymentAmount,
    remainingForFreeShipping,
    isFreeShipping,
    judgment,
    progressPercent,
  } = result;

  return (
    <section
      aria-label="계산 결과"
      aria-live="polite"
      className="flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
    >
      <div>
        <div className="mb-6 flex items-baseline justify-between gap-4 border-b border-slate-100 pb-4">
          <h2 className="text-lg font-semibold tracking-tight text-[#111827]">
            계산 결과
          </h2>
          {hasUnsavedEdits && (
            <span className="text-xs text-slate-400">
              입력값이 변경되었습니다 · 다시 계산하세요
            </span>
          )}
        </div>

        {/* Dominant Focal Anchor: Judgment + Total Payment */}
        <div className="mb-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-medium text-slate-500">총 결제 금액</span>
            <div
              className={`inline-flex items-center gap-1.5 text-sm font-semibold ${
                isFreeShipping ? 'text-[#059669]' : 'text-[#B45309]'
              }`}
            >
              {isFreeShipping ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <Truck className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>{judgment}</span>
            </div>
          </div>

          <p className="mt-2 text-4xl font-bold tracking-tight tabular-nums text-[#111827]">
            {formatWon(paymentAmount)}
          </p>

          {/* Conditional shortfall message: strictly omitted when free shipping is met */}
          {!isFreeShipping && (
            <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50/75 px-4 py-3">
              <p className="text-sm font-semibold tabular-nums text-amber-900">
                {formatWon(remainingForFreeShipping)} 더 구매하면 무료배송
              </p>
            </div>
          )}
        </div>

        {/* Free Shipping Threshold Progress */}
        <div className="mb-6">
          <div className="mb-1.5 flex items-center justify-between text-xs text-slate-500">
            <span>무료 배송 기준 달성률</span>
            <span className="font-medium tabular-nums text-slate-700">
              {progressPercent}%
            </span>
          </div>
          <div
            className="h-2 w-full overflow-hidden rounded-full bg-slate-100"
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="무료 배송 기준 달성률"
          >
            <svg className="block h-full w-full" preserveAspectRatio="none" aria-hidden="true">
              <rect
                x="0"
                y="0"
                width={`${progressPercent}%`}
                height="100%"
                rx="4"
                ry="4"
                className={isFreeShipping ? 'fill-[#059669]' : 'fill-[#D97706]'}
              />
            </svg>
          </div>
        </div>

        {/* Receipt Itemized Breakdown */}
        <dl className="space-y-3 border-t border-slate-100 pt-5 text-sm">
          <div className="flex items-center justify-between">
            <dt className="text-slate-500">상품 정가</dt>
            <dd className="font-medium tabular-nums text-slate-800">
              {formatWon(originalPrice)}
            </dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-slate-500">할인 금액</dt>
            <dd className="font-medium tabular-nums text-slate-800">
              {discountAmount > 0 ? `- ${formatWon(discountAmount)}` : formatWon(0)}
            </dd>
          </div>
          <div className="flex items-center justify-between border-t border-slate-100 pt-3">
            <dt className="font-semibold text-[#111827]">총 결제 금액</dt>
            <dd className="font-bold tabular-nums text-[#111827]">
              {formatWon(paymentAmount)}
            </dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-slate-500">무료 배송 기준</dt>
            <dd className="font-medium tabular-nums text-slate-800">
              {formatWon(freeShippingThreshold)}
            </dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-slate-500">적용 기준 (무료 배송 기준 - 할인 금액)</dt>
            <dd className="font-medium tabular-nums text-slate-800">
              {formatWon(effectiveFreeShippingThreshold)}
            </dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-slate-500">무료 배송까지 남은 금액</dt>
            <dd
              className={`font-semibold tabular-nums ${
                isFreeShipping ? 'text-[#059669]' : 'text-[#B45309]'
              }`}
            >
              {formatWon(remainingForFreeShipping)}
            </dd>
          </div>
          <div className="flex items-center justify-between border-t border-slate-100 pt-3">
            <dt className="text-slate-500">배송 판정</dt>
            <dd
              className={`font-semibold ${
                isFreeShipping ? 'text-[#059669]' : 'text-[#B45309]'
              }`}
            >
              {judgment}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
