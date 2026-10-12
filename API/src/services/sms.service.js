const SMS_BASE_URL = process.env.SMS_BASE_URL || 'http://smsjust.com/sms/user/urlsms.php';
const SMS_API_KEY = process.env.SMS_API_KEY;
const SMS_SENDER_ID = process.env.SMS_SENDER_ID;
const SMS_DLT_TEMPLATE_ID = process.env.SMS_DLT_TEMPLATE_ID;

function buildOtpMessage(otp) {
  return `Your OTP is ${otp} to register/access AMP World App for the National Talent Search. OTP is valid for 10 minutes. Regards, Team AMP`;
}

function toBareTenDigit(mobileNumber) {
  const digitsOnly = String(mobileNumber || '').replace(/\D/g, '');
  if (digitsOnly.length === 12 && digitsOnly.startsWith('91')) {
    return digitsOnly.slice(2);
  }
  if (digitsOnly.length === 11 && digitsOnly.startsWith('0')) {
    return digitsOnly.slice(1);
  }
  return digitsOnly.slice(-10);
}

async function sendOtpSms(mobileNumber, otp) {
  if (!SMS_API_KEY || !SMS_SENDER_ID || !SMS_DLT_TEMPLATE_ID) {
    console.log(`[SMS STUB] OTP for ${mobileNumber}: ${otp}`);
    return { success: true, stub: true };
  }

  const destMobileNo = toBareTenDigit(mobileNumber);
  const message = buildOtpMessage(otp);

  const url = new URL(SMS_BASE_URL);
  url.searchParams.set('apikey', SMS_API_KEY);
  url.searchParams.set('senderid', SMS_SENDER_ID);
  url.searchParams.set('message', message);
  url.searchParams.set('dest_mobileno', destMobileNo);
  url.searchParams.set('msgtype', 'txt');
  url.searchParams.set('response', 'Y');
  url.searchParams.set('dlttempid', SMS_DLT_TEMPLATE_ID);

  const redactedUrl = url.toString().replace(SMS_API_KEY, 'REDACTED');
  console.log('[SMS] Dispatching to:', redactedUrl);

  try {
    const response = await fetch(url.toString(), { method: 'GET' });
    const responseText = await response.text();

    console.log('[SMS] Provider response body:', responseText);

    if (!response.ok) {
      throw new Error(`SMS provider request failed: ${response.status} ${responseText}`);
    }

    return { success: true, stub: false, providerResponse: responseText };
  } catch (error) {
    console.error(`[SMS] Failed to send SMS to ${destMobileNo}:`, error.message);
    return { success: false, error: error.message };
  }
}

class SmsService {
  async sendOtpSms(mobile, otp) {
    return sendOtpSms(mobile, otp);
  }
}

const smsServiceInstance = new SmsService();
smsServiceInstance.sendOtpSms = sendOtpSms;
module.exports = smsServiceInstance;
module.exports.sendOtpSms = sendOtpSms;