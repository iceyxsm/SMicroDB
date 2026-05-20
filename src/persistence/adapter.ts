import type { Schema } from "@core/types";
import type { Diagram } from "@core/types";

export interface StoredDiagram {
  schema: Schema;
  diagram: Diagram;
}

export interface StorageAdapter {
  list(): Promise<{ id: string; name: string; updatedAt: number }[]>;
  load(id: string): Promise<StoredDiagram | null>;
  save(data: StoredDiagram): Promise<void>;
  delete(id: string): Promise<void>;
  isAvailable(): boolean;
}
