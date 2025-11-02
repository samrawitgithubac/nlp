import * as crypto from 'crypto';

export function generateSecureNumericOtp(length = 6) {
        const digits = '0123456789';
        let otp = '';

        while (otp.length < length) {
            // Generate one random byte at a time
            const byte = crypto.randomBytes(1)[0];

            if (byte < 250) { // Only accept fair values (0–249)
                otp += digits[byte % 10];
            }
            // Else: discard and retry
        }

        return otp.padStart(length, '0');
    }