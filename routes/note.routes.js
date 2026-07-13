const express = require("express");
const router = express.Router();

const auth = require("../middleware/auth");
const {
  createNote,
  updateNote
} = require("../controllers/note.controller");

router.post("/", auth, createNote);
router.patch("/:noteId", auth, updateNote);

module.exports = router;