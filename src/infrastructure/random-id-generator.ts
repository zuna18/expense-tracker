import { randomUUID } from "node:crypto";
import { IdGenerator } from "../application";

export class RandomIdGenerator implements IdGenerator {
  next(): string {
    return randomUUID().slice(0, 8);
  }
}
