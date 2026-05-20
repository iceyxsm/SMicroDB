import type { DialectPlugin, DialectTypeInfo, Schema } from "@core/types";

const SQLITE_TYPES: DialectTypeInfo[] = [
  { name: "INTEGER", category: "numeric", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "REAL", category: "numeric", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "TEXT", category: "string", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "BLOB", category: "binary", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "NUMERIC", category: "numeric", hasLength: false, hasPrecision: false, hasScale: false },
];

export const sqliteDialect: DialectPlugin = {
  id: "sqlite",
  name: "SQLite",
  types: SQLITE_TYPES,

  generateSQL(_schema: Schema): string {
    throw new Error("SQLite SQL generation not yet implemented");
  },

  parseSQL(_sql: string): Schema {
    throw new Error("SQLite SQL parsing not yet implemented");
  },

  getDefaultType(): string {
    return "INTEGER";
  },

  isValidType(type: string): boolean {
    return SQLITE_TYPES.some((t) => t.name === type.toUpperCase());
  },
};
