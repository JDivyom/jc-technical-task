import Link from "next/link";
import { AdminCatalogEditor } from "@/components/admin-catalog-editor";
import { getCatalog } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const catalog = await getCatalog();

  return (
    <main className="mx-auto my-3 h-[calc(100vh-1.5rem)] w-[calc(100vw-1.5rem)] overflow-y-auto space-y-4 rounded-xl border border-[#c9d6e3] bg-[#f8f5ee] p-4">
      <header className="rounded-lg bg-[#0f2e4b] p-4 text-white">
        <h1 className="m-0 text-3xl font-bold">Moneybox Admin</h1>
        <p className="mb-0 mt-1 text-sm text-[#d6e5f3]">
          Update categories and products, then save.
        </p>
      </header>

      <p className="m-0 text-sm text-[#1f3d5c]">
        <Link className="font-semibold underline" href="/">
          Back to product page
        </Link>
      </p>

      <AdminCatalogEditor initialCatalog={catalog} />

      <p className="m-0 pb-1 pt-2 text-center text-sm text-[#1f3d5c]">
        <Link className="font-semibold underline" href="/">
          Back to product page
        </Link>
      </p>
    </main>
  );
}
