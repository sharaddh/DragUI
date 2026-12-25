import mongoose from "mongoose";

const propSchema = new mongoose.Schema(
  {
    name: String,
    label: String,
    type: {
      type: String,
      enum: ["text", "number", "color", "boolean", "select", "image", "url"],
      default: "text",
    },
    defaultValue: mongoose.Schema.Types.Mixed,
    required: {
      type: Boolean,
      default: false,
    },
    options: [String],
  },
  { _id: false }
);

const assetSchema = new mongoose.Schema(
  {
    name: String,
    url: String,
    type: String,
  },
  { _id: false }
);

const componentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      unique: true,
      index: true,
    },

    label: String,
    description: String,

    type: {
      type: String,
      enum: ["frontend", "backend", "components"],
      default: "frontend",
    },

    category: String,
    tags: [String],

    version: {
      type: String,
      default: "1.0.0",
    },

    visibility: {
      type: String,
      enum: ["public", "private"],
      default: "public",
    },

    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
    },

    template: String,
    code: String,

    props: [propSchema],
    dependencies: [String],
    peerDependencies: [String],
    envVariables: [String],

    files: [
      {
        name: String,
        url: String,
        publicId: String,
        size: Number,
        type: String,
      },
    ],

    assets: [assetSchema],
    gallery: [String],
    video: String,
    demoUrl: String,

    marketplace: {
      title: { type: String, default: "" },
      description: { type: String, default: "" },
      tags: { type: [String], default: [] },
    },

    thumbnail: {
      type: String,
      default: "",
    },

    thumbnailPublicId: {
      type: String,
      default: "",
    },

    downloads: {
      type: Number,
      default: 0,
    },

    usageCount: {
      type: Number,
      default: 0,
    },

    views: {
      type: Number,
      default: 0,
    },

    rating: {
      type: Number,
      default: 0,
    },

    revision: {
      type: Number,
      default: 1,
    },

    documentation: String,
    changelog: String,

    featured: {
      type: Boolean,
      default: false,
    },

    lockedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      default: null,
    },

    lockedAt: {
      type: Date,
      default: null,
    },

    workspace: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Workspace",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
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

export default mongoose.models.Component ||
  mongoose.model("Component", componentSchema);
