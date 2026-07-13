const Note = require("../models/note.model");
exports.createNote = async (req, res) => {
  try {
    const { title, content } = req.body;

    await Note.create({
      title,
      content,
      userId: req.userId
    });

    res.json({ message: "Note created" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateNote = async (req, res) => {
  try {
    const { noteId } = req.params;
    const { title, content } = req.body;

    const note = await Note.findById(noteId);

    if (!note) {
      return res.json({ message: "Note not found" });
    }

    if (note.userId.toString() !== req.userId) {
      return res.json({ message: "You are not the owner" });
    }

    if (title !== undefined) note.title = title;
    if (content !== undefined) note.content = content;

    await note.save();

    res.json({
      message: "Note updated",
      note
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};