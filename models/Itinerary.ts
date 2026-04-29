import mongoose, { Schema, Document, Model } from "mongoose";

export interface IItinerary extends Document {
  shareToken: string;
  city: string;
  citySlug?: string;
  days: number;
  interests: string[];
  budget: string;
  pace: string;
  content: any;
  userId?: mongoose.Types.ObjectId;
  createdAt: Date;
}

const ItinerarySchema: Schema = new Schema(
  {
    shareToken: { type: String, required: true, unique: true, default: () => Math.random().toString(36).substring(2, 15) },
    city: { type: String, required: true },
    citySlug: { type: String },
    days: { type: Number, required: true },
    interests: [{ type: String }],
    budget: { type: String, required: true },
    pace: { type: String, required: true },
    content: { type: Schema.Types.Mixed, required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User" },
  },
  {
    timestamps: true,
  }
);

const Itinerary: Model<IItinerary> = mongoose.models.Itinerary || mongoose.model<IItinerary>("Itinerary", ItinerarySchema);

export default Itinerary;
