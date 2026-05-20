import type { Schema } from "../types";

export interface ValidationError {
  type: "error" | "warning";
  message: string;
  tableId?: string;
  columnId?: string;
  relationshipId?: string;
}

export function validateSchema(schema: Schema): ValidationError[] {
  const errors: ValidationError[] = [];

  const tableNames = new Set<string>();
  for (const table of schema.tables) {
    if (tableNames.has(table.name)) {
      errors.push({
        type: "error",
        message: `Duplicate table name: "${table.name}"`,
        tableId: table.id,
      });
    }
    tableNames.add(table.name);

    const colNames = new Set<string>();
    for (const col of table.columns) {
      if (colNames.has(col.name)) {
        errors.push({
          type: "error",
          message: `Duplicate column "${col.name}" in table "${table.name}"`,
          tableId: table.id,
          columnId: col.id,
        });
      }
      colNames.add(col.name);
    }
  }

  const tableIds = new Set(schema.tables.map((t) => t.id));
  for (const rel of schema.relationships) {
    if (!tableIds.has(rel.sourceTableId)) {
      errors.push({
        type: "error",
        message: `Relationship "${rel.name}" references missing source table`,
        relationshipId: rel.id,
      });
    }
    if (!tableIds.has(rel.targetTableId)) {
      errors.push({
        type: "error",
        message: `Relationship "${rel.name}" references missing target table`,
        relationshipId: rel.id,
      });
    }
  }

  return errors;
}
