export const getUTCNow = () => {
  const current = new Date();
  return current.toISOString();
};
