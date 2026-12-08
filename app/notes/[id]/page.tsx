import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { notFound } from "next/navigation";

export default async function NoteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
    const {id} = await params;
    const noteId = Number(id);
    if(!Number.isInteger(noteId)) notFound();

    const note = await prisma.note.findUnique({where:{id:noteId}});
    if(!note) notFound();

    return (
        <main>
            <h1>{note.title}</h1>
            <p>{note.content}</p>
            <p>{note.createdAt.toLocaleString("id-ID")}</p>
            <Link href='/notes'>Kembali</Link>
        </main>
    )
}
