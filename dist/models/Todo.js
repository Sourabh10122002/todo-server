import { Schema, model } from 'mongoose';
const TodoSchema = new Schema({
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    completed: { type: Boolean, default: false },
}, { timestamps: true });
export const TodoModel = model('Todo', TodoSchema);
