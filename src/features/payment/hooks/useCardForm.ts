import { useCallback, useState } from "react";
import { CardDetails, EMPTY_CARD } from "../types";

export function useCardForm() {
  const [card, setCard] = useState<CardDetails>(EMPTY_CARD);
  const [cardErrors, setCardErrors] = useState<Record<string, string>>({});

  const updateCard = useCallback((field: keyof CardDetails, value: string) => {
    setCard((prev) => ({ ...prev, [field]: value }));
    setCardErrors((prev) => (prev[field] ? { ...prev, [field]: "" } : prev));
  }, []);

  const validateCard = useCallback((): boolean => {
    const next: Record<string, string> = {};

    if (!card.holderName.trim()) {
      next.holderName = "Cardholder name is required";
    }

    const digits = card.number.replace(/\s/g, "");
    if (!digits) {
      next.number = "Card number is required";
    } else if (!/^\d{16}$/.test(digits)) {
      next.number = "Enter a valid 16-digit card number";
    }

    if (!card.expiry.trim()) {
      next.expiry = "Expiry is required";
    } else if (!/^\d{2}\/\d{2}$/.test(card.expiry.trim())) {
      next.expiry = "Use MM/YY format";
    }

    if (!card.cvv.trim()) {
      next.cvv = "CVV is required";
    } else if (!/^\d{3,4}$/.test(card.cvv.trim())) {
      next.cvv = "Enter a valid CVV";
    }

    setCardErrors(next);
    return Object.keys(next).length === 0;
  }, [card]);

  const resetCard = useCallback(() => {
    setCard(EMPTY_CARD);
    setCardErrors({});
  }, []);

  return {
    card,
    cardErrors,
    updateCard,
    validateCard,
    resetCard,
  };
}
