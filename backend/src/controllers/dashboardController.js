import { getDashboardSummary } from '../services/dashboardService.js';

export async function getDashboard(req, res, next) {
  try {
    const summary = await getDashboardSummary(req.user);
    res.status(200).json(summary);
  } catch (error) {
    next(error);
  }
}
