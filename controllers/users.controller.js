const { User, Project, UserProject, sequelize } = require("../models");
const { hashPassword } = require("../helpers/password");
const { hasPermission } = require("../helpers/permissions");
const { validateEnum } = require("../helpers/errors");
const asyncHandler = require("../helpers/asyncHandler");

const serialize = (u) => {
  const plain = u.toJSON ? u.toJSON() : u;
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

const list = asyncHandler(async (req, res) => {
  const users = await User.findAll({
    include: [{ model: Project, as: "projects", attributes: ["id"] }],
    order: [["createdAt", "ASC"]],
  });
  res.json({ success: true, users: users.map(serialize) });
});

const create = asyncHandler(async (req, res) => {
  const { name, email, role, active = true, projectIds = [], password } = req.body;
  if (!name || !email || !role) {
    return res.status(400).json({ success: false, message: "name, email and role are required" });
  }
  validateEnum(role, User.ROLES, "role");

  const user = await sequelize.transaction(async (transaction) => {
    const created = await User.create(
      {
        name,
        email: email.toLowerCase().trim(),
        role,
        active,
        passwordHash: hashPassword(password || "Password123!"),
      },
      { transaction },
    );
    if (projectIds.length) {
      await UserProject.bulkCreate(
        projectIds.map((projectId) => ({ userId: created.id, projectId })),
        { transaction, ignoreDuplicates: true },
      );
    }
    return created;
  });

  const full = await User.findByPk(user.id, {
    include: [{ model: Project, as: "projects", attributes: ["id"] }],
  });
  res.status(201).json({ success: true, user: serialize(full) });
});

const update = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (!user) {
    return res.status(404).json({ success: false, message: "User not found" });
  }

  // Self-service updates (no setup:edit) may only ever touch their own signature.
  const isSelfServiceOnly = req.user.id === user.id && !hasPermission(req.user.role, "setup:edit");
  const body = isSelfServiceOnly ? { signatureDataUrl: req.body.signatureDataUrl } : req.body;
  const { name, email, role, active, signatureDataUrl, projectIds } = body;
  validateEnum(role, User.ROLES, "role");

  await sequelize.transaction(async (transaction) => {
    await user.update(
      {
        ...(name !== undefined && { name }),
        ...(email !== undefined && { email: email.toLowerCase().trim() }),
        ...(role !== undefined && { role }),
        ...(active !== undefined && { active }),
        ...(signatureDataUrl !== undefined && { signatureDataUrl }),
      },
      { transaction },
    );

    if (projectIds !== undefined) {
      await UserProject.destroy({ where: { userId: user.id }, transaction });
      if (projectIds.length) {
        await UserProject.bulkCreate(
          projectIds.map((projectId) => ({ userId: user.id, projectId })),
          { transaction, ignoreDuplicates: true },
        );
      }
    }
  });

  const full = await User.findByPk(user.id, {
    include: [{ model: Project, as: "projects", attributes: ["id"] }],
  });
  res.json({ success: true, user: serialize(full) });
});

module.exports = { list, create, update };
