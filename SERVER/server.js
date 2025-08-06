const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mysql = require("mysql2/promise");
const { body, validationResult } = require("express-validator");
require('dotenv').config();
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret";

// Middleware
app.use(cors());
app.use(express.json());

// Database connection
const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "gym_management",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Authentication required" });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: "Invalid or expired token" });
    }

    req.user = user;
    next();
  });
};

// Role-based authorization middleware
const authorizeRole = (roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Access denied" });
    }
    next();
  };
};

// Auth routes
app.post(
  "/api/auth/register",
  [
    body("name").notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Valid email is required"),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
    body("role").isIn(["admin", "member"]).withMessage("Invalid role"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, password, role } = req.body;

    try {
      // Check if user already exists
      const [existingUsers] = await pool.query("SELECT * FROM users WHERE email = ?", [email]);

      if (existingUsers.length > 0) {
        return res.status(400).json({ message: "User with this email already exists" });
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      // Create user
      const [result] = await pool.query("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)", [
        name,
        email,
        hashedPassword,
        role,
      ]);

      // Create member profile if role is member
      if (role === "member") {
        await pool.query("INSERT INTO member_profiles (user_id, membership_type, member_since) VALUES (?, ?, NOW())", [
          result.insertId,
          "basic",
        ]);
      }

      res.status(201).json({ message: "User registered successfully" });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ message: "Server error" });
    }
  }
);

app.post(
  "/api/auth/login",
  [
    body("email").isEmail().withMessage("Valid email is required"),
    body("password").notEmpty().withMessage("Password is required"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    try {
      // Find user
      const [users] = await pool.query("SELECT * FROM users WHERE email = ?", [email]);

      if (users.length === 0) {
        return res.status(400).json({ message: "Invalid credentials" });
      }

      const user = users[0];

      // Check password
      const isMatch = await bcrypt.compare(password, user.password);

      if (!isMatch) {
        return res.status(400).json({ message: "Invalid credentials" });
      }

      // Create JWT token
      const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: "1d" });

      res.json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Server error" });
    }
  }
);

// Admin routes
app.get("/api/admin/stats", authenticateToken, authorizeRole(["admin"]), async (req, res) => {
  try {
    // Get total members
    const [membersResult] = await pool.query('SELECT COUNT(*) as count FROM users WHERE role = "member"');
    const totalMembers = membersResult[0].count;

    // Get present members (checked in)
    const [presentResult] = await pool.query("SELECT COUNT(*) as count FROM attendance WHERE check_out IS NULL");
    const presentMembers = presentResult[0].count;

    // Get total equipment
    const [equipmentResult] = await pool.query("SELECT COUNT(*) as count FROM equipment");
    const totalEquipment = equipmentResult[0].count;

    // Get pending payments
    const [paymentsResult] = await pool.query('SELECT COUNT(*) as count FROM payments WHERE status = "pending"');
    const pendingPayments = paymentsResult[0].count;

    res.json({
      totalMembers,
      presentMembers,
      totalEquipment,
      pendingPayments,
    });
  } catch (error) {
    console.error("Error fetching admin stats:", error);
    res.status(500).json({ message: "Server error" });
  }
});

app.get("/api/admin/members", authenticateToken, authorizeRole(["admin"]), async (req, res) => {
  try {
    const [members] = await pool.query(`
      SELECT u.id, u.name, u.email, mp.phone, mp.membership_type, mp.status
      FROM users u
      LEFT JOIN member_profiles mp ON u.id = mp.user_id
      WHERE u.role = 'member'
      ORDER BY u.name
    `);

    res.json(members);
  } catch (error) {
    console.error("Error fetching members:", error);
    res.status(500).json({ message: "Server error" });
  }
});

app.post(
  "/api/admin/members",
  authenticateToken,
  authorizeRole(["admin"]),
  [
    body("name").notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Valid email is required"),
    body("phone").notEmpty().withMessage("Phone is required"),
    body("membershipType").isIn(["basic", "premium", "vip"]).withMessage("Invalid membership type"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, phone, membershipType } = req.body;

    try {
      // Generate a random password
      const password = Math.random().toString(36).slice(-8);
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      // Start transaction
      const connection = await pool.getConnection();
      await connection.beginTransaction();

      try {
        // Create user
        const [userResult] = await connection.query(
          'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, "member")',
          [name, email, hashedPassword]
        );

        const userId = userResult.insertId;

        // Create member profile
        await connection.query(
          'INSERT INTO member_profiles (user_id, phone, membership_type, member_since, status) VALUES (?, ?, ?, NOW(), "active")',
          [userId, phone, membershipType]
        );

        await connection.commit();

        res.status(201).json({
          id: userId,
          name,
          email,
          phone,
          membershipType,
          status: "active",
        });
      } catch (error) {
        await connection.rollback();
        throw error;
      } finally {
        connection.release();
      }
    } catch (error) {
      console.error("Error adding member:", error);
      res.status(500).json({ message: "Server error" });
    }
  }
);

