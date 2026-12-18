export interface CalculationInput {
  originalPrice: string;
  discountAmount: string;
  freeShippingThreshold: string;
}

export interface CalculationSuccess {
  ok: true;
  id: string;
  calculatedAt: string;
  originalPrice: number;
  discountAmount: number;
  freeShippingThreshold: number;
  effectiveFreeShippingThreshold: number;
  paymentAmount: number;
  remainingForFreeShipping: number;
  isFreeShipping: boolean;
  judgment: '무료 배송' | '배송비 부과';
  progressPercent: number;
}

export interface CalculationError {
  ok: false;
  message: '값을 확인해주세요';
  reason: string;
  invalidFields: Array<'originalPrice' | 'discountAmount' | 'freeShippingThreshold'>;
}

export type CalculationResult = CalculationSuccess | CalculationError;

const NUMERIC_PATTERN = /^-?\d+(\.\d+)?$/;

function parseAmount(raw: string): number | null {
  const normalized = raw.replace(/,/g, '').trim();
  if (normalized === '' || !NUMERIC_PATTERN.test(normalized)) {
    return null;
  }
  const value = Number(normalized);
  if (!Number.isFinite(value)) {
    return null;
  }
  return value;
}

export function formatWon(amount: number): string {
  return `${amount.toLocaleString('ko-KR')}원`;
}

export function formatInputNumber(raw: string): string {
  const cleaned = raw.replace(/,/g, '').trim();
  if (cleaned === '' || cleaned === '-') {
    return cleaned;
  }
  const isNegative = cleaned.startsWith('-');
  const unsigned = isNegative ? cleaned.slice(1) : cleaned;
  if (!/^\d*$/.test(unsigned)) {
    return raw;
  }
  if (unsigned === '') {
    return isNegative ? '-' : '';
  }
  const formatted = Number(unsigned).toLocaleString('ko-KR');
  return isNegative ? `-${formatted}` : formatted;
}

export function calculateShippingAndPayment(input: CalculationInput): CalculationResult {
  const original = parseAmount(input.originalPrice);
  const discount = parseAmount(input.discountAmount);
  const threshold = parseAmount(input.freeShippingThreshold);

  const emptyOrInvalidFields: Array<'originalPrice' | 'discountAmount' | 'freeShippingThreshold'> = [];
  if (original === null) emptyOrInvalidFields.push('originalPrice');
  if (discount === null) emptyOrInvalidFields.push('discountAmount');
  if (threshold === null) emptyOrInvalidFields.push('freeShippingThreshold');

  if (emptyOrInvalidFields.length > 0) {
    return {
      ok: false,
      message: '값을 확인해주세요',
      reason: '모든 입력칸에 올바른 숫자를 입력해주세요.',
      invalidFields: emptyOrInvalidFields,
    };
  }

  const negativeFields: Array<'originalPrice' | 'discountAmount' | 'freeShippingThreshold'> = [];
  if (original! < 0) negativeFields.push('originalPrice');
  if (discount! < 0) negativeFields.push('discountAmount');
  if (threshold! < 0) negativeFields.push('freeShippingThreshold');

  if (negativeFields.length > 0) {
    return {
      ok: false,
      message: '값을 확인해주세요',
      reason: '음수는 입력할 수 없습니다. 0 이상의 금액을 입력해주세요.',
      invalidFields: negativeFields,
    };
  }

  if (discount! > original!) {
    return {
      ok: false,
      message: '값을 확인해주세요',
      reason: '할인 금액은 상품 정가보다 클 수 없습니다.',
      invalidFields: ['discountAmount'],
    };
  }

  const paymentAmount = original! - discount!;
  const rawEffectiveThreshold = threshold! - discount!;
  const effectiveFreeShippingThreshold = Math.max(0, rawEffectiveThreshold);
  const isFreeShipping = paymentAmount >= rawEffectiveThreshold;
  const remainingForFreeShipping = isFreeShipping
    ? 0
    : effectiveFreeShippingThreshold - paymentAmount;
  const judgment = isFreeShipping ? '무료 배송' : '배송비 부과';

  let progressPercent = 100;
  if (effectiveFreeShippingThreshold > 0) {
    progressPercent = Math.min(
      100,
      Math.max(0, Math.round((paymentAmount / effectiveFreeShippingThreshold) * 100)),
    );
  }

  return {
    ok: true,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    calculatedAt: new Date().toLocaleTimeString('ko-KR', {
      hour: '2-digit',
      minute: '2-digit',
    }),
    originalPrice: original!,
    discountAmount: discount!,
    freeShippingThreshold: threshold!,
    effectiveFreeShippingThreshold,
    paymentAmount,
    remainingForFreeShipping,
    isFreeShipping,
    judgment,
    progressPercent,
  };
}
