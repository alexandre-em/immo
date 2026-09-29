let store = {};

module.exports = {
  setGenericPassword: jest.fn((username, password, options) => {
    const service = (options && options.service) || 'default';
    store[service] = { username, password, service, storage: 'Keychain' };
    return Promise.resolve({ service, storage: 'Keychain' });
  }),
  getGenericPassword: jest.fn(options => {
    const service = (options && options.service) || 'default';
    return Promise.resolve(store[service] ?? false);
  }),
  resetGenericPassword: jest.fn(options => {
    const service = (options && options.service) || 'default';
    delete store[service];
    return Promise.resolve(true);
  }),
  __clear: () => {
    store = {};
  },
};
