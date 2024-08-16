export const getUTCNow = () => {
  const current = new Date();
  return current.toISOString();
};

export const getQueryParameter = (param: string): string | null => {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get(param);
};

export const getDomainUrl = (): string => {
  const { protocol, host } = window.location;
  return `${protocol}//${host}`;
};

export const tailwindColorToHex: { [key: string]: string } = {
  "text-red-500": "#EF4444",
  "text-green-500": "#10B981",
  "text-yellow-500": "#F59E0B",
  "text-gray-900": "#111827",
  "text-primary-900": "#473BCE",
};
