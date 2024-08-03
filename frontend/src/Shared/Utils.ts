export const getUTCNow = () => {
  const current = new Date();
  return current.toISOString();
};

export const getQueryParameter = (param: string): string | null => {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get(param);
};
