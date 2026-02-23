export default {
  configure: jest.fn(),
  getOfferings: jest.fn(),
  getCustomerInfo: jest.fn(),
  purchasePackage: jest.fn(),
  restorePurchases: jest.fn(),
};
export const LOG_LEVEL = { DEBUG: "DEBUG", INFO: "INFO" };
