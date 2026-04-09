import type { Reduction } from "./reduction.js";

export interface ReductionGateway {
    getReductionByCode(codes: string[]): Promise<Reduction[]>
}