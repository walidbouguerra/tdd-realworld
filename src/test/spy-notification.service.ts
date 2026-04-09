import type { NotificationService } from "../notification.service.js";

export class SpyNotificationService implements NotificationService {
  public finalPrice?: number;

  notify(price: number): void {
    this.finalPrice = price;
  }
}
