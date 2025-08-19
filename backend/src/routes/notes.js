import { Router } from "express";
import { Note } from "../models/Note.js";

const router = Router();

// Helpers
const parseBool = (v) => (v === "true" ? true : v === "false" ? false : undefined);
const cleanTags = (str) =>
  (Array.isArray(str) ? str.join(",") : (str || ""))
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

// GET /api/notes
// Supports: search, tags, pinned, archived, sort, page, limit
router.get("/", async (req, res, next) => {
  try {
    const {
      search = "",
      tags = "",
      pinned,
      archived,
      sort = "recent",
      page = 1,
      limit = 20,
    } = req.query;

    const q = {};
    const pinnedVal = parseBool(pinned);
    const archivedVal = parseBool(archived);
    if (pinnedVal !== undefined) q.pinned = pinnedVal;
    if (archivedVal !== undefined) q.archived = archivedVal;

    const tagList = cleanTags(tags);
    if (tagList.length) q.tags = { $all: tagList };

    const options = {
      skip: (Number(page) - 1) * Number(limit),
      limit: Math.min(Number(limit), 100),
    };

    let cursor;
    if (search && search.trim().length) {
      // If text index exists, use $text; otherwise fallback to regex
      cursor = Note.find({ ...q, $text: { $search: search } }, { score: { $meta: "textScore" } });
      options.sort = { score: { $meta: "textScore" } };
    } else {
      cursor = Note.find(q);
      if (sort === "alpha") options.sort = { title: 1 };
      else if (sort === "oldest") options.sort = { createdAt: 1 };
      else if (sort === "pinned") options.sort = { pinned: -1, updatedAt: -1 };
      else options.sort = { updatedAt: -1 };
    }

    const [items, total] = await Promise.all([
      cursor.setOptions(options),
      Note.countDocuments(search ? { ...q, $text: { $search: search } } : q),
    ]);

    res.json({ items, total, page: Number(page), limit: Number(limit) });
  } catch (e) {
    next(e);
  }
});

// POST /api/notes
router.post("/", async (req, res, next) => {
  try {
    const { title, content = "", tags = [], pinned = false, archived = false } = req.body || {};
    const normalizedTags = Array.isArray(tags)
      ? tags.map((t) => String(t).trim()).filter(Boolean)
      : String(tags || "")
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean);
    const note = await Note.create({ title, content, tags: normalizedTags, pinned, archived });
    res.status(201).json(note);
  } catch (e) {
    next(e);
  }
});

// GET /api/notes/:id
router.get("/:id", async (req, res, next) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: "Not found" });
    res.json(note);
  } catch (e) {
    next(e);
  }
});

// PATCH /api/notes/:id
router.patch("/:id", async (req, res, next) => {
  try {
    const allowed = ["title", "content", "tags", "pinned", "archived"];
    const updates = {};
    for (const key of allowed) {
      if (key in req.body) updates[key] = req.body[key];
    }
    if ("tags" in updates) {
      updates.tags = Array.isArray(updates.tags)
        ? updates.tags.map((t) => String(t).trim()).filter(Boolean)
        : String(updates.tags || "")
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean);
    }
    const note = await Note.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!note) return res.status(404).json({ message: "Not found" });
    res.json(note);
  } catch (e) {
    next(e);
  }
});

// DELETE /api/notes/:id
router.delete("/:id", async (req, res, next) => {
  try {
    const note = await Note.findByIdAndDelete(req.params.id);
    if (!note) return res.status(404).json({ message: "Not found" });
    res.status(204).end();
  } catch (e) {
    next(e);
  }
});

// GET /api/notes/tags -> distinct list
router.get("/__/tags/list", async (_req, res, next) => {
  try {
    const tags = await Note.distinct("tags", { tags: { $exists: true, $ne: [] } });
    res.json(tags.sort());
  } catch (e) {
    next(e);
  }
});

export default router;
