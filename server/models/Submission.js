import mongoose from "mongoose";

const schema = new mongoose.Schema({
  project: { type: mongoose.Schema.Types.ObjectId, required: true },
  formId: { type: String, required: true, maxlength: 100 },
  email: { type: String, required: true, maxlength: 254 },
  message: { type: String, required: true, maxlength: 2000 },
}, { timestamps: true });

schema.index({ project: 1, createdAt: -1 });
export default mongoose.model("Submission", schema);
