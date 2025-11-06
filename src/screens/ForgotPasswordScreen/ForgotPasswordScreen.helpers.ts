export const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateEmail = (value: string): boolean => {
  return emailRegex.test(value);
};
