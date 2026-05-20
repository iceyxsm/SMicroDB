import type { DialectPlugin, DialectTypeInfo, Schema } from "@core/types";

const POSTGRES_TYPES: DialectTypeInfo[] = [
  { name: "integer", category: "numeric", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "bigint", category: "numeric", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "smallint", category: "numeric", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "serial", category: "numeric", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "bigserial", category: "numeric", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "numeric", category: "numeric", hasLength: false, hasPrecision: true, hasScale: true },
  { name: "real", category: "numeric", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "double precision", category: "numeric", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "varchar", category: "string", hasLength: true, hasPrecision: false, hasScale: false },
  { name: "char", category: "string", hasLength: true, hasPrecision: false, hasScale: false },
  { name: "text", category: "string", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "boolean", category: "boolean", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "date", category: "date", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "timestamp", category: "date", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "timestamptz", category: "date", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "time", category: "date", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "interval", category: "date", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "uuid", category: "string", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "json", category: "json", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "jsonb", category: "json", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "bytea", category: "binary", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "inet", category: "other", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "cidr", category: "other", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "macaddr", category: "other", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "point", category: "spatial", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "line", category: "spatial", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "polygon", category: "spatial", hasLength: false, hasPrecision: false, hasScale: false },
  { name: "array", category: "other", hasLength: false, hasPrecision: false, hasScale: false },
];

export const postgresDialect: DialectPlugin = {
  id: "postgres",
  name: "PostgreSQL",
  types: POSTGRES_TYPES,

  generateSQL(schema: Schema): string {
    const lines: string[] = [];

    for (const enumDef of schema.enums) {
      lines.push(`CREATE TYPE "${enumDef.name}" AS ENUM (${enumDef.values.map((v) => `'${v}'`).join(", ")});`);
      lines.push("");
    }

    for (const table of schema.tables) {
      lines.push(`CREATE TABLE "${table.name}" (`);
      const colDefs: string[] = [];

      for (const col of table.columns) {
        let def = `  "${col.name}" ${col.type}`;
        if (col.primaryKey) def += " PRIMARY KEY";
        if (!col.nullable && !col.primaryKey) def += " NOT NULL";
        if (col.unique && !col.primaryKey) def += " UNIQUE";
        if (col.defaultValue) def += ` DEFAULT ${col.defaultValue}`;
        if (col.check) def += ` CHECK (${col.check})`;
        colDefs.push(def);
      }

      lines.push(colDefs.join(",\n"));
      lines.push(");");
      lines.push("");

      for (const idx of table.indexes) {
        const unique = idx.unique ? "UNIQUE " : "";
        const colNames = idx.columns
          .map((colId) => table.columns.find((c) => c.id === colId)?.name)
          .filter(Boolean)
          .map((n) => `"${n}"`)
          .join(", ");
        lines.push(`CREATE ${unique}INDEX "${idx.name}" ON "${table.name}" (${colNames});`);
      }
      if (table.indexes.length > 0) lines.push("");
    }

    for (const rel of schema.relationships) {
      const srcTable = schema.tables.find((t) => t.id === rel.sourceTableId);
      const tgtTable = schema.tables.find((t) => t.id === rel.targetTableId);
      const srcCol = srcTable?.columns.find((c) => c.id === rel.sourceColumnId);
      const tgtCol = tgtTable?.columns.find((c) => c.id === rel.targetColumnId);

      if (srcTable && tgtTable && srcCol && tgtCol) {
        lines.push(
          `ALTER TABLE "${srcTable.name}" ADD CONSTRAINT "${rel.name}" ` +
            `FOREIGN KEY ("${srcCol.name}") REFERENCES "${tgtTable.name}" ("${tgtCol.name}") ` +
            `ON DELETE ${rel.onDelete} ON UPDATE ${rel.onUpdate};`
        );
      }
    }

    return lines.join("\n");
  },

  parseSQL(_sql: string): Schema {
    throw new Error("PostgreSQL SQL parsing not yet implemented");
  },

  getDefaultType(): string {
    return "integer";
  },

  isValidType(type: string): boolean {
    return POSTGRES_TYPES.some((t) => t.name === type.toLowerCase());
  },
};
