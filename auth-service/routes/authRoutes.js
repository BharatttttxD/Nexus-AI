const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { verifyIdToken } = require('../config/firebase');
const { getRedisClient } = require('../config/redis');

// Cache TTL: 15 minutes
const CACHE_TTL = 15 * 60;

/**
 * Helper to cache user object in Redis
 */
async function cacheUser(user) {
  try {
    const redis = await getRedisClient();
    if (redis && redis.isOpen) {
      const uid = user.firebaseUid || user.uid;
      const userPayload = {
        uid: uid,
        firebaseUid: uid,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
        plan: user.plan,
        creditsRemaining: user.creditsRemaining,
        isGuest: !!user.isGuest
      };
      await redis.setEx(`user:${uid}`, CACHE_TTL, JSON.stringify(userPayload));
    }
  } catch (err) {
    console.warn('[Redis Cache Error]:', err.message);
  }
}

/**
 * Helper to invalidate user object in Redis
 */
async function invalidateUserCache(uid) {
  try {
    const redis = await getRedisClient();
    if (redis && redis.isOpen) {
      await redis.del(`user:${uid}`);
    }
  } catch (err) {
    console.warn('[Redis Cache Invalidation Error]:', err.message);
  }
}

/**
 * POST /verify-token
 * Authenticates Firebase ID Token or Demo token, upserts User record, and returns user profile
 */
router.post('/verify-token', async (req, res) => {
  try {
    const { idToken, user: clientUserData } = req.body;

    if (!idToken) {
      return res.status(400).json({ success: false, error: 'Token is required' });
    }

    let decoded;
    try {
      decoded = await verifyIdToken(idToken);
    } catch (err) {
      // If client supplied user data alongside token in local test
      if (clientUserData && clientUserData.uid) {
        decoded = clientUserData;
      } else {
        return res.status(401).json({ success: false, error: 'Invalid or expired authentication token' });
      }
    }

    const firebaseUid = decoded.uid || decoded.sub;
    const email = decoded.email || (clientUserData && clientUserData.email) || `user_${firebaseUid.substring(0, 6)}@nexusai.dev`;
    const name = decoded.name || (clientUserData && clientUserData.name) || 'Nexus User';
    const avatar = decoded.picture || (clientUserData && clientUserData.photoURL) || `https://api.dicebear.com/7.x/identicon/svg?seed=${firebaseUid}`;

    let user = await User.findOne({ firebaseUid });

    if (!user) {
      user = await User.create({
        firebaseUid,
        email,
        name,
        avatar,
        plan: 'free',
        creditsRemaining: 50,
        isGuest: !!decoded.isGuest
      });
      console.log(`[Auth Service] New user created: ${email} (${firebaseUid})`);
    } else {
      // Update any updated profile details
      user.name = name || user.name;
      user.avatar = avatar || user.avatar;
      await user.save();
    }

    await cacheUser(user);

    return res.json({
      success: true,
      user: {
        uid: user.firebaseUid,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
        plan: user.plan,
        creditsRemaining: user.creditsRemaining,
        isGuest: user.isGuest
      }
    });
  } catch (error) {
    console.error('[Verify Token Error]:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * POST /guest-login
 * Instantly logs in a guest demo user without needing any Firebase configuration
 */
router.post('/guest-login', async (req, res) => {
  try {
    const guestUid = `demo_guest_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const guestUser = await User.create({
      firebaseUid: guestUid,
      email: `guest_${guestUid.substring(11, 19)}@nexusai.dev`,
      name: 'Demo Explorer',
      avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${guestUid}`,
      plan: 'free',
      creditsRemaining: 50,
      isGuest: true
    });

    await cacheUser(guestUser);

    res.json({
      success: true,
      token: guestUid,
      user: {
        uid: guestUser.firebaseUid,
        email: guestUser.email,
        name: guestUser.name,
        avatar: guestUser.avatar,
        plan: guestUser.plan,
        creditsRemaining: guestUser.creditsRemaining,
        isGuest: true
      }
    });
  } catch (error) {
    console.error('[Guest Login Error]:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /profile/:uid
 * Returns the user's profile and current credit balance
 */
router.get('/profile/:uid', async (req, res) => {
  try {
    const { uid } = req.params;

    // Check Redis cache first
    try {
      const redis = await getRedisClient();
      if (redis && redis.isOpen) {
        const cached = await redis.get(`user:${uid}`);
        if (cached) {
          const cachedUser = JSON.parse(cached);
          const userObj = {
            uid: cachedUser.uid || cachedUser.firebaseUid || uid,
            firebaseUid: cachedUser.firebaseUid || cachedUser.uid || uid,
            email: cachedUser.email,
            name: cachedUser.name,
            avatar: cachedUser.avatar,
            plan: cachedUser.plan,
            creditsRemaining: cachedUser.creditsRemaining,
            isGuest: !!cachedUser.isGuest
          };
          return res.json({ success: true, user: userObj, cached: true });
        }
      }
    } catch (err) {
      console.warn('[Redis Read Cache Warning]:', err.message);
    }

    const user = await User.findOne({ firebaseUid: uid });
    if (!user) {
      return res.status(404).json({ success: false, error: 'User profile not found' });
    }

    await cacheUser(user);

    res.json({
      success: true,
      user: {
        uid: user.firebaseUid,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
        plan: user.plan,
        creditsRemaining: user.creditsRemaining,
        isGuest: user.isGuest
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * POST /deduct-credit
 * Decrements user credits on AI run unless user is on Pro plan
 */
router.post('/deduct-credit', async (req, res) => {
  try {
    const { uid } = req.body;
    if (!uid) {
      return res.status(400).json({ success: false, error: 'User ID is required' });
    }

    const user = await User.findOne({ firebaseUid: uid });
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    // Pro members have unlimited agent executions
    if (user.plan === 'pro') {
      return res.json({
        success: true,
        plan: 'pro',
        creditsRemaining: 999999,
        unlimited: true
      });
    }

    if (user.creditsRemaining <= 0) {
      return res.status(403).json({
        success: false,
        error: 'You have exhausted your free credits. Please upgrade to Pro for unlimited multi-agent access.',
        creditsRemaining: 0
      });
    }

    user.creditsRemaining = Math.max(0, user.creditsRemaining - 1);
    await user.save();
    await cacheUser(user);

    res.json({
      success: true,
      plan: user.plan,
      creditsRemaining: user.creditsRemaining
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * POST /update-plan
 * Upgrades user to Pro plan (Called by payment-service)
 */
router.post('/update-plan', async (req, res) => {
  try {
    const { uid, plan } = req.body;
    if (!uid) {
      return res.status(400).json({ success: false, error: 'User ID required' });
    }

    const user = await User.findOne({ firebaseUid: uid });
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    user.plan = plan || 'pro';
    if (user.plan === 'pro') {
      user.creditsRemaining = 999999;
    }
    await user.save();

    await invalidateUserCache(uid);
    await cacheUser(user);

    res.json({
      success: true,
      message: `User upgraded to ${user.plan} plan successfully`,
      user: {
        uid: user.firebaseUid,
        email: user.email,
        plan: user.plan,
        creditsRemaining: user.creditsRemaining
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
