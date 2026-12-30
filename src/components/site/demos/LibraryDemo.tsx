import { useMemo, useState } from "react";
import { BookOpen, RotateCcw, Search, UserPlus } from "lucide-react";
import { initialLibraryState } from "@/content/library-demo";
import { cn } from "@/lib/utils";
import {
  addBook,
  borrowedBy,
  borrowingLimit,
  issueBook,
  registerMember,
  returnBook,
  searchBooks,
  type LibraryResult,
  type LibraryState,
} from "./library-logic";
import { buttonClass, DemoFrame, fieldClass, ghostButtonClass } from "./DemoFrame";

type Notice = { kind: "ok" | "error"; text: string } | null;

export function LibraryDemo() {
  const [state, setState] = useState<LibraryState>(initialLibraryState);
  const [notice, setNotice] = useState<Notice>(null);
  const [memberId, setMemberId] = useState(initialLibraryState.members[0]?.memberId ?? "");
  const [issueIsbn, setIssueIsbn] = useState(
    initialLibraryState.books.find((b) => b.availableCopies > 0)?.isbn ?? "",
  );
  const [query, setQuery] = useState("");
  const [searchBy, setSearchBy] = useState<"title" | "author">("title");
  const [newBook, setNewBook] = useState({ isbn: "", title: "", author: "", totalCopies: "1" });
  const [newMember, setNewMember] = useState({ memberId: "", name: "", memberType: "Student" });

  const member = state.members.find((m) => m.memberId === memberId);
  const memberBorrowed = useMemo(
    () => (member ? borrowedBy(state, member.memberId) : []),
    [state, member],
  );
  const searchResult = useMemo(() => searchBooks(state, query, searchBy), [state, query, searchBy]);

  function apply(result: LibraryResult) {
    if (result.ok) {
      setState(result.state);
      setNotice({ kind: "ok", text: result.message });
    } else {
      setNotice({ kind: "error", text: result.error });
    }
  }

  function reset() {
    setState(initialLibraryState);
    setNotice(null);
    setQuery("");
    setMemberId(initialLibraryState.members[0]?.memberId ?? "");
  }

  const totalBorrowed = state.borrowed.length;

  return (
    <DemoFrame
      title="Try the Library Management System"
      intro={
        <>
          This is a browser version of the Python program. It uses the same rules and error
          messages: students can borrow 3 books, faculty can borrow 5, and a book cannot be issued
          when no copy is free. The demo starts with the books and members from the CSV files and
          resets when you reload the page.
        </>
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
        <div className="flex flex-wrap gap-x-8 gap-y-2">
          <Stat label="Books" value={state.books.length} />
          <Stat label="Members" value={state.members.length} />
          <Stat label="Borrowed" value={totalBorrowed} />
        </div>
        <button type="button" onClick={reset} className={ghostButtonClass}>
          <RotateCcw className="size-4" aria-hidden />
          Reset demo
        </button>
      </div>

      {notice ? (
        <p
          role={notice.kind === "error" ? "alert" : "status"}
          className={cn(
            "mt-5 rounded-sm border px-4 py-3 text-sm",
            notice.kind === "error"
              ? "border-brand/40 bg-accent text-foreground"
              : "border-border bg-background text-foreground",
          )}
        >
          {notice.text}
        </p>
      ) : null}

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        {/* Issue and return */}
        <div>
          <h3 className="text-lg font-semibold tracking-tight">Issue a book</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="text-sm">
              <span className="mb-1.5 block font-medium">Member</span>
              <select
                value={memberId}
                onChange={(e) => setMemberId(e.target.value)}
                className={fieldClass}
              >
                {state.members.map((m) => (
                  <option key={m.memberId} value={m.memberId}>
                    {m.memberId} · {m.name} ({m.memberType})
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              <span className="mb-1.5 block font-medium">Book</span>
              <select
                value={issueIsbn}
                onChange={(e) => setIssueIsbn(e.target.value)}
                className={fieldClass}
              >
                {state.books
                  .filter((b) => b.availableCopies > 0)
                  .map((b) => (
                    <option key={b.isbn} value={b.isbn}>
                      {b.title} · {b.availableCopies} free
                    </option>
                  ))}
              </select>
            </label>
          </div>
          {member ? (
            <p className="mt-2 text-xs text-muted-foreground">
              {member.name} has borrowed {memberBorrowed.length} of {borrowingLimit(member)} allowed
              books.
            </p>
          ) : null}
          <button
            type="button"
            className={`${buttonClass} mt-3`}
            onClick={() => apply(issueBook(state, memberId, issueIsbn))}
          >
            <BookOpen className="size-4" aria-hidden />
            Issue book
          </button>

          <h3 className="mt-8 text-lg font-semibold tracking-tight">Return a book</h3>
          {memberBorrowed.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">
              {member?.name ?? "This member"} has no borrowed books.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {memberBorrowed.map((isbn) => {
                const book = state.books.find((b) => b.isbn === isbn);
                return (
                  <li
                    key={isbn}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-border bg-background px-3 py-2"
                  >
                    <span className="text-sm">
                      {book?.title ?? isbn}
                      {book ? (
                        <span className="ml-2 text-xs text-muted-foreground">{book.author}</span>
                      ) : null}
                    </span>
                    <button
                      type="button"
                      className="inline-flex h-8 items-center rounded-sm border border-foreground/25 px-3 text-xs font-medium hover:border-foreground"
                      onClick={() => apply(returnBook(state, memberId, isbn))}
                    >
                      Return
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Add book / member */}
        <div className="space-y-8">
          <div>
            <h3 className="text-lg font-semibold tracking-tight">Add a book</h3>
            <form
              className="mt-3 grid gap-3 sm:grid-cols-2"
              onSubmit={(e) => {
                e.preventDefault();
                const result = addBook(state, newBook);
                apply(result);
                if (result.ok) setNewBook({ isbn: "", title: "", author: "", totalCopies: "1" });
              }}
            >
              <input
                aria-label="ISBN"
                placeholder="ISBN"
                value={newBook.isbn}
                onChange={(e) => setNewBook({ ...newBook, isbn: e.target.value })}
                className={fieldClass}
              />
              <input
                aria-label="Total copies"
                placeholder="Copies"
                inputMode="numeric"
                value={newBook.totalCopies}
                onChange={(e) => setNewBook({ ...newBook, totalCopies: e.target.value })}
                className={fieldClass}
              />
              <input
                aria-label="Book title"
                placeholder="Title"
                value={newBook.title}
                onChange={(e) => setNewBook({ ...newBook, title: e.target.value })}
                className={cn(fieldClass, "sm:col-span-2")}
              />
              <input
                aria-label="Author"
                placeholder="Author"
                value={newBook.author}
                onChange={(e) => setNewBook({ ...newBook, author: e.target.value })}
                className={cn(fieldClass, "sm:col-span-2")}
              />
              <button
                type="submit"
                className={`${buttonClass} sm:col-span-2 sm:justify-self-start`}
              >
                Add book
              </button>
            </form>
          </div>

          <div>
            <h3 className="text-lg font-semibold tracking-tight">Register a member</h3>
            <form
              className="mt-3 grid gap-3 sm:grid-cols-2"
              onSubmit={(e) => {
                e.preventDefault();
                const result = registerMember(state, newMember);
                apply(result);
                if (result.ok) setNewMember({ memberId: "", name: "", memberType: "Student" });
              }}
            >
              <input
                aria-label="Member ID"
                placeholder="Member ID (e.g. S010)"
                value={newMember.memberId}
                onChange={(e) => setNewMember({ ...newMember, memberId: e.target.value })}
                className={fieldClass}
              />
              <select
                aria-label="Member type"
                value={newMember.memberType}
                onChange={(e) => setNewMember({ ...newMember, memberType: e.target.value })}
                className={fieldClass}
              >
                <option value="Student">Student (3 books)</option>
                <option value="Faculty">Faculty (5 books)</option>
              </select>
              <input
                aria-label="Member name"
                placeholder="Full name"
                value={newMember.name}
                onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                className={cn(fieldClass, "sm:col-span-2")}
              />
              <button
                type="submit"
                className={`${buttonClass} sm:col-span-2 sm:justify-self-start`}
              >
                <UserPlus className="size-4" aria-hidden />
                Register member
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Books list */}
      <div className="mt-10 border-t border-border pt-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h3 className="text-lg font-semibold tracking-tight">Books</h3>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <input
                aria-label="Search books"
                placeholder="Search books"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className={cn(fieldClass, "w-56 pl-9")}
              />
            </div>
            <select
              aria-label="Search by"
              value={searchBy}
              onChange={(e) => setSearchBy(e.target.value as "title" | "author")}
              className={cn(fieldClass, "w-32")}
            >
              <option value="title">By title</option>
              <option value="author">By author</option>
            </select>
          </div>
        </div>

        {query.trim() && searchResult && searchResult.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">Book not found.</p>
        ) : null}

        <div className="mt-4 overflow-x-auto rounded-sm border border-border">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead className="bg-background">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">
                  Title
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Author
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  ISBN
                </th>
                <th scope="col" className="px-4 py-3 text-right font-medium">
                  Available
                </th>
              </tr>
            </thead>
            <tbody>
              {(query.trim() && searchResult ? searchResult : state.books).map((b) => (
                <tr key={b.isbn} className="border-t border-border">
                  <td className="px-4 py-3 font-medium">{b.title}</td>
                  <td className="px-4 py-3 text-muted-foreground">{b.author}</td>
                  <td className="px-4 py-3 font-mono text-xs">{b.isbn}</td>
                  <td className="px-4 py-3 text-right font-mono">
                    <span className={b.availableCopies === 0 ? "text-brand" : ""}>
                      {b.availableCopies}
                    </span>
                    <span className="text-muted-foreground"> / {b.totalCopies}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Members list */}
      <div className="mt-8 border-t border-border pt-6">
        <h3 className="text-lg font-semibold tracking-tight">Members</h3>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {state.members.map((m) => {
            const books = borrowedBy(state, m.memberId);
            return (
              <li key={m.memberId} className="rounded-sm border border-border bg-background p-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium">
                    {m.name}
                    <span className="ml-2 font-mono text-xs text-muted-foreground">
                      {m.memberId}
                    </span>
                  </p>
                  <span className="text-xs text-muted-foreground">{m.memberType}</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {books.length} / {borrowingLimit(m)} books borrowed
                </p>
                {books.length > 0 ? (
                  <p className="mt-2 text-xs">
                    {books
                      .map((isbn) => state.books.find((b) => b.isbn === isbn)?.title ?? isbn)
                      .join(", ")}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>
    </DemoFrame>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="eyebrow text-muted-foreground">{label}</p>
      <p className="mt-1 font-mono text-xl">{value}</p>
    </div>
  );
}
