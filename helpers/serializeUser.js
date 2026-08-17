const serializeUser = (user) => {
  const plain = user.toJSON ? user.toJSON() : user;
  return {
    id: plain.id,
    name: plain.name,
    email: plain.email,
    role: plain.role,
    active: plain.active,
    projectIds: (plain.projects || []).map((p) => p.id),
    signatureDataUrl: plain.signatureDataUrl || undefined,
  };
};

module.exports = serializeUser;
