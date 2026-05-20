import type { DatabaseDialect, Schema } from "./schema";

export interface DialectTypeInfo {
  name: string;
  category: "numeric" | "string" | "date" | "boolean" | "binary" | "json" | "spatial" | "other";
  hasLength: boolean;
  hasPrecision: boolean;
  hasScale: boolean;
}

export interface DialectPlugin {
  id: DatabaseDialect;
  name: string;
  types: DialectTypeInfo[];
  generateSQL(schema: Schema): string;
  parseSQL(sql: string): Schema;
  getDefaultType(): string;
  isValidType(type: string): boolean;
}
