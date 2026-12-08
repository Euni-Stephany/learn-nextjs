import { prisma } from "@/lib/prisma";
import { updateNote } from "@/app/actions";
import { notFound } from "next/navigation";

export default async function EditNotePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const noteId = Number(id);
  if (!Number.isInteger(noteId)) notFound();

  const note = await prisma.note.findUnique({ where: { id: noteId } });
  if (!note) notFound();

  return (
    <form action={updateNote.bind(null, noteId)}>
      <input name="title" defaultValue={note.title} />
      <textarea name="content" defaultValue={note.content} />
      <button type="submit">Save</button>
    </form>
  );
}
