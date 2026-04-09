export class Product {
  constructor(
    public name: string,
    public price: number,
  ) {}
}

export class ProductBuilder {
  private name: string = "product";
  private price: number = 10;

  setName(name: string) {
    this.name = name;
    return this;
  }

  setPrice(price: number) {
    this.price = price;
    return this;
  }

  build(): Product {
    return new Product(this.name, this.price);
  }
}