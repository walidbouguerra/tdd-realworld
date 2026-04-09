import { Product } from "./product.js";
import type { ReductionGateway } from "./reduction.gateway.js";

export class CalculatePriceUseCase {
  private readonly BLACK_FRIDAY_START = new Date("2025-11-28T00:00:00");
  private readonly BLACK_FRIDAY_END = new Date("2025-12-01T23:59:59");
  constructor(private reductionGateway: ReductionGateway){}

  async execute(products: Product[], code?: string, orderDate?: Date): Promise<number> {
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
          totalPrice = products.reduce((totalPrice, product) => {
            if (!reduction.productsType || reduction.productsType.includes(product.type)) {
              return totalPrice + product.price * product.quantity * (1 - (reduction.amount ?? 0) / 100);
            } else {
              return totalPrice + product.price * product.quantity;
            }
          }, 0);
          break;

        case "BLACKFRIDAY":
          if (orderDate && orderDate >= this.BLACK_FRIDAY_START && orderDate <= this.BLACK_FRIDAY_END) {
            totalPrice *= 0.5;
          }
          break;

        default:
          break;
      }
    }

    return totalPrice;
  }
}