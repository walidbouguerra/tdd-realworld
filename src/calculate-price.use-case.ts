import { Product } from "./product.js";
import type { ReductionGateway } from "./reduction.gateway.js";

export class CalculatePriceUseCase {
  constructor(private reductionGateway: ReductionGateway){}

  async execute(products: Product[], code?: string): Promise<number> {
    let totalPrice = products.reduce((totalPrice, product) => totalPrice + product.price * product.quantity, 0);

    if (code) {
      const reduction = await this.reductionGateway.getReductionByCode(code);

      switch (reduction.type) {
        case "FIXED_REDUCTION":
          totalPrice = Math.max(totalPrice - reduction.amount, 1);
          break;
          
        case "PERCENTAGE_REDUCTION":
          totalPrice *= (1 - reduction.amount / 100);
          break;
      
        default:
          break;
      }
    }

    return totalPrice;
  }
}