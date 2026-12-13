const mongoose = require('mongoose');

const schema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 100 },
  description: String,
  isCompleted: { type: Boolean, default: false },
  dueDate: Date
}, {
  timestamps: true,
  bufferCommands: false,
  toJSON: {
    versionKey: false,
    transform(doc, result) {
      result.id = doc.id;
      delete result._id;
    }
  }
});

module.exports = mongoose.model('Task', schema);
