import dotenv from "dotenv";
dotenv.config();
console.log("DEBUG NGROK_AUTH_TOKEN =", process.env.NGROK_AUTH_TOKEN);
console.log("DEBUG NGROK_PORT =", process.env.NGROK_PORT);
import express from 'express';
import  cors from 'cors';
import router from './routes/routeMpesa.js';
import ngrok from 'ngrok';
import { execSync } from 'child_process';
import axios from 'axios';
import { startNgrok } from './ngrok-config.js';

const app = express();
const PORT = process.env.PORT || 3000;
// Middleware
app.use(express.json());
app.use(cors());



app.use('/api/mpesa',router)
app.get('/', (req,res) => {
    res.send('Mpesa Stk Push API is running');
})

// Initialize and start server
const initializeServer = async () => {
    try {
        console.log('=== SERVER INITIALIZATION STARTED ===');
        
        // Step 1: Start ngrok first
        const ngrokUrl = await startNgrok();
        
        if (ngrokUrl) {
            console.log(`📱 Ngrok Public URL: ${ngrokUrl}`);
            console.log(`🔗 Callback URL will be: ${ngrokUrl}/api/mpesa/stkpushcallback`);
        } else {
            console.log('⚠️  Ngrok not started. Running in local mode only.');
            console.log('💡 Set NGROK_AUTH_TOKEN environment variable to enable ngrok');
        }
        
        // Step 2: Start Express server
        app.listen(PORT, () => {
            console.log(`✅ Server running on port ${PORT}`);
            console.log(`🚀 Local URL: http://localhost:${PORT}`);
            console.log('=== SERVER READY ===');
        });
        
    } catch (error) {
        console.error('❌ Failed to initialize server:', error);
        process.exit(1);
    }
};

// Start the server
initializeServer();