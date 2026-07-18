const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

export function checkRateLimit(userId: string): { success: boolean; message?: string } {
  const now = Date.now();
  const limit = 5;
  const windowMs = 10 * 60 * 1000; // 10 minutes
  
  const userRecord = rateLimitMap.get(userId);
  
  if (!userRecord) {
    rateLimitMap.set(userId, { count: 1, resetTime: now + windowMs });
    return { success: true };
  }
  
  // If window has passed, reset the bucket
  if (now > userRecord.resetTime) {
    rateLimitMap.set(userId, { count: 1, resetTime: now + windowMs });
    return { success: true };
  }
  
  // If count is at or above limit, deny request
  if (userRecord.count >= limit) {
    const minutesLeft = Math.ceil((userRecord.resetTime - now) / 60000);
    return {
      success: false,
      message: `Rate limit exceeded. Maximum 5 analysis evaluations allowed every 10 minutes. Please try again in ${minutesLeft} minute(s).`,
    };
  }
  
  // Increment and allow
  userRecord.count += 1;
  return { success: true };
}
