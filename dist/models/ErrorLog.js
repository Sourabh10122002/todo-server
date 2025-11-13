import { Schema, model } from 'mongoose';
const ErrorLogSchema = new Schema({
    message: { type: String, required: true },
    stack: { type: String },
    method: { type: String },
    url: { type: String },
    status: { type: Number },
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    timestamp: { type: Date, default: Date.now },
});
export const ErrorLogModel = model('ErrorLog', ErrorLogSchema);
