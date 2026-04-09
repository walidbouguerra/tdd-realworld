import { Product } from "./product.js";

export class CalculatePriceUseCase {
  execute(products: Product[]): number {
    return products.reduce((totalPrice, product) => (totalPrice + product.price) * product.quantity, 0);
  }
}
