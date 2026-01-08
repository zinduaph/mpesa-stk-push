
import ngrok from 'ngrok';
import dotenv from 'dotenv';
dotenv.config();
let ngrokUrl = null;
let ngrokReady = false;

export const startNgrok = async () => {
    try {
        console.log('=== INITIALIZING NGROK ===');
        
        if (!process.env.NGROK_AUTH_TOKEN) {
            console.warn('NGROK_AUTH_TOKEN not set. Skipping ngrok tunnel.');
            ngrokReady = true;
            return null;
        }

        console.log('Killing any existing ngrok tunnels...');
        await ngrok.kill();
        // Wait for ngrok to fully stop
       

        const port = process.env.NGROK_PORT || 3000;
        console.log(`Starting ngrok tunnel on port: ${port}`);

        const url = await ngrok.connect({
            addr: parseInt(port),
            authtoken: process.env.NGROK_AUTH_TOKEN,

            onStatusChange: status => {
                console.log(`Ngrok status: ${status}`);
            },
              // Add these options for better debugging:


        });

        ngrokUrl = url;
        ngrokReady = true;
        console.log('✅ Ngrok tunnel started successfully:', url);
        return url;
    } catch (error) {
        console.error('❌ Failed to start ngrok:', error);
        ngrokReady = true; // Still set to true to allow server to continue
        return null;
    }
};

export const getNgrokUrl = () => ngrokUrl;
export const isNgrokReady = () => ngrokReady;