export class Product {
  constructor(
    public name: string,
    public price: number,
    public quantity: number
  ) {}
}

export class ProductBuilder {
  private name: string = "product";
  private price: number = 10;
  private quantity: number = 1;

  setName(name: string) {
    this.name = name;
    return this;
  }

  setPrice(price: number) {
    this.price = price;
    return this;
  }

  setQuantity(quantity: number) {
    this.quantity = quantity;
    return this;
  }

  build(): Product {
    return new Product(this.name, this.price, this.quantity);
  }
}