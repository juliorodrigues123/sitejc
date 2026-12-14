import React, { useEffect, useRef, useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { useSite } from '../context/SiteContext.tsx';

interface AddToCartButtonProps {
  serviceId: string;
  title: string;
  price?: string;
  className?: string;
}

/**
 * Botão "Adicionar" do cardápio: inclui o item no carrinho de pedido.
 * Só renderiza quando o item tem preço fixo cadastrado.
 */
export function AddToCartButton({ serviceId, title, price, className = '' }: AddToCartButtonProps) {
  const { addToCart } = useSite();
  const [added, setAdded] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  if (!price?.trim()) return null;

  const handleAdd = () => {
    addToCart({ serviceId, title, price: price.trim() });
    setAdded(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setAdded(false), 1600);
  };

  return (
    <button
      type="button"
      onClick={handleAdd}
      aria-label={`Adicionar ${title} ao pedido`}
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-4 py-2 text-xs font-bold uppercase tracking-wide transition-colors ${
        added
          ? 'border-green-600 bg-green-50 text-green-700'
          : 'border-[#14110F]/25 text-[#14110F] hover:border-[#C1121F] hover:text-[#C1121F]'
      } ${className}`}
    >
      {added ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
      {added ? 'Adicionado' : 'Adicionar'}
    </button>
  );
}
