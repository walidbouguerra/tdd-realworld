import { Product } from "./product.js";
import type { ReductionGateway } from "./reduction.gateway.js";

export class CalculatePriceUseCase {
  constructor(private reductionGateway: ReductionGateway){}

  async execute(products: Product[], code?: string): Promise<number> {
    let totalPrice = products.reduce((totalPrice, product) => totalPrice + product.price * product.quantity, 0);

    if (code) {
      const reduction = await this.reductionGateway.getReductionByCode(code);

      switch (reduction.type) {
        case "BOGO":
          totalPrice = products.reduce((totalPrice, product) => {
            if (reduction.productsType?.includes(product.type)) {
              return totalPrice + product.price * Math.ceil(product.quantity / 2);
            } else {
              return totalPrice + product.price * product.quantity;
            }
          }, 0)
          break;

        case "FIXED_REDUCTION":
          totalPrice = Math.max(totalPrice - (reduction.amount ?? 0), 1);
          break;

        case "PERCENTAGE_REDUCTION":
          totalPrice *= (1 - (reduction.amount ?? 0) / 100);
          break;

        default:
          break;
      }
    }

    return totalPrice;
  }
}