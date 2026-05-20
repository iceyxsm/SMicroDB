import type { Column, Relationship, Table } from "./schema";
import type { Note, SubjectArea, TableNode } from "./diagram";

export interface SchemaEvents {
  "table:added": { table: Table };
  "table:removed": { tableId: string };
  "table:updated": { table: Table };
  "column:added": { tableId: string; column: Column };
  "column:removed": { tableId: string; columnId: string };
  "column:updated": { tableId: string; column: Column };
  "relationship:added": { relationship: Relationship };
  "relationship:removed": { relationshipId: string };
  "relationship:updated": { relationship: Relationship };
}

export interface DiagramEvents {
  "node:moved": { tableId: string; node: TableNode };
  "node:resized": { tableId: string; width: number };
  "node:collapsed": { tableId: string; collapsed: boolean };
  "area:added": { area: SubjectArea };
  "area:removed": { areaId: string };
  "area:updated": { area: SubjectArea };
  "note:added": { note: Note };
  "note:removed": { noteId: string };
  "note:updated": { note: Note };
  "viewport:changed": { offset: { x: number; y: number }; zoom: number };
}

export interface AppEvents {
  "schema:loaded": { schemaId: string };
  "schema:saved": { schemaId: string };
  "history:undo": undefined;
  "history:redo": undefined;
  "selection:changed": { selectedIds: string[] };
}

export type AllEvents = SchemaEvents & DiagramEvents & AppEvents;
