import 'dotenv/config';
process.env.NODE_ENV = 'development';
process.env.SUMMARY_DEMO = '1';
const { createApp } = await import('./src/app.js');
createApp().listen(5000, '127.0.0.1', () => console.log('Sample API on http://127.0.0.1:5000'));
