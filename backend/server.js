import dotenv from 'dotenv';
dotenv.config();

import app from './src/app.js';
import { testConnection } from './src/config/db.js';

const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
  console.log(`lifeline backend listening on port ${PORT}`);
  await testConnection(); // logs success/failure, doesn't crash server if DB isn't up yet
});
