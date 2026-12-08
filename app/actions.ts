"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createNote(fd: FormData) {
    const title = String(fd.get('title') ?? '').trim();
    const content = String(fd.get('content') ?? '').trim();

    if(!title) return;

    await prisma.note.create({data:{title,content}});
    revalidatePath('/notes');
    redirect('/notes');
}

export async function updateNote(id: number, fd: FormData) {
    const title = String(fd.get('title') ?? '').trim();
    const content = String(fd.get('content') ?? '').trim();

    if(!title) return;

    await prisma.note.update({where: {id}, data:{title, content}});
    revalidatePath('/notes');
    redirect('/notes');
}

export async function deleteNote(id: number) {
    await prisma.note.delete({where:{id}});
    revalidatePath('/notes');
}