const ORMfilterable = (query, fields) => {
  const filter = {};
  for (const field of fields) {
    if (query[field]) {
      filter[field] = { contains: query[field] };
    }
  }
  return filter;
};

export { ORMfilterable };
