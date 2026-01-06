const mongoose = require('mongoose');
const { clearDb } = require('./helper');

beforeAll(async () => {
  await mongoose.connect(process.env.DB_CONNECTION_STRING);
}, 100000);

beforeEach(async () => {
  await clearDb();
});

afterAll(async () => {
  await mongoose.connection.close();
}, 100000);
