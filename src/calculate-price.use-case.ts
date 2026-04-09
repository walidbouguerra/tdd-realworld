import type { NotificationService } from "./notification.service.js";
import { Product } from "./product.js";
import type { ReductionGateway } from "./reduction.gateway.js";
import type { Reduction } from "./reduction.js";

export class CalculatePriceUseCase {
  private readonly BLACK_FRIDAY_START = new Date("2025-11-28T00:00:00");
  private readonly BLACK_FRIDAY_END = new Date("2025-12-01T23:59:59");
  private readonly REDUCTION_ORDER = ["BOGO", "FIXED_REDUCTION", "PERCENTAGE_REDUCTION", "BLACKFRIDAY"];

  constructor(
    private reductionGateway: ReductionGateway, 
    private notificationService: NotificationService
  ) {}

  async execute(products: Product[], codes?: string[], orderDate?: Date): Promise<number> {
    let totalPrice = this.calculateTotal(products);

    if (codes) {
      const reductions = this.sortReductions(await this.reductionGateway.getReductionByCode(codes));  
      reductions.forEach(reduction => {    
        if (!reduction.minOrderAmount || totalPrice >= reduction.minOrderAmount) {
          totalPrice = this.applyReduction(totalPrice, products, reduction, orderDate);
        }
      });
    }

    this.notificationService.notify(totalPrice);
    return totalPrice;
  }

  private calculateTotal(products: Product[]): number {
    return products.reduce((total, p) => total + p.price * p.quantity, 0);
  }

  private applyReduction(totalPrice: number, products: Product[], reduction: Reduction, orderDate?: Date): number {
    switch (reduction.type) {
      case "BOGO":
        return this.applyBogo(products, reduction);
      case "FIXED_REDUCTION":
        return this.applyFixed(totalPrice, reduction);
      case "PERCENTAGE_REDUCTION":
        return this.applyPercentage(products, reduction);
      case "BLACKFRIDAY":
        return this.applyBlackFriday(totalPrice, orderDate);
      default:
        return totalPrice;
    }
  }

  private applyBogo(products: Product[], reduction: Reduction): number {
    return products.reduce((total, p) => {
      const qty = !reduction.productsType || reduction.productsType.includes(p.type) 
        ? Math.ceil(p.quantity / 2) 
        : p.quantity;
      return total + p.price * qty;
    }, 0);
  }

  private applyFixed(totalPrice: number, reduction: Reduction): number {
    return Math.max(totalPrice - (reduction.amount ?? 0), 1);
  }

  private applyPercentage(products: Product[], reduction: Reduction): number {
    return products.reduce((total, p) => {
      const price = p.price * p.quantity;
      if (!reduction.productsType || reduction.productsType.includes(p.type)) {
        return total + price * (1 - (reduction.amount ?? 0) / 100);
      } else {
        return total + price;
      }
    }, 0);
  }

  private applyBlackFriday(totalPrice: number, orderDate?: Date): number {
    if (orderDate && orderDate >= this.BLACK_FRIDAY_START && orderDate <= this.BLACK_FRIDAY_END) {
      return Math.max(totalPrice * 0.5, 1);
    } else {
      return totalPrice;
    }
  }

  private sortReductions(reductions: Reduction[]): Reduction[] {
  return [...reductions].sort((a, b) => 
    this.REDUCTION_ORDER.indexOf(a.type) - this.REDUCTION_ORDER.indexOf(b.type)
  );
}
}
