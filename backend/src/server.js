import "dotenv/config";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import { connectDB } from "./db.js";
import notesRouter from "./routes/notes.js";
import { notFound, onError } from "./middleware/error.js";

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.use("/api/notes", notesRouter);

app.use(notFound);
app.use(onError);

const PORT = process.env.PORT || 4000;
const URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/note_taking_task6";

connectDB(URI).then(() => {
  app.listen(PORT, () => console.log(`🚀 API ready on http://localhost:${PORT}`));
});
