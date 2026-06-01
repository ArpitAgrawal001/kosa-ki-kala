import { hash } from "bcryptjs";

import { prisma } from "../lib/prisma";

async function main() {
  const name = process.env.ADMIN_NAME ?? "Kosa Ki Kala Admin";
  const email = process.env.ADMIN_EMAIL?.toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required to seed admin.");
  }

  const passwordHash = await hash(password, 12);

  await prisma.user.upsert({
    where: {
      email,
    },
    create: {
      name,
      email,
      password: passwordHash,
      role: "ADMIN",
    },
    update: {
      name,
      password: passwordHash,
      role: "ADMIN",
    },
  });

  const categories = [
    {
      name: "Pure Kosa Silk",
      slug: "pure-kosa-silk",
      description: "Classic handwoven Kosa silk sarees.",
    },
    {
      name: "Festive Collection",
      slug: "festive-collection",
      description: "Elegant sarees for celebrations and special occasions.",
    },
    {
      name: "Bridal Collection",
      slug: "bridal-collection",
      description: "Premium sarees selected for wedding moments.",
    },
  ];

  for (const category of categories) {
    await prisma.category.upsert({
      where: {
        slug: category.slug,
      },
      create: category,
      update: {
        name: category.name,
        description: category.description,
      },
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
