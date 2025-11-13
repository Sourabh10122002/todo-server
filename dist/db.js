import mongoose from 'mongoose';
import { config } from './config.js';
export async function connectDB() {
    if (!config.mongoUri) {
        console.warn('MONGODB_URI not set. API will run, but DB operations will fail.');
        return;
    }
    try {
        await mongoose.connect(config.mongoUri);
        console.log('MongoDB connected');
    }
    catch (err) {
        console.error('MongoDB connection error:', err);
    }
}
export default mongoose;
