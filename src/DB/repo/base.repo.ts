
import type { Model, QueryFilter } from "mongoose";

export class BaseRepo<T, TVirtuals = { id: string }> {
    constructor(
        protected readonly model: Model<T, {}, {}, TVirtuals>
    ) {}

    async create(data: Partial<T>) {
        return await this.model.create(data);
    }

    async findOne(filter: QueryFilter<T>) {
        return await this.model.findOne(filter);
    }
}
