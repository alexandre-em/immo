module.exports = {
  pick: jest.fn(() => Promise.resolve([])),
  isErrorWithCode: jest.fn(() => false),
};
