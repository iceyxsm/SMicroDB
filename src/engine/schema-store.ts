import { createStore } from "solid-js/store";
import type { Schema, Table, Relationship, CustomType, Enum, DatabaseDialect } from "@core/types";
import { generateId } from "@utils/id";

function createEmptySchema(dialect: DatabaseDialect = "generic"): Schema {
  return {
    id: generateId(),
    name: "Untitled",
    dialect,
    tables: [],
    relationships: [],
    customTypes: [],
    enums: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

const [schema, setSchema] = createStore<Schema>(createEmptySchema());

export const schemaStore = {
  get state() {
    return schema;
  },

  load(newSchema: Schema) {
    setSchema(newSchema);
  },

  reset(dialect?: DatabaseDialect) {
    setSchema(createEmptySchema(dialect));
  },

  setName(name: string) {
    setSchema("name", name);
    setSchema("updatedAt", Date.now());
  },

  setDialect(dialect: DatabaseDialect) {
    setSchema("dialect", dialect);
    setSchema("updatedAt", Date.now());
  },

  addTable(table: Table) {
    setSchema("tables", (tables) => [...tables, table]);
    setSchema("updatedAt", Date.now());
  },

  removeTable(tableId: string) {
    setSchema("tables", (tables) => tables.filter((t) => t.id !== tableId));
    setSchema("relationships", (rels) =>
      rels.filter((r) => r.sourceTableId !== tableId && r.targetTableId !== tableId)
    );
    setSchema("updatedAt", Date.now());
  },

  updateTable(tableId: string, updates: Partial<Table>) {
    setSchema("tables", (t) => t.id === tableId, updates);
    setSchema("updatedAt", Date.now());
  },

  addRelationship(relationship: Relationship) {
    setSchema("relationships", (rels) => [...rels, relationship]);
    setSchema("updatedAt", Date.now());
  },

  removeRelationship(relationshipId: string) {
    setSchema("relationships", (rels) => rels.filter((r) => r.id !== relationshipId));
    setSchema("updatedAt", Date.now());
  },

  updateRelationship(relationshipId: string, updates: Partial<Relationship>) {
    setSchema("relationships", (r) => r.id === relationshipId, updates);
    setSchema("updatedAt", Date.now());
  },

  addCustomType(customType: CustomType) {
    setSchema("customTypes", (types) => [...types, customType]);
    setSchema("updatedAt", Date.now());
  },

  removeCustomType(typeId: string) {
    setSchema("customTypes", (types) => types.filter((t) => t.id !== typeId));
    setSchema("updatedAt", Date.now());
  },

  addEnum(enumDef: Enum) {
    setSchema("enums", (enums) => [...enums, enumDef]);
    setSchema("updatedAt", Date.now());
  },

  removeEnum(enumId: string) {
    setSchema("enums", (enums) => enums.filter((e) => e.id !== enumId));
    setSchema("updatedAt", Date.now());
  },

  reorderTables(fromIndex: number, toIndex: number) {
    setSchema("tables", (tables) => {
      const updated = [...tables];
      const [moved] = updated.splice(fromIndex, 1);
      updated.splice(toIndex, 0, moved);
      return updated;
    });
    setSchema("updatedAt", Date.now());
  },
} as const;
