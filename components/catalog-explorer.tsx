"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Category } from "@/types/catalog";

interface CatalogExplorerProps {
  categories: Category[];
}

export function CatalogExplorer({ categories }: CatalogExplorerProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeCategory = categories[activeIndex];
  const [expandedProductId, setExpandedProductId] = useState(
    activeCategory?.products[0]?.id ?? ""
  );

  function moveCategory(direction: "previous" | "next") {
    const nextIndex =
      direction === "previous"
        ? (activeIndex - 1 + categories.length) % categories.length
        : (activeIndex + 1) % categories.length;

    setActiveIndex(nextIndex);
    setExpandedProductId(categories[nextIndex]?.products[0]?.id ?? "");
  }

  if (categories.length === 0) {
    return <p className="p-4 text-center text-lg">No categories configured.</p>;
  }

  return (
    <section className="mx-auto max-w-3xl px-3 py-6 md:px-6" aria-label="Explore accounts">
      <div className="mx-auto mb-5 flex w-full max-w-xl items-center justify-between gap-3">
        <button
          type="button"
          className="flex h-12 w-12 items-center justify-center rounded-full border-4 border-[#15314f] bg-[#345f87] text-2xl font-bold text-white transition hover:bg-[#2b5378] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e72d8]"
          aria-label="Previous category"
          onClick={() => moveCategory("previous")}
        >
          &lt;
        </button>
        <h2 className="m-0 text-center text-[clamp(1.5rem,2.6vw,2.1rem)] font-semibold text-[#15314f]">
          Explore Accounts
        </h2>
        <button
          type="button"
          className="flex h-12 w-12 items-center justify-center rounded-full border-4 border-[#15314f] bg-[#345f87] text-2xl font-bold text-white transition hover:bg-[#2b5378] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e72d8]"
          aria-label="Next category"
          onClick={() => moveCategory("next")}
        >
          &gt;
        </button>
      </div>

      <div className="mx-auto max-w-xl">
        <article
          key={activeCategory.id}
          className="min-h-[560px] rounded-2xl border-2 border-[#2a4d71] bg-[#d9e6f3] p-3 md:p-4"
          aria-current="true"
        >
          <h3 className="w-full rounded-xl border border-[#0f2e4b] bg-[#0f2e4b] px-4 py-4 text-center text-[clamp(1.5rem,2.8vw,2rem)] font-bold text-white">
            {activeCategory.title}
          </h3>

          <p className="mb-3 mt-3 text-[1.03rem] text-[#2c557e]">{activeCategory.description}</p>

          <div className="grid gap-3">
            {activeCategory.products.map((product) => {
              const expanded = expandedProductId === product.id;
              return (
                <div
                  key={product.id}
                  className="overflow-hidden rounded-xl border-2 border-[#9ab1c9] bg-[#edf3fa]"
                >
                  <button
                    type="button"
                    className="flex h-14 w-full cursor-pointer items-center justify-between border-0 bg-transparent px-4 py-3 text-left text-[1.05rem] font-semibold text-[#0f2946] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e72d8]"
                    aria-expanded={expanded}
                    onClick={() =>
                      setExpandedProductId((current) => (current === product.id ? "" : product.id))
                    }
                  >
                    <span>{product.name}</span>
                    <span aria-hidden="true">{expanded ? "\u25B2" : "\u25BC"}</span>
                  </button>

                  {expanded && (
                    <div className="grid grid-cols-[74px_1fr] items-center gap-3 border-t border-[#c7d4e3] bg-[#fbfcfe] p-3">
                      <div className="flex h-[74px] w-[74px] items-center justify-center overflow-hidden rounded-md border border-[#b2c3d7] bg-white">
                        <Image src={product.image} alt={product.name} width={60} height={60} />
                      </div>
                      <p className="m-0 text-[1.02rem] leading-7 text-[#1f3c5f]">
                        {product.description}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </article>
      </div>

      <p className="mx-auto mt-5 max-w-xl text-center text-[1.03rem] text-[#1c2c41]">
        Need to update products without code? Visit{" "}
        <Link href="/admin" className="font-bold underline">
          /admin
        </Link>
        .
      </p>
    </section>
  );
}
