import { CatalogExplorer } from "@/components/catalog-explorer";
import { getCatalog } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const catalog = await getCatalog();

  return (
    <main className="mx-auto my-3 h-[calc(100vh-1.5rem)] w-[calc(100vw-1.5rem)] overflow-y-scroll [scrollbar-gutter:stable] rounded-2xl bg-[#bdbdbf] px-2 pb-8 pt-2">
      <header className="rounded-2xl border-[8px] border-[#4e4e50] bg-[#7a7a7d] px-4 py-7 text-center">
        <h1 className="m-0 text-[clamp(2rem,3vw,2.6rem)] font-medium tracking-[0.02em] text-[#f4f4f4]">
          Moneybox
        </h1>
      </header>
      <CatalogExplorer categories={catalog.categories} />
    </main>
  );
}
