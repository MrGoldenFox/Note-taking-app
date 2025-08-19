Summary:

I built a MERN note app with a rich‑text editor, tags, full‑text search, pin/archive, and clean filters. Backend: Express + Mongoose with a text index. Frontend: React + React‑Quill, debounced search, tag chips, and CRUD via a small API.

Interview Questions

1. How do you implement rich text in React?  
   Use a ready editor like React‑Quill. Bind component value to state, store the generated HTML string in MongoDB. (Sanitize on read/write in real apps.)

2. What is debouncing in search?  
   Debouncing delays execution until the user stops typing, e.g., wait ~300–500ms before firing a request to cut down API calls and flicker.

3. How do you store and retrieve notes from MongoDB?  
   Define a Mongoose model `{ title, content(HTML), tags[], pinned, archived }`, create/save with `Model.create()`, read with `find/findById`, update with `findByIdAndUpdate`, delete with `findByIdAndDelete`.

4. What are controlled components in forms?  
   Form inputs whose value comes from React state and change via `onChange`. Gives instant validation and predictable UI.

5. How can you implement tagging?  
   Save tags as an array of strings. UI uses “chips” and a text input (comma‑separated). Filter with MongoDB queries: `tags: { $all: ["work","ideas"] }`.

6. Difference between local storage and database?  
   LocalStorage is per‑browser, not secure, no server sync; a database is centralized, persistent, multi‑user, queryable, and backed up.

7. How does search filtering work in JavaScript?  
   Client: filter arrays with `.filter()`/`.includes()` (for small data). Server: build queries; here we use MongoDB $text (with a text index) and fallback to regex.

8. How do you sort or pin notes?  
   Keep a boolean `pinned`. Sort by `{ pinned: -1, updatedAt: -1 }` to float pins first; other modes: A→Z, oldest, recent (by `updatedAt`).

9. How to auto‑save notes in the background?  
   Debounce editor changes and call `PATCH` after idle time; optionally store a draft in LocalStorage; listen to `beforeunload` to push a last save.

10. Best way to structure note data in MongoDB?  
    One document per note: `{ title, content(HTML), tags[], pinned, archived, createdAt, updatedAt }`. Add a text index on `title, content`, and indexes on `tags`, `pinned`, `archived`. If multi‑user, include `userId`.
