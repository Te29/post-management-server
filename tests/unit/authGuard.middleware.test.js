const authGuardMiddleware = require('../../src/middleware/authGuard.middleware');
jest.mock('../../src/utils/config', () => ({}));
jest.mock('../../src/utils/jwt');
const { validateToken } = require('../../src/utils/jwt');

describe('auth guard middleware', () => {
  it('should return 401 if authorization header is not defined', () => {
    // setup
    const req = { header: jest.fn() };
    const res = {
      status: jest.fn(),
      json: jest.fn(),
    };
    const next = jest.fn();
    res.status.mockReturnValue(res);

    // execute
    authGuardMiddleware(req, res, next);

    // compare
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalled();
    expect(next).not.toHaveBeenCalled();
  });

  it('should pass the authentication check', () => {
    const payload = { id: 123 };
    const token = 'token';
    const req = {
      header: jest.fn(),
      user: undefined,
    };
    const res = {};
    const next = jest.fn();
    req.header.mockReturnValue(`Bearer ${token}`);
    validateToken.mockReturnValue(payload);

    authGuardMiddleware(req, res, next);

    expect(validateToken).toHaveBeenCalledWith(token);
    expect(req.user).toEqual(payload);
    expect(next).toHaveBeenCalled();
  });
});
