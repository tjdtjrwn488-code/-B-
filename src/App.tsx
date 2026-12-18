import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  RotateCcw,
  ShoppingBag,
  Truck,
} from 'lucide-react';

type JudgmentStatus = '무료배송' | '추가 구매 안내' | '배송비 부과';

interface CalculationSuccess {
  kind: 'success';
  originalPrice: number;
  discountAmount: number;
  freeShippingThreshold: number;
  paymentAmount: number;
  status: JudgmentStatus;
  shortfall: number;
}

interface CalculationError {
  kind: 'error';
  message: '값을 확인해 주세요';
  detail: string;
}

type CalculationResult = CalculationSuccess | CalculationError | null;

const formatWon = (value: number): string => `${value.toLocaleString('ko-KR')}원`;

export default function App() {
  const [originalPriceInput, setOriginalPriceInput] = useState<string>('');
  const [discountAmountInput, setDiscountAmountInput] = useState<string>('');
  const [thresholdInput, setThresholdInput] = useState<string>('');
  const [result, setResult] = useState<CalculationResult>(null);

  const handleCalculate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const rawPrice = originalPriceInput.trim();
    const rawDiscount = discountAmountInput.trim();
    const rawThreshold = thresholdInput.trim();

    if (rawPrice === '' || rawDiscount === '' || rawThreshold === '') {
      setResult({
        kind: 'error',
        message: '값을 확인해 주세요',
        detail: '빈칸이 있습니다. 세 항목을 모두 입력해 주세요.',
      });
      return;
    }

    const originalPrice = Number(rawPrice);
    const discountAmount = Number(rawDiscount);
    const freeShippingThreshold = Number(rawThreshold);

    if (
      !Number.isFinite(originalPrice) ||
      !Number.isFinite(discountAmount) ||
      !Number.isFinite(freeShippingThreshold)
    ) {
      setResult({
        kind: 'error',
        message: '값을 확인해 주세요',
        detail: '올바른 숫자를 입력해 주세요.',
      });
      return;
    }

    if (originalPrice < 0 || discountAmount < 0 || freeShippingThreshold < 0) {
      setResult({
        kind: 'error',
        message: '값을 확인해 주세요',
        detail: '음수는 입력할 수 없습니다. 0 이상의 금액을 입력해 주세요.',
      });
      return;
    }

    if (discountAmount > originalPrice) {
      setResult({
        kind: 'error',
        message: '값을 확인해 주세요',
        detail: '할인금액은 상품 정가보다 클 수 없습니다.',
      });
      return;
    }

    const paymentAmount = originalPrice - discountAmount;
    let status: JudgmentStatus;

    if (paymentAmount >= freeShippingThreshold) {
      status = '무료배송';
    } else if (paymentAmount >= freeShippingThreshold - 5000) {
      status = '추가 구매 안내';
    } else {
      status = '배송비 부과';
    }

    const shortfall =
      status === '무료배송' ? 0 : freeShippingThreshold - paymentAmount;

    setResult({
      kind: 'success',
      originalPrice,
      discountAmount,
      freeShippingThreshold,
      paymentAmount,
      status,
      shortfall,
    });
  };

  const handleReset = () => {
    setOriginalPriceInput('');
    setDiscountAmountInput('');
    setThresholdInput('');
    setResult(null);
  };

  const getProgressPercent = (res: CalculationSuccess): number => {
    if (res.freeShippingThreshold <= 0) {
      return 100;
    }
    const ratio = (res.paymentAmount / res.freeShippingThreshold) * 100;
    return Math.max(0, Math.min(100, ratio));
  };

  const renderStatusMeta = (status: JudgmentStatus) => {
    switch (status) {
      case '무료배송':
        return {
          icon: <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" aria-hidden="true" />,
          textClass: 'text-emerald-700',
          barClass: 'bg-emerald-600',
          surfaceClass: 'bg-emerald-50/70',
          description: '무료 배송 기준 금액을 충족했습니다.',
        };
      case '추가 구매 안내':
        return {
          icon: <ShoppingBag className="h-5 w-5 text-amber-600 shrink-0" aria-hidden="true" />,
          textClass: 'text-amber-700',
          barClass: 'bg-amber-500',
          surfaceClass: 'bg-amber-50/70',
          description: '무료 배송 기준까지 5,000원 이내로 남았습니다.',
        };
      case '배송비 부과':
        return {
          icon: <Truck className="h-5 w-5 text-rose-600 shrink-0" aria-hidden="true" />,
          textClass: 'text-rose-700',
          barClass: 'bg-rose-600',
          surfaceClass: 'bg-rose-50/70',
          description: '무료 배송 기준에 미달하여 배송비가 부과됩니다.',
        };
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Title Bar */}
      <header className="w-full bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-6">
          <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 truncate">
            무료 배송*결제 금액 계산기 (B형)
          </h1>
          <span className="text-sm font-medium text-slate-600 whitespace-nowrap shrink-0">
            제작자: 성석주
          </span>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Column: Input Form */}
          <section
            aria-label="금액 입력"
            className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between"
          >
            <div>
              <div className="pb-5 border-b border-slate-100">
                <h2 className="text-lg font-semibold text-slate-900">
                  결제 조건 입력
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  상품 정가, 할인금액, 무료 배송 기준 금액을 입력해 주세요.
                </p>
              </div>

              <form onSubmit={handleCalculate} noValidate className="mt-6 space-y-5">
                <div>
                  <label
                    htmlFor="original-price"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    상품 정가
                  </label>
                  <div className="relative">
                    <input
                      id="original-price"
                      type="number"
                      inputMode="numeric"
                      step="any"
                      placeholder="예: 35000"
                      value={originalPriceInput}
                      onChange={(e) => setOriginalPriceInput(e.target.value)}
                      className="w-full min-h-[44px] rounded-lg border border-slate-300 bg-white pl-3.5 pr-10 py-2.5 text-base font-mono tabular-nums text-slate-900 placeholder:text-slate-400 placeholder:font-sans focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-colors"
                    />
                    <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-sm font-medium text-slate-500">
                      원
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="discount-amount"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    할인금액
                  </label>
                  <div className="relative">
                    <input
                      id="discount-amount"
                      type="number"
                      inputMode="numeric"
                      step="any"
                      placeholder="예: 5000"
                      value={discountAmountInput}
                      onChange={(e) => setDiscountAmountInput(e.target.value)}
                      className="w-full min-h-[44px] rounded-lg border border-slate-300 bg-white pl-3.5 pr-10 py-2.5 text-base font-mono tabular-nums text-slate-900 placeholder:text-slate-400 placeholder:font-sans focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-colors"
                    />
                    <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-sm font-medium text-slate-500">
                      원
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="free-shipping-threshold"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    무료 배송 기준
                  </label>
                  <div className="relative">
                    <input
                      id="free-shipping-threshold"
                      type="number"
                      inputMode="numeric"
                      step="any"
                      placeholder="예: 30000"
                      value={thresholdInput}
                      onChange={(e) => setThresholdInput(e.target.value)}
                      className="w-full min-h-[44px] rounded-lg border border-slate-300 bg-white pl-3.5 pr-10 py-2.5 text-base font-mono tabular-nums text-slate-900 placeholder:text-slate-400 placeholder:font-sans focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-colors"
                    />
                    <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-sm font-medium text-slate-500">
                      원
                    </span>
                  </div>
                </div>

                <div className="pt-2 flex items-center gap-3">
                  <button
                    type="submit"
                    className="flex-1 min-h-[46px] px-5 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 active:bg-blue-900 text-white text-sm sm:text-base font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 cursor-pointer"
                  >
                    계산하기
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    aria-label="입력값 초기화"
                    className="min-h-[46px] px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4 text-slate-500" aria-hidden="true" />
                    <span>초기화</span>
                  </button>
                </div>
              </form>
            </div>
          </section>

          {/* Right Column: Result Display */}
          <section
            aria-label="계산 결과"
            aria-live="polite"
            className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between"
          >
            <div>
              <div className="pb-5 border-b border-slate-100">
                <h2 className="text-lg font-semibold text-slate-900">
                  계산 결과 및 판정
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  결제 금액과 무료배송 판정 결과가 함께 표시됩니다.
                </p>
              </div>

              {/* Empty Initial State */}
              {result === null && (
                <div className="py-12 text-center">
                  <p className="text-base font-medium text-slate-700">
                    왼쪽 입력칸에 금액을 입력한 뒤
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    <span className="font-semibold text-slate-700">계산하기</span> 버튼을 누르면 결과가 표시됩니다.
                  </p>
                </div>
              )}

              {/* Validation Error State */}
              {result?.kind === 'error' && (
                <div
                  role="alert"
                  className="mt-6 rounded-lg bg-rose-50/80 p-5 flex items-start gap-3.5"
                >
                  <AlertCircle className="h-5 w-5 text-rose-600 mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-base font-semibold text-rose-800">
                      {result.message}
                    </p>
                    <p className="mt-1 text-sm text-rose-700">
                      {result.detail}
                    </p>
                  </div>
                </div>
              )}

              {/* Calculation Success State */}
              {result?.kind === 'success' && (() => {
                const meta = renderStatusMeta(result.status);
                const progress = getProgressPercent(result);

                return (
                  <div className="mt-6 space-y-6">
                    {/* Payment Amount */}
                    <div>
                      <div className="flex items-baseline justify-between gap-4">
                        <span className="text-sm font-medium text-slate-500">
                          결제 금액
                        </span>
                        <span className="text-xs font-mono tabular-nums text-slate-500">
                          {formatWon(result.originalPrice)} − {formatWon(result.discountAmount)}
                        </span>
                      </div>
                      <p className="mt-1.5 text-3xl sm:text-4xl font-bold font-mono tabular-nums tracking-tight text-slate-900">
                        {formatWon(result.paymentAmount)}
                      </p>
                    </div>

                    {/* Hairline Divider */}
                    <div className="border-t border-slate-100" />

                    {/* Judgment Status */}
                    <div>
                      <span className="block text-sm font-medium text-slate-500 mb-2">
                        판정
                      </span>
                      <div className={`rounded-lg p-4 ${meta.surfaceClass}`}>
                        <div className="flex items-center gap-2.5">
                          {meta.icon}
                          <span className={`text-lg font-bold ${meta.textClass}`}>
                            {result.status}
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm text-slate-700">
                          {meta.description}
                        </p>

                        {/* Shortfall notice: shown ONLY when NOT 무료배송 */}
                        {result.status !== '무료배송' && (
                          <p className="mt-3 pt-3 border-t border-slate-200/70 text-sm font-semibold text-slate-900 tabular-nums">
                            {formatWon(result.shortfall)} 더 구매하면 무료배송
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Threshold Progress Bar */}
                    <div>
                      <div className="flex items-center justify-between text-xs text-slate-500 mb-2 tabular-nums">
                        <span>결제 금액 기준 진행률</span>
                        <span className="font-mono font-medium text-slate-700">
                          {formatWon(result.paymentAmount)} / {formatWon(result.freeShippingThreshold)}
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full w-full origin-left rounded-full transition-transform duration-200 ${meta.barClass}`}
                          style={{ transform: `scaleX(${progress / 100})` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Concise Rule Reference */}
            <div className="mt-8 pt-5 border-t border-slate-100">
              <h3 className="text-xs font-semibold text-slate-500 mb-3">
                판정 기준 안내
              </h3>
              <dl className="space-y-2 text-xs text-slate-600">
                <div className="flex items-center justify-between gap-4">
                  <dt className="font-medium text-emerald-700">무료배송</dt>
                  <dd className="font-mono tabular-nums text-slate-600">
                    결제 금액 ≥ 무료 배송 기준
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="font-medium text-amber-700">추가 구매 안내</dt>
                  <dd className="font-mono tabular-nums text-slate-600">
                    기준 − 5,000원 ≤ 결제 금액 &lt; 기준
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="font-medium text-rose-700">배송비 부과</dt>
                  <dd className="font-mono tabular-nums text-slate-600">
                    결제 금액 &lt; 기준 − 5,000원
                  </dd>
                </div>
              </dl>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