app.put("/api/admin/members/:id", authenticateToken, authorizeRole(["admin"]), async (req, res) => {
  const { id } = req.params;
  const { name, email, phone, membershipType } = req.body;

  try {
    // Start transaction
    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      // Update user
      await connection.query(
        "UPDATE users SET name = ?, email = ? WHERE id = ?",
        [name, email, id]
      );

      // Update member profile
      await connection.query(
        "UPDATE member_profiles SET phone = ?, membership_type = ? WHERE user_id = ?",
        [phone, membershipType, id]
      );

      await connection.commit();

      // Return updated member data
      const [updatedMember] = await connection.query(`
        SELECT u.id, u.name, u.email, mp.phone, mp.membership_type as membershipType, mp.status
        FROM users u
        LEFT JOIN member_profiles mp ON u.id = mp.user_id
        WHERE u.id = ?
      `, [id]);

      res.json(updatedMember[0]);
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error("Error updating member:", error);
    res.status(500).json({ message: "Server error" });
  }
});

app.delete("/api/admin/members/:id", authenticateToken, authorizeRole(["admin"]), async (req, res) => {
  const { id } = req.params;

  try {
    // Start transaction
    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      // Delete member profile
      await connection.query("DELETE FROM member_profiles WHERE user_id = ?", [id]);

      // Delete attendance records
      await connection.query("DELETE FROM attendance WHERE user_id = ?", [id]);

      // Delete payments
      await connection.query("DELETE FROM payments WHERE user_id = ?", [id]);

      // Delete user
      await connection.query("DELETE FROM users WHERE id = ?", [id]);

      await connection.commit();

      res.json({ message: "Member deleted successfully" });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error("Error deleting member:", error);
    res.status(500).json({ message: "Server error" });
  }
});

app.get("/api/admin/equipment", authenticateToken, authorizeRole(["admin"]), async (req, res) => {
  try {
    const [equipment] = await pool.query(`
      SELECT * FROM equipment ORDER BY name
    `);

    res.json(equipment);
  } catch (error) {
    console.error("Error fetching equipment:", error);
    res.status(500).json({ message: "Server error" });
  }
});

app.post(
  "/api/admin/equipment",
  authenticateToken,
  authorizeRole(["admin"]),
  [
    body("name").notEmpty().withMessage("Name is required"),
    body("category").notEmpty().withMessage("Category is required"),
    body("purchaseDate").isDate().withMessage("Valid purchase date is required"),
    body("condition").isIn(["excellent", "good", "fair", "poor", "maintenance"]).withMessage("Invalid condition"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, category, purchaseDate, condition } = req.body;

    try {
      const [result] = await pool.query(
        "INSERT INTO equipment (name, category, purchase_date, `condition`) VALUES (?, ?, ?, ?)",
        [name, category, purchaseDate, condition]
      );

      res.status(201).json({
        id: result.insertId,
        name,
        category,
        purchaseDate,
        condition,
      });
    } catch (error) {
      console.error("Error adding equipment:", error);
      res.status(500).json({ message: "Server error" });
    }
  }
);

app.put("/api/admin/equipment/:id", authenticateToken, authorizeRole(["admin"]), async (req, res) => {
  const { id } = req.params;
  const { name, category, purchaseDate, condition } = req.body;

  try {
    await pool.query(
      "UPDATE equipment SET name = ?, category = ?, purchase_date = ?, condition_status = ? WHERE id = ?",
      [name, category, purchaseDate, condition, id]
    );

    // Return updated equipment data
    const [updatedEquipment] = await pool.query(
      "SELECT id, name, category, purchase_date as purchaseDate, condition_status as condition FROM equipment WHERE id = ?",
      [id]
    );

    res.json(updatedEquipment[0]);
  } catch (error) {
    console.error("Error updating equipment:", error);
    res.status(500).json({ message: "Server error" });
  }
});

