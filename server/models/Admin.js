import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const adminSchema = new mongoose.Schema(
{
  adminId: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },

  password: {
    type: String,
    select: false,
  },

  provider: {
    type: String,
    enum: [
      "local",
      "google",
      "github",
    ],
    default: "local",
  },

  googleId: String,

  githubId: String,

  avatar: String,

  role: {
    type: String,
    enum: [
      "super_admin",
      "admin",
      "editor",
    ],
    default: "admin",
  },

  isActive: {
    type: Boolean,
    default: true,
  },

  lastLogin: Date,
},
{
  timestamps: true,
  toJSON: {
    transform: (_doc, ret) => {
      delete ret.password;
      delete ret.__v;
      return ret;
    },
  },
}
);

adminSchema.pre("save", async function () {

  if (!this.isModified("password")) {
    return;
  }

  const salt =
    await bcrypt.genSalt(10);

  this.password =
    await bcrypt.hash(
      this.password,
      salt
    );

});

adminSchema.methods.comparePassword =
async function(password) {
  return bcrypt.compare(
    password,
    this.password
  );
};


export default mongoose.models.Admin ||
mongoose.model(
  "Admin",
  adminSchema
);