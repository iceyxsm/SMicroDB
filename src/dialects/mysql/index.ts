import type { DialectPlugin, DialectTypeInfo, Schema } from "@core/types";

const MYSQL_TYPES: DialectTypeInfo[] = [
  { name: "INT", category: "numeric", hasLength: true, hasPrecision: false, hasScale: false },
  { name: "BIGINT", category: "numeric", hasLength: true, hasPrecision: false, hasScale: false },
  { name: "SMALLINT", category: "numeric", hasLength: true, hasPrecision: false, hasScale: false },
  { name: "TINYINT", category: "numeric", hasLength: true, hasPrecision: false, hasScale: false },
  { name: "DECIMAL", category: "numeric", hasLength: false, hasPrecision: true, hasScale: true },
  { name: "FLOAT", category: "numeric", hasLength: false, hasPrecision: true, hasScale: true },
  { name: "DOUBLE", category: "numeric", hasLength: false, hasPrecision: true, hasScale: true },
  { name: "VARCHAR", category: "string", hasLength: true, hasPrecision: false, hasScale: false },
  { name: "CHAR", category: "string", hasLength: true, hasPrecision: false, hasScale: false },
  { name: "TEXT", category: "string", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "LONGTEXT", category: "string", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "BOOLEAN", category: "boolean", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "DATE", category: "date", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "DATETIME", category: "date", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "TIMESTAMP", category: "date", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "TIME", category: "date", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "JSON", category: "json", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "BLOB", category: "binary", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "ENUM", category: "other", hasLength: false, hasPrecision: false, hasScale: false },
];

export const mysqlDialect: DialectPlugin = {
  id: "mysql",
  name: "MySQL",
  types: MYSQL_TYPES,

  generateSQL(_schema: Schema): string {
    throw new Error("MySQL SQL generation not yet implemented");
  },

  parseSQL(_sql: string): Schema {
    throw new Error("MySQL SQL parsing not yet implemented");
  },

  getDefaultType(): string {
    return "INT";
  },

  isValidType(type: string): boolean {
    return MYSQL_TYPES.some((t) => t.name === type.toUpperCase());
  },
};
