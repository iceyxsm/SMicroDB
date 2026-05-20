import type { DialectPlugin, Schema } from "@core/types";
import { mysqlDialect } from "../mysql";

export const mariadbDialect: DialectPlugin = {
  ...mysqlDialect,
  id: "mariadb",
  name: "MariaDB",

  generateSQL(_schema: Schema): string {
    throw new Error("MariaDB SQL generation not yet implemented");
  },

  parseSQL(_sql: string): Schema {
    throw new Error("MariaDB SQL parsing not yet implemented");
  },
};
