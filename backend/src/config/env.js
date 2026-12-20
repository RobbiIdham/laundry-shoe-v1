import dotenv from "dotenv";

dotenv.config();

// .en yang wajib diisi 
const requiredVars = [
    "DB_HOST",
    "DB_USER",
    "DB_PASSWORD",
    "DB_NAME"
];

// perulangan untuk mengecek apakah konfigurasi sudah sesaui atau belum
for (const key of requiredVars) {
    if(!process.env[key]){
        throw new Error(`Konfigurasi lingkungan wajib belum diisi: ${key}`);
    }
}

// konfigurasi agar env dapat digunakan di file lain
export const env = {
    port: Number(process.env.PORT) || 5000,
    nodeEnv: process.env.NODE_ENV || 'development',
    corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    db:{
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT) || 5432,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
    },
};