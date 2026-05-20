import type { DatabaseDialect, DialectPlugin } from "@core/types";

const registry = new Map<DatabaseDialect, DialectPlugin>();

export const dialectRegistry = {
  register(plugin: DialectPlugin) {
    registry.set(plugin.id, plugin);
  },

  get(dialect: DatabaseDialect): DialectPlugin | undefined {
    return registry.get(dialect);
  },

  getAll(): DialectPlugin[] {
    return Array.from(registry.values());
  },

  has(dialect: DatabaseDialect): boolean {
    return registry.has(dialect);
  },
} as const;
