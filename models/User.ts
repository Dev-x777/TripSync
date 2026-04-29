import mongoose, { Schema, Document, Model } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: "USER" | "ADMIN";
  contributorScore: number;
  avatarUrl?: string;
  plan?: string;
  planExpiry?: Date;
  razorpayPaymentId?: string;
  razorpayOrderId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema: Schema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ["USER", "ADMIN"],
      default: "USER",
    },
    contributorScore: { type: Number, default: 0 },
    avatarUrl: { type: String },
    savedPlaces: [{ type: Schema.Types.ObjectId, ref: "Place" }],
    plan: { type: String },
    planExpiry: { type: Date },
    razorpayPaymentId: { type: String },
    razorpayOrderId: { type: String },
  },
  {
    timestamps: true,
  }
);

const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>("User", UserSchema);

export default User;
