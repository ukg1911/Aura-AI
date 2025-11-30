const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// Routes
const userRoutes = require('./routes/user');
const userAgentRoutes = require('./routes/userAgent');
const marketerRoutes = require('./routes/marketer');
const dashboardRoutes = require('./routes/dashboard');
const adsRoutes = require('./routes/ads'); // Added by instruction

// New API v1 routes
const offersRoutes = require('./routes/offers');
const paymentRoutes = require('./routes/payment');
const walletRoutes = require('./routes/wallet'); // Added by instruction
const webhookRoutes = require('./routes/webhook');
const mockRoutes = require('./routes/mock');

// API v1 route structure
app.use('/api/v1/user', userRoutes);
app.use('/api/v1/marketer', marketerRoutes);
app.use('/api/v1/ads', adsRoutes);
app.use('/api/v1/offers', offersRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);
app.use('/api/v1/payment-source', paymentRoutes);
app.use('/api/v1/wallet', walletRoutes);
app.use('/api/v1/webhook', webhookRoutes);
app.use('/api/v1/_mock', mockRoutes);

const PORT = process.env.PORT || 4000;

const { sequelize } = require('./models');

// Error handling middleware
app.use((err, _req, res, _next) => {
    console.error('Error:', err);
    res.status(500).json({
        error: err.message || 'Internal server error',
        success: false
    });
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
    console.error('Uncaught Exception:', error);
});

// Sync Database and Start Server
sequelize.sync({ alter: true }).then(() => {
    console.log('✅ Database synced successfully');

    const server = app.listen(PORT, () => {
        console.log(`Aura Backend running on port ${PORT}`);
        console.log(`Masumi Registry: ${process.env.MASUMI_REGISTRY_URL}`);
        console.log(`Masumi Payment: ${process.env.MASUMI_PAYMENT_URL}`);
    });

    // Handle server errors
    server.on('error', (err) => {
        if (err.code === 'EADDRINUSE') {
            console.error(`❌ Port ${PORT} is already in use. Please use a different port or kill the process using it.`);
            process.exit(1);
        } else {
            console.error('❌ Server error:', err);
        }
    });
}).catch(err => {
    console.error('❌ Database sync failed:', err);
    process.exit(1);
});
