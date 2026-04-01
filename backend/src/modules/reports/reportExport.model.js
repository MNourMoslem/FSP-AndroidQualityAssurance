const mongoose = require("mongoose");

const reportExportSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    analysisId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Analysis",
      required: true,
      index: true
    },
    exportType: {
      type: String,
      required: true,
      enum: ["json", "md", "pdf"],
      index: true
    },
    fileName: { type: String, required: true, trim: true }
  },
  { timestamps: true }
);

reportExportSchema.index({ userId: 1, createdAt: -1 });
reportExportSchema.index({ analysisId: 1, createdAt: -1 });

const ReportExport = mongoose.model("ReportExport", reportExportSchema);
module.exports = ReportExport;
