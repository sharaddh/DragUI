import mongoose from "mongoose";
import crypto from "crypto";

const projectSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },

    projectId: {
      type: String,
      unique: true,
      index: true,
      default: () => crypto.randomBytes(4).toString("hex"),
    },

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    description: {
      type: String,
      default: "",
      maxlength: 2000,
    },

    type: {
      type: String,
      enum: ["frontend", "backend", "fullstack", "component"],
      default: "frontend",
    },

    isPublic: {
      type: Boolean,
      default: false,
    },

    visibility: {
      type: String,
      enum: ["public", "private"],
      default: "private",
    },

    isMarketplace: {
      type: Boolean,
      default: false,
    },

    workspace: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Workspace",
    },

    // The builder stores the component tree / design document here.
    design: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },

    frontend: [Object],
    backend: [Object],

    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
    },

    publishedAt: Date,

    downloads: {
      type: Number,
      default: 0,
    },

    installs: {
      type: Number,
      default: 0,
    },

    likes: {
      type: Number,
      default: 0,
    },

    views: {
      type: Number,
      default: 0,
    },

    version: {
      type: String,
      default: "1.0.0",
    },

    tags: [String],
    thumbnail: String,

    isPublished: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        delete ret.__v;
        return ret;
      },
    },
  }
);

projectSchema.pre("validate", function keepVisibilityInSync() {
  if (this.isModified("isPublic")) {
    this.visibility = this.isPublic ? "public" : "private";
  } else if (this.isModified("visibility")) {
    this.isPublic = this.visibility === "public";
  }
});

export default mongoose.models.Project ||
  mongoose.model("Project", projectSchema);
