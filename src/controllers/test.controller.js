const publicTest = (req, res, next) => {
  res.json('hello from public');
};

const privateTest = (req, res, next) => {
  res.json('hello from private');
};

module.exports = {
  publicTest,
  privateTest,
};
