/**
 * Extracts pagination + sorting params from req.query.
 * Usage: const { skip, limit, sort, page } = paginate(req.query);
 */
const paginate = (query = {}) => {
  const page = Math.max(1, parseInt(query.page) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit) || 10));
  const skip = (page - 1) * limit;

  // Sort: "field" = asc, "-field" = desc
  const sortField = query.sort || "-createdAt";
  const sort = sortField.startsWith("-")
    ? { [sortField.slice(1)]: -1 }
    : { [sortField]: 1 };

  return { page, limit, skip, sort };
};

/**
 * Builds a paginated response envelope.
 */
const paginatedResponse = (res, data, total, page, limit) => {
  return res.status(200).json({
    success: true,
    total,
    page,
    pages: Math.ceil(total / limit),
    limit,
    data,
  });
};

module.exports = { paginate, paginatedResponse };
