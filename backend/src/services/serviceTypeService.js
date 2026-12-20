import pool from '../config/db.js'

export async function getAllServiceTypes() {
    const result = await pool.query('SELECT id, code, name, price, duration_hours FROM service_types ORDER BY id ASC');

    return result.rows;
}