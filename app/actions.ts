"use server";
import { prisma } from "@/lib/prisma";

export async function CreateNote() {
    const notes = await prisma.note.findMany();
}