require('dotenv').config();
const app = require('./src/app');

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`🚀 API EV03 - Transacciones corriendo en http://localhost:${PORT}`);
});
