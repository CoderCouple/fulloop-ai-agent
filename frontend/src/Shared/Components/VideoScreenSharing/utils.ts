import { SignJWT } from "jose";

interface TokenGeneratorProps {
  channelCids?: string[] | null;
  callCids?: string[] | null;
  role?: string | null;
  userId?: string | null;
  expiration?: number | null;
  apiSecret: string;
}

export const generateToken = async ({
  channelCids,
  callCids,
  role,
  userId,
  expiration,
  apiSecret,
}: TokenGeneratorProps): Promise<string> => {
  const now = Math.floor(Date.now() / 1000);
  let claims: { [key: string]: any } = {
    iat: now,
  };

  if (channelCids) {
    claims.channel_cids = channelCids;
  }

  if (callCids) {
    claims.call_cids = callCids;
  }

  if (role) {
    claims.role = role;
  }

  if (userId) {
    claims.user_id = userId;
  }

  if (expiration) {
    claims.exp = now + expiration;
  }

  const secret = new TextEncoder().encode(apiSecret);
  const jwt = await new SignJWT(claims)
    .setProtectedHeader({ alg: "HS256" })
    .sign(secret);

  return jwt;
};
