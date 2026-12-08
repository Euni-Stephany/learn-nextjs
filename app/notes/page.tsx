import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { deleteNote } from "@/app/actions";

export default async function NotesPage() {
  const notes = await prisma.note.findMany({
    orderBy: { createdAt: "desc" },
  });

  if (notes.length === 0) {
    return (
      <main>
        <h1>Notes</h1>
        <p>no notes yet.</p>
      </main>
    );
  }
  else {
    return (
      <main>
        <h1>Notes</h1>
        <Link href="/notes/new">New Note</Link>
        <ul>
          {notes.map((n) => (
            <li key={n.id}>
              <Link href={`/notes/${n.id}`}>
                <strong>{n.title}</strong>
              </Link>
              <p>{n.content}</p>
              <Link href={`/notes/${n.id}/edit`}>Edit</Link>
              <form action={deleteNote.bind(null, n.id)}>
                <button type="submit">Delete</button>
              </form>
            </li>
          ))}
        </ul>
      </main>
    );
  }
}
