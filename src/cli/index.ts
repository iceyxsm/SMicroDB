import { parseArgs } from "node:util";
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

function printHelp() {
  process.stdout.write(`sdb - SMicroDB CLI

Usage:
  sdb <command> [args] [options]

Commands:
  convert <input> <output> [-d dialect]   Convert between formats
  info <file>                             Show schema summary
  serve [-f file] [-p port]               Start MCP server

Examples:
  sdb convert schema.json schema.sql -d postgres
  sdb convert schema.json schema.sql
  sdb info schema.json
  sdb serve -f schema.json

Options:
  -d, --dialect   Target dialect (postgres|mysql|sqlite|mariadb|mssql)
  -f, --file      Schema file path
  -p, --port      MCP server port (default: 3100)
  -h, --help      Show help
  -v, --version   Show version
`);
}

function printVersion() {
  process.stdout.write("sdb 0.1.0\n");
}

async function handleConvert(args: string[]) {
  const { values, positionals } = parseArgs({
    args,
    options: {
      dialect: { type: "string", short: "d", default: "postgres" },
    },
    allowPositionals: true,
  });

  if (positionals.length < 2) {
    process.stderr.write("Usage: sdb convert <input> <output> [-d dialect]\n");
    process.exit(1);
  }

  const inputPath = resolve(positionals[0]);
  const outputPath = resolve(positionals[1]);
  const input = await readFile(inputPath, "utf-8");

  const isInputSQL = inputPath.endsWith(".sql");
  const isOutputSQL = outputPath.endsWith(".sql");

  if (isInputSQL && !isOutputSQL) {
    process.stderr.write("SQL parsing not yet implemented\n");
    process.exit(1);
  } else if (!isInputSQL && isOutputSQL) {
    const schema = JSON.parse(input);
    const { postgresDialect } = await import("@dialects/postgres");
    const { mysqlDialect } = await import("@dialects/mysql");
    const { sqliteDialect } = await import("@dialects/sqlite");
    const { mssqlDialect } = await import("@dialects/mssql");
    const { mariadbDialect } = await import("@dialects/mariadb");

    const dialects = { postgres: postgresDialect, mysql: mysqlDialect, sqlite: sqliteDialect, mssql: mssqlDialect, mariadb: mariadbDialect };
    const dialect = dialects[values.dialect as keyof typeof dialects];

    if (!dialect) {
      process.stderr.write(`Unknown dialect: ${values.dialect}\n`);
      process.exit(1);
    }

    const sql = dialect.generateSQL(schema);
    await writeFile(outputPath, sql, "utf-8");
    process.stdout.write(`${outputPath}\n`);
  } else {
    const schema = JSON.parse(input);
    await writeFile(outputPath, JSON.stringify(schema, null, 2), "utf-8");
    process.stdout.write(`${outputPath}\n`);
  }
}

async function handleServe(args: string[]) {
  const { values } = parseArgs({
    args,
    options: {
      file: { type: "string", short: "f" },
      port: { type: "string", short: "p", default: "3100" },
    },
  });

  process.stdout.write(`MCP server on port ${values.port}\n`);
  if (values.file) {
    process.stdout.write(`Schema: ${values.file}\n`);
  }

  throw new Error("MCP server not yet implemented");
}

async function handleInfo(args: string[]) {
  const { positionals } = parseArgs({ args, allowPositionals: true });

  if (positionals.length === 0) {
    process.stderr.write("Usage: sdb info <file>\n");
    process.exit(1);
  }

  const input = await readFile(resolve(positionals[0]), "utf-8");
  const schema = JSON.parse(input);

  process.stdout.write([
    `${schema.name} (${schema.dialect})`,
    `  Tables:        ${schema.tables?.length ?? 0}`,
    `  Relationships: ${schema.relationships?.length ?? 0}`,
    `  Enums:         ${schema.enums?.length ?? 0}`,
    `  Types:         ${schema.customTypes?.length ?? 0}`,
  ].join("\n") + "\n");
}

async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0 || args.includes("-h") || args.includes("--help")) {
    printHelp();
    return;
  }

  if (args.includes("-v") || args.includes("--version")) {
    printVersion();
    return;
  }

  const command = args[0];
  const commandArgs = args.slice(1);

  switch (command) {
    case "convert":
      await handleConvert(commandArgs);
      break;
    case "serve":
      await handleServe(commandArgs);
      break;
    case "info":
      await handleInfo(commandArgs);
      break;
    default:
      process.stderr.write(`Unknown command: ${command}\n`);
      printHelp();
      process.exit(1);
  }
}

main().catch((err) => {
  process.stderr.write(`${err.message}\n`);
  process.exit(1);
});
