import express from 'express';
import { confirmPayment, lipaMpesaOnline, stkPushCallback,  } from '../controller/controlLipaMpesa.js';
import { accessToken } from '../middleware/middleMpesa.js';

const router = express.Router();

router.post('/lipa-mpesa-online', accessToken,lipaMpesaOnline)
router.post('/stkpushcallback', accessToken, stkPushCallback)
router.get('/confirm-payment/:CheckoutRequestID', accessToken, confirmPayment)


export default router;
