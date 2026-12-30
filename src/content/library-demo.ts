// Initial data copied from the Library Management System CSV files.
// The malformed CSV row is left out.
import type { LibraryState } from "@/components/site/demos/library-logic";

export const initialLibraryState: LibraryState = {
  books: [
    {
      isbn: "9780134685991",
      title: "Norwegian Wood",
      author: "Haruki Murakami",
      totalCopies: 5,
      availableCopies: 4,
    },
    {
      isbn: "9781492056355",
      title: "Metamorphosis",
      author: "Franz Kafka",
      totalCopies: 3,
      availableCopies: 2,
    },
    {
      isbn: "9781593279288",
      title: "SOciology",
      author: "Rita Dhungel",
      totalCopies: 4,
      availableCopies: 3,
    },
    {
      isbn: "9781449355739",
      title: "Learning Python",
      author: "Mark Lutz",
      totalCopies: 2,
      availableCopies: 0,
    },
    {
      isbn: "9782345321567",
      title: "Karnali Blues",
      author: "Buddhisagar",
      totalCopies: 10,
      availableCopies: 7,
    },
    {
      isbn: "9781234367893",
      title: "Sirish Ko Phool",
      author: "Parijat",
      totalCopies: 5,
      availableCopies: 5,
    },
    {
      isbn: "9785463249021",
      title: "Alchemist",
      author: "Andy",
      totalCopies: 1,
      availableCopies: 0,
    },
    {
      isbn: "9781236784325",
      title: "Mathematics",
      author: "Simkhada",
      totalCopies: 2,
      availableCopies: 2,
    },
    {
      isbn: "9784375098731",
      title: "Kite Runner",
      author: "Khaled Hosseni",
      totalCopies: 5,
      availableCopies: 5,
    },
  ],
  members: [
    {
      memberId: "S001",
      name: "Rohan Mishra",
      memberType: "Student",
    },
    {
      memberId: "S002",
      name: "Rita Shrestha",
      memberType: "Student",
    },
    {
      memberId: "F001",
      name: "Dr. Hari Khadka",
      memberType: "Faculty",
    },
    {
      memberId: "F002",
      name: "Prof. Rabi Neupane",
      memberType: "Faculty",
    },
    {
      memberId: "S003",
      name: "Ritu Karki",
      memberType: "Student",
    },
    {
      memberId: "S005",
      name: "Sajita Khadka",
      memberType: "Student",
    },
    {
      memberId: "F003",
      name: "Albert Rai",
      memberType: "Faculty",
    },
    {
      memberId: "S009",
      name: "Rabi",
      memberType: "Student",
    },
  ],
  borrowed: [
    {
      memberId: "S001",
      isbn: "9782345321567",
    },
    {
      memberId: "S001",
      isbn: "9785463249021",
    },
    {
      memberId: "S001",
      isbn: "9781449355739",
    },
    {
      memberId: "S002",
      isbn: "9782345321567",
    },
    {
      memberId: "F001",
      isbn: "9781449355739",
    },
    {
      memberId: "F001",
      isbn: "9780134685991",
    },
    {
      memberId: "F001",
      isbn: "9781492056355",
    },
    {
      memberId: "F001",
      isbn: "9781593279288",
    },
    {
      memberId: "F001",
      isbn: "9782345321567",
    },
  ],
};
