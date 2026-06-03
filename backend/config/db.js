const mongoose = require('mongoose');

async function connectDB() {
    let mongoUrl = process.env.MONGODB_URI || process.env.MONGO_URL;

    if (!mongoUrl && process.env.NODE_ENV !== 'test') {
        console.warn('No MongoDB URL provided. In production this will fail.');
    }

    try {
        if (mongoUrl) {
            await mongoose.connect(mongoUrl);
            console.log('Connected to MongoDB at', mongoUrl);
            return;
        }

        // Fallback: start an in-memory MongoDB for local development
        if (process.env.NODE_ENV === 'development' || !process.env.NODE_ENV) {
            const { MongoMemoryServer } = require('mongodb-memory-server');
            const mongod = await MongoMemoryServer.create();
            mongoUrl = mongod.getUri();
            await mongoose.connect(mongoUrl);
            console.log('Started in-memory MongoDB for development');
            connectDB._mongod = mongod;
            return;
        }

        throw new Error('Missing MongoDB connection string');
    } catch (error) {
        console.error('MongoDB connection error:', error.message);
        // If connecting to provided mongoUrl failed, try in-memory fallback in development
        if ((process.env.NODE_ENV === 'development' || !process.env.NODE_ENV) && mongoUrl) {
            try {
                const { MongoMemoryServer } = require('mongodb-memory-server');
                const mongod = await MongoMemoryServer.create();
                const memUrl = mongod.getUri();
                await mongoose.connect(memUrl);
                console.log('Connected to in-memory MongoDB after remote connection failed');
                connectDB._mongod = mongod;
                return;
            } catch (memErr) {
                console.error('In-memory MongoDB start error:', memErr.message);
            }
        }

        process.exit(1);
    }
}

module.exports = connectDB;
