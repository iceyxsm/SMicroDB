<p align="center">
  <img src="img/SMicroDB.png" alt="SMicroDB" width="180" />
</p>

<h1 align="center">SMicroDB</h1>

<p align="center">
  An open-source database schema designer built with SolidJS.<br/>
  Design visually. Export SQL. Connect with AI via MCP.
</p>

<p align="center">
  <a href="https://github.com/iceyxsm/SMicroDB/blob/master/LICENSE">
    <img src="https://img.shields.io/badge/license-AGPL--3.0-blue" alt="License" />
  </a>
</p>

---

## What is SMicroDB?

SMicroDB is a browser-based database diagram editor. You design your schema visually — tables, columns, relationships, indexes — and export it as SQL for PostgreSQL, MySQL, SQLite, MariaDB, or SQL Server.

It also ships with a CLI and a built-in MCP server, so you can automate schema workflows and let AI assistants interact with your diagrams directly.

No account needed. No server required. Everything runs locally.

## Quick Start

```bash
git clone https://github.com/iceyxsm/SMicroDB.git
cd SMicroDB
pnpm install
pnpm dev
```

Open `http://localhost:3000` and start designing.

## CLI

SMicroDB includes a command-line interface for headless schema operations:

```bash
pnpm build:cli

sdb convert schema.json schema.sql -d postgres
sdb info schema.json
sdb serve -f schema.json
```

## Build for Production

```bash
pnpm build        # Web app
pnpm build:cli    # CLI tool
```

## Stack

| Layer | Tech |
|-------|------|
| UI | SolidJS + TypeScript |
| Build | Vite |
| Lint | Biome |
| Test | Vitest |
| Storage | IndexedDB (local, no backend) |
| AI | MCP (Model Context Protocol) |
| CLI | Node.js (zero dependencies) |

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[AGPL-3.0](../LICENSE)
