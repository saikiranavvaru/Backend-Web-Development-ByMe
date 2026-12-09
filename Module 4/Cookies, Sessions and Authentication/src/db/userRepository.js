const prisma = require('./prisma');

const identityFields = { id: true, name: true, email: true };

function findCredentialsByEmail(email) {
  return prisma.user.findUnique({
    where: { email },
    select: { ...identityFields, passwordHash: true },
  });
}

function findIdentityById(id) {
  return prisma.user.findUnique({
    where: { id },
    select: identityFields,
  });
}

module.exports = { findCredentialsByEmail, findIdentityById };
