import { filterClubs, type Club } from "../src/lib/clubs";

const mk = (over: Partial<Club>): Club => ({
  id: "x",
  name: "Club",
  category: "Arts",
  short_description: "",
  description: "",
  archived_at: null,
  member_count: 0,
  is_member: false,
  is_leader: false,
  ...over,
});

describe("filterClubs", () => {
  const clubs = [
    mk({ id: "1", name: "Movie Club", category: "Arts" }),
    mk({ id: "2", name: "Chess Club", category: "Games" }),
    mk({
      id: "3",
      name: "Old Film Society",
      category: "Arts",
      archived_at: "2026-01-01T00:00:00Z",
    }),
  ];
  it("hides archived clubs by default", () => {
    expect(filterClubs(clubs, "", "", false).map((c) => c.id)).toEqual([
      "1",
      "2",
    ]);
  });
  it("includes archived clubs when asked", () => {
    expect(filterClubs(clubs, "", "", true)).toHaveLength(3);
  });
  it("searches by name case-insensitively", () => {
    expect(filterClubs(clubs, "  MOVIE ", "", false).map((c) => c.id)).toEqual([
      "1",
    ]);
  });
  it("filters by category", () => {
    expect(filterClubs(clubs, "", "Games", false).map((c) => c.id)).toEqual([
      "2",
    ]);
  });
});
