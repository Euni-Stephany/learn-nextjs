import { prisma } from "@/lib/prisma";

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
        <ul>
          {notes.map((n) => (
            <li key={n.id}>
              <strong>{n.title}</strong> — {n.content}
            </li>
          ))}
        </ul>
      </main>
    );
  }
}
