
import 'dotenv/config'
import {getTimestamp} from "../utils/utilsMpesa.js";
import axios from "axios";
import { Buffer } from 'buffer';
import { getNgrokUrl, isNgrokReady } from '../ngrok-config.js';

export const lipaMpesaOnline = async (req, res) => {

    try {
        // Check if ngrok is ready
        if (!isNgrokReady()) {
            return res.status(503).json({
                error: 'Ngrok is still initializing. Please try again in a moment.'
            });
        }
        const {amount, phone, order_ID} = req.body;

        // Format phone number to 254XXXXXXXXX
        let formattedPhone = phone.toString().replace(/\s+/g, ''); // remove spaces
        if (formattedPhone.startsWith('+')) {
            formattedPhone = formattedPhone.substring(1);
        }
        if (formattedPhone.startsWith('0')) {
            formattedPhone = '254' + formattedPhone.substring(1);
        }
        if (!formattedPhone.startsWith('254')) {
            return res.status(400).json({ error: 'Invalid phone number format. Use 254XXXXXXXXX or +254XXXXXXXXX or 07XXXXXXXX' });
        }
        if (formattedPhone.length !== 12) {
            return res.status(400).json({ error: 'Phone number must be 12 digits starting with 254' });
        }

        const url = "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest";
        const auth = "Bearer " + req.token;
        const timestamp = getTimestamp();
        const password = new Buffer.from(
            process.env.BUSINESS_SHORT_CODE +
            process.env.PASS_KEY +
            timestamp
        ).toString("base64");
   
        // build callback URL using the ngrok URL started at server init (avoid creating a tunnel per request)
        const ngrokUrl = process.env.NGROK_PORT ? getNgrokUrl() : null;
        console.log("Retrieved ngrokUrl =", ngrokUrl);
        if (ngrokUrl) {
            return res.status(503).json({
                error: 'Ngrok tunnel not available. Please ensure NGROK_AUTH_TOKEN is set correctly and ngrok is running.'
            });
        }
        const callbackPath = `/api/mpesa/stkpushcallback`;
        const callbackUrl = `${'https://anya-nonstable-jared.ngrok-free.dev'}${callbackPath}`;


        

        const lipaRequest = {
            BusinessShortCode: process.env.BUSINESS_SHORT_CODE,
            Password: password,
            Timestamp: timestamp,
            TransactionType: "CustomerPayBillOnline",
            Amount: amount,
            PartyA: formattedPhone,
            PartyB: process.env.BUSINESS_SHORT_CODE,
            PhoneNumber: formattedPhone,
            CallBackURL: callbackUrl,
            AccountReference: order_ID,
            TransactionDesc: "Payment of X"
        };

        console.log('Sending STK push request to Safaricom sandbox');
        console.log('Callback URL:', callbackUrl);
        console.log('Request payload:', lipaRequest);
        console.log('Authorization header:', auth);
        console.log('Password:', password);
        console.log('Timestamp:', timestamp);

        axios.post(url, lipaRequest, {
            headers: {
                Authorization: auth
            }
        })
        .then((response) => {
            console.log('STK push response:', response.data);
            res.status(200).json(response.data);
        })
        .catch((err) => {
            console.error("Axios error:", err.response ? err.response.data : err.message);
            res.status(500).json({error: err.response ? err.response.data : err.message});
        });

    } catch (error) {
        console.error("lipaMpesaOnline error:", error.message);
        res.status(500).json({error: error.message});
    }
}


export const stkPushCallback = async(req, res) => {
    try{

        //callback details

        const {
            MerchantRequestID,
            CheckoutRequestID,
            ResultCode,
            ResultDesc,
            CallbackMetadata
                 }   = req.body.Body.stkCallback

    //     get the meta data from the meta
        const meta = Object.values(await CallbackMetadata.Item)
        const PhoneNumber = meta.find(o => o.Name === 'PhoneNumber').Value.toString()
        const Amount = meta.find(o => o.Name === 'Amount').Value.toString()
        const MpesaReceiptNumber = meta.find(o => o.Name === 'MpesaReceiptNumber').Value.toString()
        const TransactionDate = meta.find(o => o.Name === 'TransactionDate').Value.toString()

        // do something with the data
        console.log("-".repeat(20)," OUTPUT IN THE CALLBACK ", "-".repeat(20))
        console.log(`
            MerchantRequestID : ${MerchantRequestID},
            CheckoutRequestID: ${CheckoutRequestID},
            ResultCode: ${ResultCode},
            ResultDesc: ${ResultDesc},
            PhoneNumber : ${PhoneNumber},
            Amount: ${Amount},
            MpesaReceiptNumber: ${MpesaReceiptNumber},
            TransactionDate : ${TransactionDate}
        `)

        res.json(true)

    }catch (e) {
        console.error("Error while trying to update LipaNaMpesa details from the callback",e)
        res.status(503).send({
            message:"Something went wrong with the callback",
            error : e.message
        })
    }
}

export const confirmPayment = async(req, res) => {
    try{


        const url = "https://sandbox.safaricom.co.ke/mpesa/stkpushquery/v1/query"
        const auth = "Bearer " + req.safaricom_access_token

        const timestamp = getTimestamp()
        //shortcode + passkey + timestamp
        const password = new Buffer.from(process.env.BUSINESS_SHORT_CODE + process.env.PASS_KEY + timestamp).toString('base64')


        axios(
            {
                url: url,
                method: "POST",
                headers: {
                    "Authorization": auth
                },
                json: {
                    "BusinessShortCode":process.env.BUSINESS_SHORT_CODE,
                    "Password": password,
                    "Timestamp": timestamp,
                    "CheckoutRequestID": req.params.CheckoutRequestID,

                }
            },
            function (error, axios, body) {
                if (error) {
                    console.log(error)
                    res.status(503).send({
                        message:"Something went wrong while trying to create LipaNaMpesa details. Contact admin",
                        error : error
                    })
                } else {
                    res.status(200).json(body)
                }
            }
        )
    }catch (e) {
        console.error("Error while trying to create LipaNaMpesa details",e)
        res.status(503).send({
            message:"Something went wrong while trying to create LipaNaMpesa details. Contact admin",
            error : e
        })
    }
}