"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ConverterWidget } from "@/components/features/ConverterWidget";
import { hasPairPage, pairPath } from "@/lib/pairs";

/**
 * The converter on a pair page, set to that pair. Picking another pair that has its own page goes to
 * that page; any other pair converts in place.
 */
export function PairConverter({
  from: pageFrom,
  to: pageTo,
  initial,
}: {
  from: string;
  to: string;
  initial: { rate: number; timestamp: number } | null;
}) {
  const router = useRouter();
  const [pair, setPair] = useState({ from: pageFrom, to: pageTo });
  const [amount, setAmount] = useState("1");

  const choose = (from: string, to: string) => {
    if (hasPairPage(from, to) && !(from === pageFrom && to === pageTo)) {
      router.push(pairPath(from, to));
      return;
    }
    setPair({ from, to });
  };

  return (
    <ConverterWidget
      from={pair.from}
      to={pair.to}
      amount={amount}
      onAmountChange={setAmount}
      onFromChange={(code) => choose(code, pair.to)}
      onToChange={(code) => choose(pair.from, code)}
      onSwap={() => choose(pair.to, pair.from)}
      initial={pair.from === pageFrom && pair.to === pageTo ? initial : null}
    />
  );
}
