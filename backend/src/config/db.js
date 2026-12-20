import pg from 'pg';
import { env } from './env.js';

const { Pool } = pg;

const pool = new Pool({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    database: env.db.database,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
});


// cek error pada pool
pool.on('error', (err) => {
    console.error(`Unexpected error pada idle client PostgreSQL: ${err}`);
});

// export agar function pool dapat digunakan di file lain
export default pool;