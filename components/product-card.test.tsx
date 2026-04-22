import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProductCard } from "@/components/product-card";

describe("ProductCard", () => {
  it("renders name, description, and image alt text", () => {
    render(
      <ProductCard
        product={{
          id: "test",
          name: "Test Product",
          description: "Test description",
          image: "/assets/simple_saver.svg"
        }}
      />
    );

    expect(screen.getByRole("heading", { name: "Test Product" })).toBeInTheDocument();
    expect(screen.getByText("Test description")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Test Product" })).toBeInTheDocument();
  });
});

