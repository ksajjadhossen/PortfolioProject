export type EngineeringNote = {
  slug: string;
  topic: string;
  title: string;
  description: string;
  publishedAt?: string;
  readMinutes?: number;
  tags?: string[];
  sections: { heading: string; text: string }[];
};

export const notes: EngineeringNote[] = [
  {
    slug: "undo-history-for-a-kanban-board",
    topic: "State management",
    title: "Undo history for a Kanban board",
    description: "What to record when a card moves and what should stay out of the history.",
    sections: [
      { heading: "Record the completed move", text: "Dragging a card produces many pointer updates. The history needs only the completed move. Record the card ID, its previous column and position, and its new column and position when the drop succeeds. That gives undo enough information to put the card back exactly where it came from." },
      { heading: "Keep undo and redo consistent", text: "When a user undoes a move, apply the inverse and put the original move on the redo stack. A new edit clears that stack because the board has taken a different path. Run the same checks for restoring a move as you do for making one, especially when the card or column might have been deleted." },
      { heading: "Separate local history from tab sync", text: "A second tab may receive the board change as an update. It can refresh its view without recording the change as something that tab's user can undo. If another tab has changed the card since the original move, verify its current position before applying the inverse." },
    ],
  },
  {
    slug: "modeling-an-editable-form",
    topic: "Full-stack design",
    title: "Modeling an editable form",
    description: "Keep form fields stable as labels, ordering, and validation rules change.",
    sections: [
      { heading: "Give each field a stable ID", text: "A label is for people and can change at any time. Store answers against a stable field ID so editing the label or dragging a field into another position leaves previous answers connected to the right question." },
      { heading: "Validate the draft and the response", text: "Check the draft when the editor saves it. Field types, choices, and required rules should form a valid configuration. When a visitor submits answers, validate them on the server against the definition the visitor received." },
      { heading: "Preserve context for older answers", text: "If a question is removed or its type changes, keep the form definition associated with the earlier responses. Saving published revisions is one way to do this. When reviewing an old answer, the dashboard can show the label, choices, and type the respondent actually saw." },
    ],
  },
];
