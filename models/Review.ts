import mongoose, { Schema, Document, Model } from "mongoose";

export interface IReview extends Document {
  placeId: mongoose.Types.ObjectId;
  reviewerId: mongoose.Types.ObjectId;
  level: number;
  decision: "APPROVE" | "REJECT" | "FLAG";
  comment?: string;
  createdAt: Date;
}

const ReviewSchema: Schema = new Schema(
  {
    placeId: { type: Schema.Types.ObjectId, ref: "Place", required: true },
    reviewerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    level: { type: Number, required: true },
    decision: {
      type: String,
      enum: ["APPROVE", "REJECT", "FLAG"],
      required: true,
    },
    comment: { type: String },
  },
  {
    timestamps: true,
  }
);

const Review: Model<IReview> = mongoose.models.Review || mongoose.model<IReview>("Review", ReviewSchema);

export default Review;
