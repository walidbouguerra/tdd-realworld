import { Product } from "./product.js";

export class CalculatePriceUseCase {
  execute(product: Product): number {
    return product.price;
  }
}
