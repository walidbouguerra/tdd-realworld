import { test, describe, expect } from "vitest";
import { ProductBuilder } from "../product.js";
import { CalculatePriceUseCase } from "../calculate-price.use-case.js";

describe("CalculatePriceUseCase", () => {

  test("For one product", () => {
    //Given
    const  calculatePrice =  new CalculatePriceUseCase();
    const product = new ProductBuilder().setName("T-shirt").setPrice(20).build();
    //When
    const totalPrice = calculatePrice.execute([product]);
    //Then
    expect(totalPrice).toBe(20);
  });

  test("For two products", () => {
    //Given
    const  calculatePrice =  new CalculatePriceUseCase();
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
    const  calculatePrice =  new CalculatePriceUseCase();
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
});