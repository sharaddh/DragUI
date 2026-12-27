import dotenv from "dotenv";
dotenv.config();

import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { Strategy as GithubStrategy } from "passport-github2";
import User from "../models/User.js";

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error);
  }
});

const hasValue = (value) =>
  typeof value === "string" &&
  value.trim().length > 0 &&
  !/^(your_|changeme|placeholder|xxx)/i.test(value.trim());

export const oauthProviders = {
  google: Boolean(
    hasValue(process.env.GOOGLE_CLIENT_ID) &&
      hasValue(process.env.GOOGLE_CLIENT_SECRET)
  ),
  github: Boolean(
    hasValue(process.env.GITHUB_CLIENT_ID) &&
      hasValue(process.env.GITHUB_CLIENT_SECRET)
  ),
};

const callbackURL = (provider) => {
  const path = `/api/auth/${provider}/callback`;
  const origin = process.env.RENDER_EXTERNAL_URL || process.env.PUBLIC_API_URL;
  return process.env[`${provider.toUpperCase()}_CALLBACK_URL`] ||
    (origin ? new URL(path, origin).href : path);
};

const findOrCreateOAuthUser = async (provider, profile) => {
  const providerField = provider === "google" ? "googleId" : "githubId";
  const providerId = profile.id;
  if (!providerId) throw new Error("Missing provider ID");
  const verified = profile.emails?.filter(entry => entry.verified === true) || [];
  const email = (verified.find(entry => entry.primary) || verified[0])?.value?.trim().toLowerCase();
  const avatar = profile.photos?.[0]?.value || undefined;
  const username =
    provider === "github"
      ? profile.username || email?.split("@")[0]
      : profile.displayName || email?.split("@")[0];

  let user = await User.findOne({ [providerField]: providerId });

  if (!user && email) {
    user = await User.findOne({ email });
    if (user?.[providerField]) throw new Error("Provider identity mismatch");
    if (user) user[providerField] = providerId;
  }

  if (!user) {
    user = new User({
      [providerField]: providerId,
      email,
      username: username?.slice(0, 50),
      avatar,
      provider,
      isVerified: Boolean(email),
    });
  } else {
    if (!user.avatar && avatar) user.avatar = avatar;
    if (!user.username && username) user.username = username.slice(0, 50);
  }

  await user.save();
  return user;
};

if (oauthProviders.google) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: callbackURL("google"),
        state: true,
      },
      async (_accessToken, _refreshToken, profile, done) => {
        try {
          done(null, await findOrCreateOAuthUser("google", profile));
        } catch (error) {
          done(error);
        }
      }
    )
  );
}

if (oauthProviders.github) {
  passport.use(
    new GithubStrategy(
      {
        clientID: process.env.GITHUB_CLIENT_ID,
        clientSecret: process.env.GITHUB_CLIENT_SECRET,
        callbackURL: callbackURL("github"),
        state: true,
        scope: ["user:email"],
        allRawEmails: true,
      },
      async (_accessToken, _refreshToken, profile, done) => {
        try {
          done(null, await findOrCreateOAuthUser("github", profile));
        } catch (error) {
          done(error);
        }
      }
    )
  );
}

export default passport;
