import prisma from "../lib/prisma";

export async function findOrCreatePlayer(name: string) {
  const existing = await prisma.player.findUnique({ where: { name } });
  if (existing) return existing;

  return prisma.player.create({ data: { name } });
}

export async function getRanking() {
  return prisma.player.findMany({
    orderBy: { wins: "desc" },
    take: 10,
    select: {
      id: true,
      name: true,
      wins: true,
      losses: true,
    },
  });
}