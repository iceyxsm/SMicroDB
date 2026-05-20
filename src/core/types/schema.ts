export type ColumnType = string;

export interface Column {
  id: string;
  name: string;
  type: ColumnType;
  nullable: boolean;
  primaryKey: boolean;
  unique: boolean;
  autoIncrement: boolean;
  defaultValue: string | null;
  comment: string;
  check: string;
}

export interface Index {
  id: string;
  name: string;
  columns: string[];
  unique: boolean;
  type: "btree" | "hash" | "gin" | "gist" | "brin" | "spgist";
}

export interface Table {
  id: string;
  name: string;
  schema: string;
  columns: Column[];
  indexes: Index[];
  comment: string;
  color: string;
}

export type Cardinality = "one-to-one" | "one-to-many" | "many-to-many";

export interface Relationship {
  id: string;
  name: string;
  sourceTableId: string;
  sourceColumnId: string;
  targetTableId: string;
  targetColumnId: string;
  cardinality: Cardinality;
  onDelete: ForeignKeyAction;
  onUpdate: ForeignKeyAction;
}

export type ForeignKeyAction = "CASCADE" | "SET NULL" | "SET DEFAULT" | "RESTRICT" | "NO ACTION";

export interface CustomType {
  id: string;
  name: string;
  fields: { name: string; type: string }[];
}

export interface Enum {
  id: string;
  name: string;
  values: string[];
}

export type DatabaseDialect = "postgres" | "mysql" | "sqlite" | "mariadb" | "mssql" | "generic";

export interface Schema {
  id: string;
  name: string;
  dialect: DatabaseDialect;
  tables: Table[];
  relationships: Relationship[];
  customTypes: CustomType[];
  enums: Enum[];
  createdAt: number;
  updatedAt: number;
}
