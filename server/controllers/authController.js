const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const cosmosService = require('../services/cosmosService');

const authController = {
  login: async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ 
          success: false, 
          message: "Email and password are required" 
        });
      }

      const user = await cosmosService.getUserByEmail(email);
      
      if (!user) {
        return res.status(401).json({ 
          success: false, 
          message: "Invalid credentials" 
        });
      }

      const isMatch = await bcrypt.compare(password, user.passwordHash);
      
      if (!isMatch) {
        return res.status(401).json({ 
          success: false, 
          message: "Invalid credentials" 
        });
      }

      // Set session data
      req.session.user = {
        id: user.id,
        email: user.email,
        username: user.username
      };

      return res.json({ 
        success: true, 
        user: {
          id: user.id,
          email: user.email,
          username: user.username
        }
      });
    } catch (err) {
      console.error('Login error:', err);
      return res.status(500).json({ 
        success: false, 
        message: "Login failed",
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  },

  signup: async (req, res) => {
    try {
      const { name, username, email, password } = req.body;
      
      // Validate required fields
      if (!name || !username || !email || !password) {
        return res.status(400).json({ 
          success: false, 
          message: "All fields are required" 
        });
      }

      // Check for existing users
      const { emailExists, usernameExists } = await cosmosService.checkUserExists(email, username);
      
      if (emailExists || usernameExists) {
        return res.status(400).json({ 
          success: false, 
          message: emailExists 
            ? 'Email already exists' 
            : 'Username already taken'
        });
      }

      // Create new user
      const hashedPassword = await bcrypt.hash(password, 12);
      const [firstName, ...lastNameParts] = name.split(' ');
      
      const newUser = {
        id: uuidv4(),
        email,
        username,
        passwordHash: hashedPassword,
        profile: {
          firstName,
          lastName: lastNameParts.join(' ') || '',
          createdAt: new Date().toISOString()
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const createdUser = await cosmosService.createUser(newUser);

      return res.status(201).json({ 
        success: true,
        message: 'Account created successfully',
        user: {
          id: createdUser.id,
          email: createdUser.email,
          username: createdUser.username
        }
      });
    } catch (err) {
      console.error('Signup error:', err);
      return res.status(500).json({ 
        success: false, 
        message: 'Account creation failed',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  },
   
  logout: (req, res) => {
    req.session.destroy(err => {
      if (err) {
        console.error('Logout error:', err);
        return res.status(500).json({ success: false });
      }
      res.clearCookie('connect.sid');
      return res.json({ success: true });
    });
  }
};

module.exports = authController;