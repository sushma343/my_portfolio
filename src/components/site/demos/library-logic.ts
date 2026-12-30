/** Browser version of the rules from the Python Library Management System. */

export type LibraryBook = {
  isbn: string;
  title: string;
  author: string;
  totalCopies: number;
  availableCopies: number;
};

export type MemberType = "Student" | "Faculty";

export type LibraryMember = {
  memberId: string;
  name: string;
  memberType: MemberType;
};

export type BorrowRecord = { memberId: string; isbn: string };

export type LibraryState = {
  books: LibraryBook[];
  members: LibraryMember[];
  borrowed: BorrowRecord[];
};

export type LibraryResult =
  { ok: true; state: LibraryState; message: string } | { ok: false; error: string };

export function borrowingLimit(member: LibraryMember): number {
  return member.memberType === "Faculty" ? 5 : 3;
}

export function normalizeMemberId(value: string): string {
  return value.trim().toUpperCase();
}

export function normalizeName(value: string): string {
  return value
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

export function borrowedBy(state: LibraryState, memberId: string): string[] {
  return state.borrowed.filter((r) => r.memberId === memberId).map((r) => r.isbn);
}

export function addBook(
  state: LibraryState,
  input: { isbn: string; title: string; author: string; totalCopies: string },
): LibraryResult {
  const isbn = input.isbn.trim();
  const title = input.title.trim();
  const author = input.author.trim();
  if (!isbn || !title || !author)
    return { ok: false, error: "ISBN, title and author cannot be empty." };
  if (state.books.some((b) => b.isbn === isbn)) {
    return { ok: false, error: "A book with this ISBN already exists." };
  }
  const total = Number(input.totalCopies);
  if (!Number.isInteger(total)) return { ok: false, error: "Total copies must be a whole number." };
  if (total <= 0) return { ok: false, error: "Total copies must be greater than zero." };
  const book: LibraryBook = { isbn, title, author, totalCopies: total, availableCopies: total };
  return {
    ok: true,
    state: { ...state, books: [...state.books, book] },
    message: `Added "${title}".`,
  };
}

export function registerMember(
  state: LibraryState,
  input: { memberId: string; name: string; memberType: string },
): LibraryResult {
  const memberId = normalizeMemberId(input.memberId);
  const name = normalizeName(input.name);
  const type = input.memberType.trim().toLowerCase();
  if (!memberId) return { ok: false, error: "Member ID cannot be empty." };
  if (!name) return { ok: false, error: "Name cannot be empty." };
  if (state.members.some((m) => m.memberId === memberId)) {
    return { ok: false, error: "A member with this ID already exists." };
  }
  if (type !== "student" && type !== "faculty") {
    return { ok: false, error: "Member type must be Student or Faculty." };
  }
  const member: LibraryMember = {
    memberId,
    name,
    memberType: type === "faculty" ? "Faculty" : "Student",
  };
  return {
    ok: true,
    state: { ...state, members: [...state.members, member] },
    message: `Registered ${name} (${member.memberType}).`,
  };
}

export function issueBook(
  state: LibraryState,
  memberIdRaw: string,
  isbnRaw: string,
): LibraryResult {
  const memberId = normalizeMemberId(memberIdRaw);
  const isbn = isbnRaw.trim();
  const member = state.members.find((m) => m.memberId === memberId);
  if (!member) return { ok: false, error: "Member not found." };
  const book = state.books.find((b) => b.isbn === isbn);
  if (!book) return { ok: false, error: "Book not found." };
  const current = borrowedBy(state, memberId);
  if (current.includes(isbn)) {
    return { ok: false, error: "This member has already borrowed this book." };
  }
  if (current.length >= borrowingLimit(member)) {
    return {
      ok: false,
      error: `Borrowing limit reached. ${member.memberType} members can borrow ${borrowingLimit(member)} books.`,
    };
  }
  if (book.availableCopies <= 0) return { ok: false, error: "No copies available." };
  return {
    ok: true,
    state: {
      books: state.books.map((b) =>
        b.isbn === isbn ? { ...b, availableCopies: b.availableCopies - 1 } : b,
      ),
      members: state.members,
      borrowed: [...state.borrowed, { memberId, isbn }],
    },
    message: `Issued "${book.title}" to ${member.name}.`,
  };
}

export function returnBook(
  state: LibraryState,
  memberIdRaw: string,
  isbnRaw: string,
): LibraryResult {
  const memberId = normalizeMemberId(memberIdRaw);
  const isbn = isbnRaw.trim();
  const member = state.members.find((m) => m.memberId === memberId);
  if (!member) return { ok: false, error: "Member not found." };
  const book = state.books.find((b) => b.isbn === isbn);
  if (!book) return { ok: false, error: "Book not found." };
  const current = borrowedBy(state, memberId);
  if (!current.includes(isbn)) {
    return { ok: false, error: "This member has not borrowed this book." };
  }
  return {
    ok: true,
    state: {
      books: state.books.map((b) =>
        b.isbn === isbn
          ? { ...b, availableCopies: Math.min(b.totalCopies, b.availableCopies + 1) }
          : b,
      ),
      members: state.members,
      borrowed: state.borrowed.filter((r) => !(r.memberId === memberId && r.isbn === isbn)),
    },
    message: `Returned "${book.title}" from ${member.name}.`,
  };
}

export function searchBooks(state: LibraryState, keyword: string, by: "title" | "author") {
  const q = keyword.trim().toLowerCase();
  if (!q) return null;
  return state.books.filter((b) => (by === "title" ? b.title : b.author).toLowerCase().includes(q));
}
