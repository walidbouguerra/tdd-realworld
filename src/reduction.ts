export type ProductsType = "TSHIRT" | "PULL";

export type Reduction = {
    type: string;
    amount?: number;
    productsType?: ProductsType[],
    minOrderAmount? : number
}