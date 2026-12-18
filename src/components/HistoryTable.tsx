import { Trash2 } from 'lucide-react';
import { CalculationSuccess, formatWon } from '../utils/calculator';

interface HistoryTableProps {
  items: CalculationSuccess[];
  onSelect: (item: CalculationSuccess) => void;
  onClear: () => void;
}

export function HistoryTable({ items, onSelect, onClear }: HistoryTableProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="최근 계산 내역"
      className="mt-8 rounded-xl border border-slate-200 bg-white"
    >
      <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-6 py-4">
        <div className="flex items-baseline gap-2.5">
          <h2 className="text-base font-semibold tracking-tight text-[#111827]">
            최근 계산 내역
          </h2>
          <span className="text-xs tabular-nums text-slate-400">
            {items.length}건 · 클릭하여 다시 불러오기
          </span>
        </div>
        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors duration-150 hover:text-red-600 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>내역 삭제</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-xs font-medium text-slate-500">
              <th className="px-6 py-3 font-medium">상품 정가</th>
              <th className="px-4 py-3 text-right font-medium">할인 금액</th>
              <th className="px-4 py-3 text-right font-medium">총 결제 금액</th>
              <th className="px-4 py-3 text-right font-medium">무료 배송 기준</th>
              <th className="px-4 py-3 text-right font-medium">남은 금액</th>
              <th className="px-6 py-3 text-right font-medium">판정</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((item) => (
              <tr
                key={item.id}
                onClick={() => onSelect(item)}
                className="transition-colors duration-150 hover:bg-slate-50/90 cursor-pointer"
              >
                <td className="px-6 py-3 tabular-nums text-slate-700">
                  {formatWon(item.originalPrice)}
                </td>
                <td className="px-4 py-3 text-right tabular-nums text-slate-500">
                  {item.discountAmount > 0
                    ? `- ${formatWon(item.discountAmount)}`
                    : formatWon(0)}
                </td>
                <td className="px-4 py-3 text-right font-semibold tabular-nums text-[#111827]">
                  {formatWon(item.paymentAmount)}
                </td>
                <td className="px-4 py-3 text-right tabular-nums text-slate-600">
                  {formatWon(item.freeShippingThreshold)}
                </td>
                <td className="px-4 py-3 text-right tabular-nums text-slate-700">
                  {formatWon(item.remainingForFreeShipping)}
                </td>
                <td
                  className={`px-6 py-3 text-right font-semibold whitespace-nowrap ${
                    item.isFreeShipping ? 'text-[#059669]' : 'text-[#B45309]'
                  }`}
                >
                  {item.judgment}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
