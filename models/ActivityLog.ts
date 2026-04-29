import mongoose, { Schema, Document, Model } from "mongoose";

export interface IActivityLog extends Document {
  actorId?: mongoose.Types.ObjectId;
  action: string;
  detail: string;
  entityId?: string;
  entityType?: string;
  createdAt: Date;
}

const ActivityLogSchema: Schema = new Schema(
  {
    actorId: { type: Schema.Types.ObjectId, ref: "User" },
    action: { type: String, required: true },
    detail: { type: String, required: true },
    entityId: { type: String },
    entityType: { type: String },
  },
  {
    timestamps: true,
  }
);

const ActivityLog: Model<IActivityLog> = mongoose.models.ActivityLog || mongoose.model<IActivityLog>("ActivityLog", ActivityLogSchema);

export default ActivityLog;
