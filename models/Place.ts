import mongoose, { Schema, Document, Model } from "mongoose";

export interface IPlace extends Document {
  title: string;
  description: string;
  submitterTip: string;
  city: string;
  citySlug: string;
  neighborhood?: string;
  lat: number;
  lng: number;
  category: string;
  tags: string[];
  openingHours?: any;
  costRange: string;
  images: string[];
  status: "PENDING" | "ADMIN_REVIEW" | "LIVE" | "REJECTED";
  submitterId: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const PlaceSchema: Schema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    submitterTip: { type: String, required: true },
    city: { type: String, required: true },
    citySlug: { type: String, required: true },
    neighborhood: { type: String },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    category: { type: String, required: true },
    tags: [{ type: String }],
    openingHours: { type: Schema.Types.Mixed },
    costRange: { type: String, required: true },
    images: [{ type: String }],
    status: {
      type: String,
      enum: ["PENDING", "ADMIN_REVIEW", "LIVE", "REJECTED"],
      default: "PENDING",
    },
    submitterId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  {
    timestamps: true,
  }
);

const Place: Model<IPlace> = mongoose.models.Place || mongoose.model<IPlace>("Place", PlaceSchema);

export default Place;
