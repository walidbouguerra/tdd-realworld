import type { Reduction } from "./reduction.js";

export interface ReductionGateway {
    getReductionByCode(code: string): Promise<Reduction>
}