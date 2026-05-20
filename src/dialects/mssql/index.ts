import type { DialectPlugin, DialectTypeInfo, Schema } from "@core/types";

const MSSQL_TYPES: DialectTypeInfo[] = [
  { name: "INT", category: "numeric", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "BIGINT", category: "numeric", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "SMALLINT", category: "numeric", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "TINYINT", category: "numeric", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "DECIMAL", category: "numeric", hasLength: false, hasPrecision: true, hasScale: true },
  { name: "FLOAT", category: "numeric", hasLength: false, hasPrecision: true, hasScale: false },
  { name: "NVARCHAR", category: "string", hasLength: true, hasPrecision: false, hasScale: false },
  { name: "VARCHAR", category: "string", hasLength: true, hasPrecision: false, hasScale: false },
  { name: "NCHAR", category: "string", hasLength: true, hasPrecision: false, hasScale: false },
  { name: "TEXT", category: "string", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "BIT", category: "boolean", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "DATE", category: "date", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "DATETIME", category: "date", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "DATETIME2", category: "date", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "UNIQUEIDENTIFIER", category: "string", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "VARBINARY", category: "binary", hasLength: true, hasPrecision: false, hasScale: false },
  { name: "XML", category: "other", hasLength: false, hasPrecision: false, hasScale: false },
];

export const mssqlDialect: DialectPlugin = {
  id: "mssql",
  name: "SQL Server",
  types: MSSQL_TYPES,

  generateSQL(_schema: Schema): string {
    throw new Error("MSSQL SQL generation not yet implemented");
  },

  parseSQL(_sql: string): Schema {
    throw new Error("MSSQL SQL parsing not yet implemented");
  },

  getDefaultType(): string {
    return "INT";
  },

  isValidType(type: string): boolean {
    return MSSQL_TYPES.some((t) => t.name === type.toUpperCase());
  },
};
