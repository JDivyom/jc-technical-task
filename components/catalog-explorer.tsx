"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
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

  const leftIndex = useMemo(
    () => (activeIndex - 1 + categories.length) % categories.length,
    [activeIndex, categories.length]
  );
  const rightIndex = useMemo(
    () => (activeIndex + 1) % categories.length,
    [activeIndex, categories.length]
  );

  function moveCategory(direction: "previous" | "next") {
    const nextIndex = direction === "previous" ? leftIndex : rightIndex;
    setActiveIndex(nextIndex);
    setExpandedProductId(categories[nextIndex]?.products[0]?.id ?? "");
  }

  if (categories.length === 0) {
    return <p className="p-4 text-center text-lg">No categories configured.</p>;
  }

  return (
    <section className="w-full px-2 py-6 md:px-4" aria-label="Explore accounts">
      <div className="mx-auto mb-8 flex w-full max-w-xl items-center justify-between">
        <button
          type="button"
          className="flex h-12 w-12 items-center justify-center rounded-full border-4 border-[#15314f] bg-[#345f87] text-2xl font-bold text-white transition hover:bg-[#2b5378]"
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
          className="flex h-12 w-12 items-center justify-center rounded-full border-4 border-[#15314f] bg-[#345f87] text-2xl font-bold text-white transition hover:bg-[#2b5378]"
          aria-label="Next category"
          onClick={() => moveCategory("next")}
        >
          &gt;
        </button>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[1fr_1.2fr_1fr]">
        <article className="hidden rounded-xl border-[6px] border-transparent lg:block">
          <button
            type="button"
            onClick={() => {
              setActiveIndex(leftIndex);
              setExpandedProductId(categories[leftIndex]?.products[0]?.id ?? "");
            }}
            className="w-full rounded-xl border-2 border-[#2a4d71] bg-[#d9e6f3] px-4 py-8 text-center text-3xl font-bold text-[#0f2e4b]"
          >
            {categories[leftIndex].title}
          </button>
        </article>

        <article className="rounded-xl border-2 border-[#2a4d71] bg-[#d9e6f3] p-3 md:p-4">
          <h3 className="m-0 rounded-xl border border-[#0f2e4b] bg-[#0f2e4b] px-4 py-4 text-center text-[clamp(1.6rem,2.8vw,2.2rem)] font-bold text-white">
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
                    className="flex h-14 w-full items-center justify-between border-0 bg-transparent px-4 text-left text-[1.2rem] font-semibold text-[#0f2946]"
                    aria-expanded={expanded}
                    onClick={() =>
                      setExpandedProductId((current) => (current === product.id ? "" : product.id))
                    }
                  >
                    <span>{product.name}</span>
                    <span aria-hidden="true">{expanded ? "\u25B2" : "\u25BC"}</span>
                  </button>

                  {expanded && (
                    <div className="grid grid-cols-[84px_1fr] items-center gap-3 border-t border-[#c7d4e3] bg-[#fbfcfe] p-3">
                      <div className="flex h-[74px] w-[74px] items-center justify-center rounded-md border border-[#b2c3d7] bg-white">
                        <Image src={product.image} alt={product.name} width={58} height={58} />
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

        <article className="hidden rounded-xl border-[6px] border-transparent lg:block">
          <button
            type="button"
            onClick={() => {
              setActiveIndex(rightIndex);
              setExpandedProductId(categories[rightIndex]?.products[0]?.id ?? "");
            }}
            className="w-full rounded-xl border-2 border-[#2a4d71] bg-[#d9e6f3] px-4 py-8 text-center text-3xl font-bold text-[#0f2e4b]"
          >
            {categories[rightIndex].title}
          </button>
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
