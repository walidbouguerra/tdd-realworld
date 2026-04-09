import { test, describe, expect } from "vitest";
import { ProductBuilder } from "../product.js";
import { CalculatePriceUseCase } from "../calculate-price.use-case.js";

describe("CalculatePriceUseCase", () => {

  test("For one product", () => {
    //Given
    const  calculatePrice =  new CalculatePriceUseCase();
    const product = new ProductBuilder().setName("T-shirt").setPrice(20).build();
    //When
    const totalPrice = calculatePrice.execute(product);
    //Then
    expect(totalPrice).toBe(20);
  });
});