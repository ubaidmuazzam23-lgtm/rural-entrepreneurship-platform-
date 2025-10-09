import express from 'express';
import User from '../models/User.js';

const router = express.Router();

// POST /api/users/sync - Sync user from Clerk to MongoDB
router.post('/sync', async (req, res) => {
  try {
    const { clerkId, email, firstName, lastName, profileImage } = req.body;

    // Validate required fields
    if (!clerkId || !email) {
      return res.status(400).json({ 
        error: 'Missing required fields: clerkId and email' 
      });
    }

    // Check if user already exists
    let user = await User.findOne({ clerkId });

    if (user) {
      // User exists, update their info
      user.email = email;
      user.firstName = firstName || user.firstName;
      user.lastName = lastName || user.lastName;
      user.profileImage = profileImage || user.profileImage;
      await user.save();
      
      console.log('✅ User updated:', email);
      return res.status(200).json({ 
        message: 'User updated', 
        user,
        isNew: false 
      });
    }

    // User doesn't exist, create new user
    user = await User.create({
      clerkId,
      email,
      firstName: firstName || '',
      lastName: lastName || '',
      profileImage: profileImage || '',
      subscription: {
        plan: 'free',
        status: 'trial',
        startDate: new Date()
      }
    });

    console.log('✅ New user created in MongoDB:', email);
    return res.status(201).json({ 
      message: 'User created', 
      user,
      isNew: true 
    });

  } catch (error) {
    console.error('❌ Error syncing user:', error);
    res.status(500).json({ 
      error: 'Failed to sync user',
      details: error.message 
    });
  }
});

// GET /api/users/:clerkId - Get user by Clerk ID
router.get('/:clerkId', async (req, res) => {
  try {
    const user = await User.findOne({ clerkId: req.params.clerkId });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.status(200).json({ user });
  } catch (error) {
    console.error('❌ Error fetching user:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// PUT /api/users/:clerkId - Update user
router.put('/:clerkId', async (req, res) => {
  try {
    const user = await User.findOneAndUpdate(
      { clerkId: req.params.clerkId },
      req.body,
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.status(200).json({ 
      message: 'User updated',
      user 
    });
  } catch (error) {
    console.error('❌ Error updating user:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// GET /api/users - Get all users (for admin)
router.get('/', async (req, res) => {
  try {
    const users = await User.find().select('-__v').sort({ createdAt: -1 });
    
    res.status(200).json({ 
      count: users.length,
      users 
    });
  } catch (error) {
    console.error('❌ Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

export default router;