import mongoose from "mongoose";
import { USER_ROLES } from "../../constants/index.js";

const { Schema, model } = mongoose;

export const User = model(
  "User",
  new Schema(
    {
      name: { type: String, required: true, trim: true },
      email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        match: /^\S+@\S+\.\S+$/,
      },
      phone: String,
      password: { type: String, required: true, select: false },
      role: { type: String, enum: USER_ROLES, default: "customer" },
    },
    { timestamps: true },
  ),
);
