import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function upsert(name: string, data: any) {
  return prisma.mcp.upsert({
    where: { name },
    update: {
      version: data.version ?? "1.0.0",
      manifest: JSON.stringify(data),
      author: data.author ?? null,
      tags: Array.isArray(data.tags) ? data.tags.join(",") : null,
    },
    create: {
      name,
      version: data.version ?? "1.0.0",
      manifest: JSON.stringify(data),
      author: data.author ?? null,
      tags: Array.isArray(data.tags) ? data.tags.join(",") : null,
    },
  });
}

async function main() {
  const examples = [
    {
      name: "research-mcp",
      version: "1.0.0",
      author: "demo@example.com",
      entrypoint: "https://demo-mcp.example/api/research",
      tags: ["research", "summarize"],
      schema: {
        methods: {
          summarize: {
            args: { text: "string" },
            returns: { summary: "string" },
          },
        },
      },
    },
    {
      name: "files-mcp",
      version: "1.0.0",
      author: "demo@example.com",
      entrypoint: "https://demo-mcp.example/api/files",
      tags: ["files", "storage"],
      schema: {
        methods: {
          list: {
            args: { path: "string" },
            returns: { items: "array" },
          },
        },
      },
    },
    {
      name: "calendar-mcp",
      version: "1.0.0",
      author: "demo@example.com",
      entrypoint: "https://demo-mcp.example/api/calendar",
      tags: ["calendar", "events"],
      schema: {
        methods: {
          createEvent: {
            args: { title: "string", when: "string" },
            returns: { id: "string" },
          },
        },
      },
    },
  ];

  for (const ex of examples) {
    await upsert(ex.name, ex);
    console.log(`seeded: ${ex.name}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
