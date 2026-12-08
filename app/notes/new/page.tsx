import { createNote } from "@/app/actions";

export default function NewNotePage() {
  return (
    <>
      <main>
        <h1>New Note</h1>
        <form action={createNote}>
          <input type="text" name="title" placeholder="Title" />
          <textarea name="content" placeholder="Content" />
          <button className='button' type="submit" >Save</button>
        </form>
      </main>
    </>
  );
}
