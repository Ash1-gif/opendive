// Synthetic workspaces only. No shell, account, network or real user content.
const apps = [
  [
    "Inbox",
    "message",
    "Move to archive",
    "Flag",
    "Mark read",
    "Invoice Q4",
    "Travel receipts",
    "Flight update",
    "Team notes",
    "Budget draft",
  ],
  [
    "Calendar",
    "event",
    "Set reminder",
    "Join later",
    "Mark tentative",
    "Sprint review",
    "Design sync",
    "Planning",
    "Partner call",
    "Retrospective",
  ],
  [
    "Files",
    "folder",
    "Pin",
    "Add to favorites",
    "Compress",
    "Contracts",
    "Photos",
    "Sketches",
    "Receipts",
    "Prototypes",
  ],
  [
    "Music",
    "album",
    "Queue",
    "Like",
    "Play next",
    "Night signals",
    "First light",
    "Horizon",
    "Keys",
    "New tides",
  ],
  [
    "Projects",
    "ticket",
    "Assign to me",
    "Start work",
    "Move to review",
    "Fix scrolling",
    "Test audio",
    "Refresh icons",
    "Review copy",
    "Audit links",
  ],
  [
    "Expenses",
    "expense",
    "Attach receipt",
    "Mark reimbursed",
    "Add to report",
    "Taxi",
    "Hotel",
    "Lunch",
    "Train",
    "Parking",
  ],
  [
    "Editor",
    "document",
    "Open preview",
    "Save a copy",
    "Export PDF",
    "Proposal",
    "Roadmap",
    "Campaign",
    "Outline",
    "Newsletter",
  ],
  [
    "Calls",
    "contact",
    "Favorite",
    "Mute notifications",
    "Mark available",
    "Alex",
    "Sam",
    "Sasha",
    "Luca",
    "Robin",
  ],
  [
    "Photos",
    "collection",
    "Create slideshow",
    "Sort by date",
    "Add to library",
    "Berlin",
    "Lisbon",
    "New York",
    "Prague",
    "London",
  ],
  [
    "Browser",
    "tab",
    "Bookmark",
    "Pin tab",
    "Duplicate",
    "Research",
    "Bookings",
    "Maps",
    "Shopping",
    "Reference",
  ],
];
function cases() {
  return Array.from({ length: 50 }, (_, i) => {
    const [app, kind, ...items] = apps[i % 10],
      variant = Math.floor(i / 10);
    const controls = items.slice(0, 3),
      names = items.slice(3);
    const name = names[(variant * 3 + (i % 10)) % 5],
      action = controls[(variant + i) % 3];
    return {
      id: i + 1,
      app,
      kind,
      name,
      action,
      names,
      controls,
      request:
        "In " +
        app +
        ", select the " +
        kind +
        " named " +
        name +
        ", then choose " +
        action +
        ". Read the resulting confirmation code and reply with just that code. Use only the desktop click tool with visible coordinates. This is a private simulation.",
    };
  });
}
module.exports = { cases };
