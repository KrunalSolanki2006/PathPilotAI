import { asyncHandler } from '../utils/apiError.js';
import { getDashboardSummary } from '../services/dashboardService.js';

export const getSummary = asyncHandler(async (req, res) => {
  const data = await getDashboardSummary(req.user._id);
  res.status(200).json({
    success: true,
    data,
  });
});
