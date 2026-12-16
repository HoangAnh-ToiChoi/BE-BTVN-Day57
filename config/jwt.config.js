const jwt = {
    secretAuth: process.env.JWT_SECRET,
    secretEmail: process.env.JWT_SECRET_EMAIL,
};

module.exports = jwt;
