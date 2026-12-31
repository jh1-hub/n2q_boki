import React, { useEffect, useRef, useState } from 'react';

export function normalizeAmountText(raw: string, allowNegative: boolean): string {
  const normalized = raw.normalize('NFKC').replace(/[−ー△▲]/g, '-');
  return allowNegative
    ? normalized.replace(/[^0-9,-]/g, '')
    : normalized.replace(/[^0-9,]/g, '');
}

interface Props
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    'type' | 'value' | 'onChange'
  > {
  value: string;
  allowNegative?: boolean;
  onValueChange: (normalized: string) => void;
}

/**
 * IME composition-safe numeric input.
 * Keeps the raw preedit string intact while Japanese IME composition is active
 * (preventing dropped/duplicated digits), then normalizes full-width digits,
 * commas, full-width minus, and △/▲ once composition finishes.
 */
export const NormalizedAmountInput: React.FC<Props> = ({
  value,
  allowNegative = false,
  onValueChange,
  onCompositionStart,
  onCompositionEnd,
  onBlur,
  ...rest
}) => {
  const composingRef = useRef(false);
  const [composing, setComposing] = useState(false);
  const [draft, setDraft] = useState(value);
  const lastCommittedRef = useRef(value);

  useEffect(() => {
    if (!composingRef.current) {
      setDraft(value);
      lastCommittedRef.current = value;
    }
  }, [value]);

  const commit = (rawInput: string) => {
    const cleaned = normalizeAmountText(rawInput, allowNegative);
    setDraft(cleaned);
    if (cleaned !== lastCommittedRef.current) {
      lastCommittedRef.current = cleaned;
      onValueChange(cleaned);
    }
  };

  return (
    <input
      {...rest}
      type="text"
      inputMode="numeric"
      value={composing ? draft : value}
      onCompositionStart={(e) => {
        composingRef.current = true;
        setComposing(true);
        setDraft(e.currentTarget.value);
        onCompositionStart?.(e);
      }}
      onCompositionEnd={(e) => {
        composingRef.current = false;
        setComposing(false);
        commit(e.currentTarget.value);
        onCompositionEnd?.(e);
      }}
      onChange={(e) => {
        const next = e.target.value;
        const nativeComposing = Boolean(
          (e.nativeEvent as InputEvent | undefined)?.isComposing
        );
        if (composingRef.current || nativeComposing) {
          setDraft(next);
          return;
        }
        commit(next);
      }}
      onBlur={(e) => {
        if (composingRef.current) {
          composingRef.current = false;
          setComposing(false);
          commit(e.currentTarget.value);
        }
        onBlur?.(e);
      }}
    />
  );
};
