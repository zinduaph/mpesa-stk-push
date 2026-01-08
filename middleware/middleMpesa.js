import axios from "axios";


export const accessToken = (req, res, next) => {
    const url = "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials";
    const auth = "Basic " + new Buffer.from(
        process.env.SAFARICOM_CONSUMER_KEY + ":" + process.env.SAFARICOM_CONSUMER_SECRET

    ).toString("base64");
    console.log('Requesting access token from Safaricom');
    axios.get(url, {
        headers: {
            Authorization: auth
        }
    })
    .then((response) => {
        console.log('Access token obtained successfully');
        req.token = response.data.access_token;
        next();
    }).catch((error) => {
        console.error("Access token error:", error.response ? error.response.data : error.message);
        res.status(500).json({error: "Failed to obtain access token"});
    })

}