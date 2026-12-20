import { getAllServiceTypes } from '../services/serviceTypeService.js';

export async function indexServices(req, res, next) {
  try {
    const services = await getAllServiceTypes();
    res.json({ data: services });
  } catch (err) {
    next(err);
  }
}