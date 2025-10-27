import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS for your Vercel domain
app.use(cors({
  origin: '*', // In production, replace with your Vercel domain
  methods: ['POST', 'OPTIONS'],
  credentials: true
}));

app.use(express.json());

// Health check endpoint
app.get('/', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Flip Proxy Server Running',
    timestamp: new Date().toISOString()
  });
});

// Proxy endpoint for Flip API
app.post('/flip-proxy', async (req, res) => {
  try {
    const { formData, authHeader, apiEndpoint } = req.body;

    if (!formData || !authHeader) {
      return res.status(400).json({
        success: false,
        message: 'Missing formData or authHeader'
      });
    }

    console.log('🔄 Proxying request to Flip API...');
    console.log('📤 Endpoint:', apiEndpoint || 'https://bigflip.id/api/v2/pwf/bill');
    
    const flipResponse = await fetch(
      apiEndpoint || 'https://bigflip.id/api/v2/pwf/bill',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Authorization': authHeader,
        },
        body: formData,
      }
    );

    console.log('📊 Flip response status:', flipResponse.status);
    
    const responseText = await flipResponse.text();
    console.log('📥 Flip response:', responseText);

    // Forward the response
    res.status(flipResponse.status).send(responseText);

  } catch (error) {
    console.error('❌ Proxy error:', error);
    res.status(500).json({
      success: false,
      message: 'Proxy server error',
      error: error.message
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Flip Proxy Server running on port ${PORT}`);
  console.log(`📍 Health check: http://localhost:${PORT}/`);
  console.log(`🔗 Proxy endpoint: http://localhost:${PORT}/flip-proxy`);
});
