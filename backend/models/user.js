const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { promisify } = require("util");

const pbkdf2Async = promisify(crypto.pbkdf2);
const Schema = mongoose.Schema;

const userSchema = new Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      select: false,
    },
    // Legacy fields preserved with select:false for existing passport-local-mongoose users
    hash: {
      type: String,
      select: false,
    },
    salt: {
      type: String,
      select: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.password;
        delete ret.hash;
        delete ret.salt;
        delete ret.__v;
        return ret;
      },
    },
  }
);

userSchema.pre("save", async function () {
  if (this.isModified("password") && this.password) {
    this.password = await bcrypt.hash(this.password, 10);
  }
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  if (this.password) {
    return bcrypt.compare(candidatePassword, this.password);
  }

  // Fallback for legacy users hashed with passport-local-mongoose (PBKDF2-SHA256)
  if (this.hash && this.salt) {
    const derivedKey = await pbkdf2Async(candidatePassword, this.salt, 25000, 512, "sha256");
    const storedKey = Buffer.from(this.hash, "hex");
    if (derivedKey.length !== storedKey.length) return false;
    return crypto.timingSafeEqual(derivedKey, storedKey);
  }

  return false;
};

module.exports = mongoose.model("User", userSchema);
