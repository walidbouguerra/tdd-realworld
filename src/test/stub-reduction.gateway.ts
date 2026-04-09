import type { ReductionGateway } from "../reduction.gateway.js";
import type { Reduction } from "../reduction.js";

export class StubReductionGateway implements ReductionGateway {
    public reductions!: Reduction[];

    async getReductionByCode(codes: string[]): Promise<Reduction[]> {
        return this.reductions
    }

}