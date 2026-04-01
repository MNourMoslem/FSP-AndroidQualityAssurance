const mongoose = require("mongoose");

const findingSchema = new mongoose.Schema(
  {
    line: Number,
    keyword: String,
    category: String,
    hierarchy: String,
    code: { type: String, default: '' },
    report: String,
    report_structured: mongoose.Schema.Types.Mixed,
    ai_status: { type: String, enum: ["ok", "error"], default: "ok" },
    ai_error: mongoose.Schema.Types.Mixed
  },
  { _id: false }
);

const analysisSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    source: { type: String, default: "manual_input" },
    projectName: { type: String, default: "" },
    inputSize: { type: Number, required: true },
    candidateCount: { type: Number, required: true },
    truncated: { type: Boolean, default: false },
    aiFailedCount: { type: Number, default: 0 },
    findings: [findingSchema]
  },
  { timestamps: true }
);

const Analysis = mongoose.model("Analysis", analysisSchema);
module.exports = Analysis;
