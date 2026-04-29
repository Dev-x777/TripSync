import mongoose, { Schema, Document, Model } from "mongoose";

export interface ICity extends Document {
  name: string;
  slug: string;
  country: string;
  summary: string;
  bestTimeToVisit: string;
  localTips: string[];
  heroImage: string;
  cardImage: string;
  lat: number;
  lng: number;
  featuredOrder?: number;
  createdAt: Date;
  updatedAt: Date;
}

const CitySchema: Schema = new Schema(
  {
    name: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true },
    country: { type: String, required: true },
    summary: { type: String, required: true },
    bestTimeToVisit: { type: String, required: true },
    localTips: [{ type: String }],
    heroImage: { type: String, required: true },
    cardImage: { type: String, required: true },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    featuredOrder: { type: Number },
  },
  {
    timestamps: true,
  }
);

const City: Model<ICity> = mongoose.models.City || mongoose.model<ICity>("City", CitySchema);

export default City;