app.delete("/api/admin/equipment/:id", authenticateToken, authorizeRole(["admin"]), async (req, res) => {
  const { id } = req.params;

  try {
    await pool.query("DELETE FROM equipment WHERE id = ?", [id]);
    res.json({ message: "Equipment deleted successfully" });
  } catch (error) {
    console.error("Error deleting equipment:", error);
    res.status(500).json({ message: "Server error" });
  }
});

app.post(
  "/api/admin/announcements",
  authenticateToken,
  authorizeRole(["admin"]),
  [
    body("title").notEmpty().withMessage("Title is required"),
    body("content").notEmpty().withMessage("Content is required"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, content } = req.body;

    try {
      const [result] = await pool.query(
        "INSERT INTO announcements (title, content, created_by, created_at) VALUES (?, ?, ?, NOW())",
        [title, content, req.user.id]
      );

      res.status(201).json({
        id: result.insertId,
        title,
        content,
        createdAt: new Date(),
      });
    } catch (error) {
      console.error("Error creating announcement:", error);
      res.status(500).json({ message: "Server error" });
    }
  }
);

// Delete announcement
app.delete("/api/admin/announcements/:id", authenticateToken, authorizeRole(["admin"]), async (req, res) => {
  const { id } = req.params;

  try {
    await pool.query("DELETE FROM announcements WHERE id = ?", [id]);
    res.json({ message: "Announcement deleted successfully" });
  } catch (error) {
    console.error("Error deleting announcement:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get admin payments
app.get("/api/admin/payments", authenticateToken, authorizeRole(["admin"]), async (req, res) => {
  try {
    const [payments] = await pool.query(`
      SELECT p.*, u.name as memberName
      FROM payments p
      JOIN users u ON p.user_id = u.id
      ORDER BY p.created_at DESC
    `);

    // Get receipt URLs
    for (let payment of payments) {
      const [receipts] = await pool.query("SELECT receipt_url FROM receipts WHERE payment_id = ?", [payment.id]);
      payment.receipt_url = receipts.length > 0 ? receipts[0].receipt_url : null;
    }

    res.json(payments);
  } catch (error) {
    console.error("Error fetching payments:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Member routes
app.get("/api/member/info", authenticateToken, authorizeRole(["member"]), async (req, res) => {
  try {
    const [members] = await pool.query(
      `
      SELECT u.name, mp.membership_type, mp.member_since, mp.status
      FROM users u
      JOIN member_profiles mp ON u.id = mp.user_id
      WHERE u.id = ?
    `,
      [req.user.id]
    );

    if (members.length === 0) {
      return res.status(404).json({ message: "Member profile not found" });
    }

    // Check if member is currently checked in
    const [attendance] = await pool.query(
      `
      SELECT * FROM attendance 
      WHERE user_id = ? AND check_out IS NULL
      ORDER BY check_in DESC LIMIT 1
    `,
      [req.user.id]
    );

    const isCheckedIn = attendance.length > 0;
    const lastCheckIn = isCheckedIn ? attendance[0].check_in : null;

    res.json({
      ...members[0],
      isCheckedIn,
      lastCheckIn,
    });
  } catch (error) {
    console.error("Error fetching member info:", error);
    res.status(500).json({ message: "Server error" });
  }
});

app.post(
  "/api/member/attendance",
  authenticateToken,
  authorizeRole(["member"]),
  [body("action").isIn(["checkin", "checkout"]).withMessage("Invalid action")],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { action } = req.body;
    const userId = req.user.id;

    try {
      if (action === "checkin") {
        // Check if already checked in
        const [existing] = await pool.query("SELECT * FROM attendance WHERE user_id = ? AND check_out IS NULL", [
          userId,
        ]);

        if (existing.length > 0) {
          return res.status(400).json({ message: "Already checked in" });
        }

        // Create new attendance record
        const now = new Date();
        await pool.query("INSERT INTO attendance (user_id, check_in) VALUES (?, ?)", [userId, now]);

        res.json({ message: "Checked in successfully", timestamp: now });
      } else {
        // Find the active check-in
        const [existing] = await pool.query(
          "SELECT * FROM attendance WHERE user_id = ? AND check_out IS NULL ORDER BY check_in DESC LIMIT 1",
          [userId]
        );

        if (existing.length === 0) {
          return res.status(400).json({ message: "Not checked in" });
        }

        // Update the check-out time
        const now = new Date();
        await pool.query("UPDATE attendance SET check_out = ? WHERE id = ?", [now, existing[0].id]);

        res.json({ message: "Checked out successfully", timestamp: now });
      }
    } catch (error) {
      console.error("Error processing attendance:", error);
      res.status(500).json({ message: "Server error" });
    }
  }
);

// Get member attendance history
app.get("/api/member/attendance/history", authenticateToken, authorizeRole(["member"]), async (req, res) => {
  try {
    const [attendance] = await pool.query(
      `
      SELECT * FROM attendance 
      WHERE user_id = ? 
      ORDER BY check_in DESC
    `,
      [req.user.id]
    );

    res.json(attendance);
  } catch (error) {
    console.error("Error fetching attendance history:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get member payments
app.get("/api/member/payments", authenticateToken, authorizeRole(["member"]), async (req, res) => {
  try {
    const [payments] = await pool.query(
      `
      SELECT * FROM payments 
      WHERE user_id = ? 
      ORDER BY created_at DESC
    `,
      [req.user.id]
    );

    // Get receipt URLs
    for (let payment of payments) {
      const [receipts] = await pool.query("SELECT receipt_url FROM receipts WHERE payment_id = ?", [payment.id]);
      payment.receipt_url = receipts.length > 0 ? receipts[0].receipt_url : null;
    }

    res.json(payments);
  } catch (error) {
    console.error("Error fetching payments:", error);
    res.status(500).json({ message: "Server error" });
  }
});

app.get("/api/announcements", authenticateToken, async (req, res) => {
  try {
    const [announcements] = await pool.query(`
      SELECT a.id, a.title, a.content, a.created_at as createdAt, u.name as createdBy
      FROM announcements a
      JOIN users u ON a.created_by = u.id
      ORDER BY a.created_at DESC
    `);

    res.json(announcements);
  } catch (error) {
    console.error("Error fetching announcements:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Stripe Checkout session for registration
app.post("/api/payments/create-checkout-session", async (req, res) => {
  const { plan, userDetails } = req.body;

  // Define plan pricing
  const planPricing = {
    basic: { price: 390000, name: "Basic Membership" }, // LKR 3,900.00 in cents
    premium: { price: 590000, name: "Premium Membership" }, // LKR 5,900.00 in cents
    vip: { price: 990000, name: "VIP Membership" } // LKR 9,900.00 in cents
  };

  if (!planPricing[plan]) {
    return res.status(400).json({ message: "Invalid plan selected" });
  }

  try {
    // Check if user already exists
    const [existingUsers] = await pool.query("SELECT * FROM users WHERE email = ?", [userDetails.email]);
    
    if (existingUsers.length > 0) {
      return res.status(400).json({ message: "User with this email already exists. Please login instead." });
    }

    // Check for any pending sessions for this email (to prevent multiple checkouts)
    const [pendingPayments] = await pool.query(
      "SELECT p.* FROM payments p JOIN users u ON p.user_id = u.id WHERE u.email = ? AND p.status = 'pending'",
      [userDetails.email]
    );

    if (pendingPayments.length > 0) {
      return res.status(400).json({ message: "A payment is already pending for this email. Please complete the existing payment or contact support." });
    }

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'lkr',
            product_data: {
              name: planPricing[plan].name,
              description: `Monthly gym membership - ${planPricing[plan].name}`,
            },
            unit_amount: planPricing[plan].price,
            recurring: {
              interval: 'month',
            },
          },
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${process.env.CLIENT_URL || 'https://power-fitness.web.app'}/registration-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.CLIENT_URL || 'https://power-fitness.web.app'}/register?plan=${plan}`,
      customer_email: userDetails.email, // Add customer email to prevent duplicate accounts
      metadata: {
        plan: plan,
        userDetails: JSON.stringify(userDetails)
      }
    });

    res.json({ url: session.url });
  } catch (error) {
    console.error("Error creating checkout session:", error);
    res.status(500).json({ message: "Payment processing error" });
  }
});

// Handle successful registration after payment
app.post("/api/auth/register-after-payment", async (req, res) => {
  const { sessionId } = req.body;

  try {
    // Retrieve the checkout session from Stripe
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    
    if (session.payment_status !== 'paid') {
      return res.status(400).json({ message: "Payment not completed" });
    }

    // Get user details from session metadata
    const { plan } = session.metadata;
    const userDetails = JSON.parse(session.metadata.userDetails);

    // Check if user already exists (in case of duplicate calls)
    const [existingUsers] = await pool.query("SELECT * FROM users WHERE email = ?", [userDetails.email]);
    
    if (existingUsers.length > 0) {
      // User already exists, just return login token
      const existingUser = existingUsers[0];
      
      // Create JWT token for login
      const token = jwt.sign(
        { id: existingUser.id, email: existingUser.email, role: existingUser.role },
        JWT_SECRET,
        { expiresIn: "1d" }
      );

      return res.json({
        token,
        user: {
          id: existingUser.id,
          name: existingUser.name,
          email: existingUser.email,
          role: existingUser.role,
        },
        message: "Login successful - account already exists"
      });
    }

    // Check if this session has already been processed
    const [existingPayments] = await pool.query(
      "SELECT * FROM payments WHERE payment_intent_id = ?",
      [session.payment_intent]
    );

    if (existingPayments.length > 0) {
      // Payment already processed, find the user and return login token
      const [users] = await pool.query("SELECT * FROM users WHERE id = ?", [existingPayments[0].user_id]);
      
      if (users.length > 0) {
        const user = users[0];
        const token = jwt.sign(
          { id: user.id, email: user.email, role: user.role },
          JWT_SECRET,
          { expiresIn: "1d" }
        );

        return res.json({
          token,
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
          },
          message: "Login successful - payment already processed"
        });
      }
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(userDetails.password, salt);

    // Start transaction
    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      // Create user
      const [userResult] = await connection.query(
        "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
        [userDetails.name, userDetails.email, hashedPassword, "member"]
      );

      const userId = userResult.insertId;

      // Create member profile
      await connection.query(
        "INSERT INTO member_profiles (user_id, phone, membership_type, member_since, status) VALUES (?, ?, ?, NOW(), ?)",
        [userId, userDetails.phone, plan, "active"]
      );

      // Record the payment
      await connection.query(
        "INSERT INTO payments (user_id, amount, description, payment_intent_id, status, created_at) VALUES (?, ?, ?, ?, ?, NOW())",
        [userId, session.amount_total / 100, `${plan} membership registration`, session.payment_intent, "completed"]
      );

      await connection.commit();

      // Create JWT token for immediate login
      const token = jwt.sign(
        { id: userId, email: userDetails.email, role: "member" },
        JWT_SECRET,
        { expiresIn: "1d" }
      );

      res.json({
        token,
        user: {
          id: userId,
          name: userDetails.name,
          email: userDetails.email,
          role: "member",
        },
        message: "Registration completed successfully"
      });

    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }

  } catch (error) {
    console.error("Error completing registration:", error);
    res.status(500).json({ message: "Server error during registration completion" });
  }
});

// Payment routes with Stripe integration
app.post("/api/payments/create-payment-intent", authenticateToken, async (req, res) => {
  const { amount, description } = req.body;

  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount * 100, // Stripe uses cents
      currency: "lkr",
      description,
      metadata: {
        userId: req.user.id,
      },
    });

    // Record the payment in our database
    await pool.query(
      "INSERT INTO payments (user_id, amount, description, payment_intent_id, status, created_at) VALUES (?, ?, ?, ?, ?, NOW())",
      [req.user.id, amount, description, paymentIntent.id, "pending"]
    );

    res.json({
      clientSecret: paymentIntent.client_secret,
    });
  } catch (error) {
    console.error("Error creating payment intent:", error);
    res.status(500).json({ message: "Payment processing error" });
  }
});

// Stripe webhook endpoint
app.post("/api/payments/webhook", express.raw({ type: "application/json" }), async (req, res) => {
  const sig = req.headers["stripe-signature"];
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET || "whsec_your_webhook_secret";

  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
  } catch (err) {
    console.error("Webhook signature verification failed:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  if (event.type === "payment_intent.succeeded") {
    const paymentIntent = event.data.object;

    // Update payment status in our database
    await pool.query("UPDATE payments SET status = ?, updated_at = NOW() WHERE payment_intent_id = ?", [
      "completed",
      paymentIntent.id,
    ]);

    // Generate receipt
    await pool.query(
      "INSERT INTO receipts (payment_id, receipt_url, created_at) VALUES ((SELECT id FROM payments WHERE payment_intent_id = ?), ?, NOW())",
      [paymentIntent.id, paymentIntent.charges.data[0]?.receipt_url || ""]
    );
  }

  res.json({ received: true });
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date() });
});

// Start server (only in development or when not in Vercel)
if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

// Export the Express app for Vercel
module.exports = app;