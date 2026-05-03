export const generateToken = (user, message, statusCode, res) => {
  const token = user.generateJsonWebToken();

  const isProduction = process.env.NODE_ENV === "production";

  res
    .status(statusCode)
    .cookie("token", token, {
      expires: new Date(
        Date.now() + process.env.COOKIE_EXPIRE * 24 * 60 * 60 * 1000
      ),
      httpOnly: true,
      // Cross-domain cookies (Railway backend <-> Vercel frontend) require:
      sameSite: isProduction ? "none" : "lax",
      secure: isProduction ? true : false,
    })
    .json({
      success: true,
      message,
      user,
      token,
    });
};
