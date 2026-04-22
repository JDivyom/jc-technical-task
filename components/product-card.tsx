import Image from "next/image";
import React from "react";
import type { Product } from "@/types/catalog";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <article className="product-card">
      <div className="product-card__image-wrapper">
        <Image
          src={product.image}
          alt={product.name}
          width={88}
          height={88}
          className="product-card__image"
        />
      </div>
      <div className="product-card__content">
        <h3>{product.name}</h3>
        <p>{product.description}</p>
      </div>
    </article>
  );
}

