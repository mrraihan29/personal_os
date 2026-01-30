const { Client } = require('pg');

const client = new Client({
  connectionString: 'postgresql://postgres:postgres@localhost:5433/personal_os',
});

async function test() {
  try {
    await client.connect();
    console.log('Connected successfully!');
    await client.end();
    process.exit(0);
  } catch (err) {
    console.error('Connection failed:', err);
    process.exit(1);
  }
}

test();
