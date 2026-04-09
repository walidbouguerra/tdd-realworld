import { test, describe, expect, beforeEach } from "vitest";
import { ProductBuilder } from "../product.js";
import { CalculatePriceUseCase } from "../calculate-price.use-case.js";
import { StubReductionGateway } from "./stub-reduction.gateway.js";

describe("CalculatePriceUseCase", () => {

  let calculatePrice: CalculatePriceUseCase;
  let reductionGateway: StubReductionGateway;

  beforeEach(() => {
    calculatePrice = new CalculatePriceUseCase();
    reductionGateway = new StubReductionGateway();
  });

  test("For one product", () => {
    //Given
    const product = new ProductBuilder().setName("T-shirt").setPrice(20).build();
    //When
    const totalPrice = calculatePrice.execute([product]);
    //Then
    expect(totalPrice).toBe(20);
  });

  test("For two products", () => {
    //Given
    const product1 = new ProductBuilder().setName("T-shirt").setPrice(20).build();
    const product2 = new ProductBuilder().setName("Pull").setPrice(40).build();
    //When
    const totalPrice = calculatePrice.execute([
      product1,
      product2
    ]);
    //Then
    expect(totalPrice).toBe(60);
  });

  test("For two products with quantity", () => {
    //Given
    const product1 = new ProductBuilder().setName("T-shirt").setPrice(20).setQuantity(2).build();
    const product2 = new ProductBuilder().setName("Pull").setPrice(40).setQuantity(1).build();
    //When
    const totalPrice = calculatePrice.execute([
      product1,
      product2
    ]);
    //Then
    expect(totalPrice).toBe(80);
  });

  test("For one product with price reduction", () => {
    //Given
    const product = new ProductBuilder().setName("T-shirt").setPrice(20).setQuantity(2).build();
    const reduction = {
      type: "FIXED_REDUCTION",
      amount: 10
    };
    reductionGateway.reduction = reduction;
    //When
    const totalPrice = calculatePrice.execute([product], 'code10');
    //Then
    expect(totalPrice).toBe(30);
  });
});