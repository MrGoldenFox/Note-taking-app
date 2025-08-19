import mongoose from "mongoose";

const NoteSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    // HTML string from a rich text editor (e.g. React-Quill)
    content: { type: String, default: "" },
    tags: { type: [String], index: true, default: [] },
    pinned: { type: Boolean, default: false, index: true },
    archived: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

// basic full‑text search on title + content
NoteSchema.index({ title: "text", content: "text" });

export const Note = mongoose.model("Note", NoteSchema);
