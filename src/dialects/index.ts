import type { DatabaseDialect, DialectPlugin } from "@core/types";
import { postgresDialect } from "./postgres";
import { mysqlDialect } from "./mysql";
import { sqliteDialect } from "./sqlite";
import { mariadbDialect } from "./mariadb";
import { mssqlDialect } from "./mssql";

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

dialectRegistry.register(postgresDialect);
dialectRegistry.register(mysqlDialect);
dialectRegistry.register(sqliteDialect);
dialectRegistry.register(mariadbDialect);
dialectRegistry.register(mssqlDialect);
