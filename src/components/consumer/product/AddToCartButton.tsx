// src/components/consumer/product/AddToCartButton.tsx
"use client";

import { ShoppingCart, Check } from "lucide-react";
import { useState } from "react";
import { useCartStore } from "@/hooks/useCartStore";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

interface AddToCartButtonProps {
  productId: string;
  variantId?: string;
  quantity?: number;
  className?: string;
  label?: string;
}

export function AddToCartButton({
  productId,
  variantId,
  quantity = 1,
  className,
  label = "Add to Cart",
}: AddToCartButtonProps) {
  const [added, setAdded] = useState(false);
  const addItem = useCartStore((s) => s.addItem);

  const handleAdd = () => {
    addItem({ productId, variantId, quantity });
    setAdded(true);
    toast.success("Added to cart!");
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <button
      onClick={handleAdd}
      className={cn(
        "flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
        added
          ? "bg-green-600 text-white"
          : "bg-primary-600 text-white hover:bg-primary-700 active:scale-95",
        className
      )}
    >
      {added ? (
        <>
          <Check size={16} />
          Added!
        </>
      ) : (
        <>
          <ShoppingCart size={16} />
          {label}
        </>
      )}
    </button>
  );
}
