import type { ReductionGateway } from "../reduction.gateway.js";
import type { Reduction } from "../reduction.js";

export class StubReductionGateway implements ReductionGateway {
    public reduction!: Reduction;

    async getReductionByCode(code: string): Promise<Reduction> {
        return this.reduction
    }

}