"use server";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/dist/server/api-utils";

export async function createNote(fd: FormData) {
  const notes = await prisma.note.findMany(create({ data: {} }));
}
