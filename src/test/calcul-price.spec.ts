import { test, describe, expect, beforeEach } from "vitest";
import { ProductBuilder } from "../product.js";
import { CalculatePriceUseCase } from "../calculate-price.use-case.js";
import { StubReductionGateway } from "./stub-reduction.gateway.js";
import type { ProductsType } from "../reduction.js";
import { SpyNotificationService } from "./spy-notification.service.js";

describe("CalculatePriceUseCase", () => {

  let reductionGateway: StubReductionGateway;
  let calculatePrice: CalculatePriceUseCase;
  let notificationService: SpyNotificationService;

  beforeEach(() => {
    notificationService = new SpyNotificationService();
    reductionGateway = new StubReductionGateway();
    calculatePrice = new CalculatePriceUseCase(reductionGateway, notificationService);
  });

  test("For one product", async () => {
    //Given
    const product = new ProductBuilder().setName("T-shirt").setPrice(20).build();
    //When
    const totalPrice = await calculatePrice.execute([product]);
    //Then
    expect(totalPrice).toBe(20);
  });

  test("For two products", async () => {
    //Given
    const product1 = new ProductBuilder().setName("T-shirt").setPrice(20).build();
    const product2 = new ProductBuilder().setName("Pull").setPrice(40).build();
    //When
    const totalPrice = await calculatePrice.execute([
      product1,
      product2
    ]);
    //Then
    expect(totalPrice).toBe(60);
  });

  test("For two products with quantity", async () => {
    //Given
    const product1 = new ProductBuilder().setName("T-shirt").setPrice(20).setQuantity(2).build();
    const product2 = new ProductBuilder().setName("Pull").setPrice(40).setQuantity(1).build();
    //When
    const totalPrice = await calculatePrice.execute([
      product1,
      product2
    ]);
    //Then
    expect(totalPrice).toBe(80);
  });

  test("For one product with price reduction", async () => {
    //Given
    const product = new ProductBuilder().setName("T-shirt").setPrice(20).setQuantity(2).build();
    const reduction = {
      type: "FIXED_REDUCTION",
      amount: 10
    };
    reductionGateway.reductions = [reduction];
    //When
    const totalPrice = await calculatePrice.execute([product], ['code10']);
    //Then
    expect(totalPrice).toBe(30);
  });
  
  test("For one product with price reduction with minimum total price of 1", async () => {
    //Given
    const product = new ProductBuilder().setName("T-shirt").setPrice(20).setQuantity(1).build();
    const reduction = {
      type: "FIXED_REDUCTION",
      amount: 20
    };
    reductionGateway.reductions = [reduction];
    //When
    const totalPrice = await calculatePrice.execute([product], ['code20']);
    //Then
    expect(totalPrice).toBe(1);
  });

  test("For one product with percentage reduction", async () => {
    //Given
    const product = new ProductBuilder().setName("T-shirt").setPrice(20).setQuantity(1).build();
    const reduction = {
      type: "PERCENTAGE_REDUCTION",
      amount: 50
    };
    reductionGateway.reductions = [reduction];
    //When
    const totalPrice = await calculatePrice.execute([product], ['code50']);
    //Then
    expect(totalPrice).toBe(10);
  });

  test("For one product bought, one product offered", async () => {
    //Given
    const product = new ProductBuilder().setName("T-shirt").setPrice(20).setQuantity(2).setType("TSHIRT").build();
    const reduction = {
      type: "BOGO",
      productsType: ["TSHIRT"] as ProductsType[]
    };
    reductionGateway.reductions = [reduction];
    //When
    const totalPrice = await calculatePrice.execute([product], ['BOGO']);
    //Then
    expect(totalPrice).toBe(20);
  });

  test("For one product with on Black Friday", async () => {
    //Given
    const product = new ProductBuilder().setName("T-shirt").setPrice(20).setQuantity(1).build();
    const reduction = {
      type: "BLACKFRIDAY",
    };
    reductionGateway.reductions = [reduction];
    //When
    const totalPrice = await calculatePrice.execute([product], ['BLACKFRIDAY'], new Date("2025-11-28T10:00:00"));
    //Then
    expect(totalPrice).toBe(10);
  });

  test("For one product outside Black Friday period", async () => {
    //Given
    const product = new ProductBuilder().setName("T-shirt").setPrice(20).setQuantity(1).build();
    const reduction = {
      type: "BLACKFRIDAY",
    };
    reductionGateway.reductions = [reduction];
    //When
    const totalPrice = await calculatePrice.execute([product], ['BLACKFRIDAY'], new Date("2025-12-28T10:00:00"));
    //Then
    expect(totalPrice).toBe(20);
  });

  test("For two products with percentage reduction applied only on specific product type", async () => {
    //Given
    const product1 = new ProductBuilder().setName("T-shirt").setPrice(20).setQuantity(2).setType("TSHIRT").build();
    const product2 = new ProductBuilder().setName("Pull").setPrice(40).setQuantity(1).setType("PULL").build();
    const reduction = {
      type: "PERCENTAGE_REDUCTION",
      amount: 50,
      productsType: ["PULL"] as ProductsType[]
    };
    reductionGateway.reductions = [reduction];
    //When
    const totalPrice = await calculatePrice.execute([product1, product2], ['code50']);
    //Then
    expect(totalPrice).toBe(60);
  });

  test("For two products with fixed reduction not applied when order is below minimum amount", async () => {
    //Given
    const product1 = new ProductBuilder().setName("T-shirt").setPrice(20).setQuantity(2).setType("TSHIRT").build();
    const product2 = new ProductBuilder().setName("Pull").setPrice(40).setQuantity(1).setType("PULL").build();
    const reduction = {
      type: "FIXED_REDUCTION",
      amount: 20,
      minOrderAmount: 100
    };
    reductionGateway.reductions = [reduction];
    //When
    const totalPrice = await calculatePrice.execute([product1, product2], ['code20']);
    //Then
    expect(totalPrice).toBe(80);
  });

  test("For one product with quantity 4 with two promo codes applied", async () => {
    //Given
    const product = new ProductBuilder().setName("T-shirt").setPrice(20).setQuantity(4).build();
    const reduction1 = {
      type: "BOGO",
    };
    const reduction2 = {
      type: "FIXED_REDUCTION",
      amount: 10,
    };
    reductionGateway.reductions = [reduction1, reduction2];
    //When
    const totalPrice = await calculatePrice.execute([product], ['BOGO', 'code10']);
    //Then
    expect(totalPrice).toBe(30);
  });

  test("For one product reduction sould be applied in order", async () => {
    //Given
    const product = new ProductBuilder().setName("T-shirt").setPrice(20).setQuantity(3).build();
    const reduction1 = {
      type: "FIXED_REDUCTION",
      amount: 10,
    };
    const reduction2 = {
      type: "BOGO",
    };
    reductionGateway.reductions = [reduction1, reduction2];
    //When
    const totalPrice = await calculatePrice.execute([product], ['code10', 'BOGO']);
    //Then
    expect(totalPrice).toBe(30);
  });

  test("A notification is sent after price calculation", async () => {
    //Given
    const product = new ProductBuilder().setName("T-shirt").setPrice(20).setQuantity(1).build();
    //When
    await calculatePrice.execute([product]);
    //Then
    expect(notificationService.finalPrice).toBe(20);
  });

  test("For one product with Black Friday reduction minimum price is 1€", async () => {
  //Given
  const product = new ProductBuilder().setName("T-shirt").setPrice(1).setQuantity(1).build();
  reductionGateway.reductions = [{ type: "BLACKFRIDAY" }];
  //When
  const totalPrice = await calculatePrice.execute([product], ['BLACKFRIDAY'], new Date("2025-11-28T10:00:00"));
  //Then
  expect(totalPrice).toBe(1);
});
});