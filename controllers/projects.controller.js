const { Project, Contract, User, UserProject, sequelize } = require("../models");
const { projectScopeWhere } = require("../helpers/projectScope");
const { getProjectManagerIdsMap } = require("../helpers/projectManagers");
const { validateEnum } = require("../helpers/errors");
const asyncHandler = require("../helpers/asyncHandler");

const serializeContract = (c) => ({
  id: c.id,
  contractNumber: c.contractNumber,
  contractor: c.contractor,
  awardedAt: c.awardedAt.toISOString(),
});

const serializeProject = (project, projectManagerIds) => ({
  id: project.id,
  name: project.name,
  region: project.region,
  status: project.status,
  contracts: (project.contracts || []).map(serializeContract),
  projectManagerIds: projectManagerIds || [],
  createdAt: project.createdAt.toISOString(),
});

const list = asyncHandler(async (req, res) => {
  const projects = await Project.findAll({
    where: projectScopeWhere(req.user, "id"),
    include: [{ model: Contract, as: "contracts" }],
    order: [["createdAt", "ASC"]],
  });
  const pmMap = await getProjectManagerIdsMap(projects.map((p) => p.id));
  res.json({ success: true, projects: projects.map((p) => serializeProject(p, pmMap[p.id])) });
});

const get = asyncHandler(async (req, res) => {
  const project = await Project.findOne({
    where: { id: req.params.id, ...projectScopeWhere(req.user, "id") },
    include: [{ model: Contract, as: "contracts" }],
  });
  if (!project) {
    return res.status(404).json({ success: false, message: "Project not found" });
  }
  const pmMap = await getProjectManagerIdsMap([project.id]);
  res.json({ success: true, project: serializeProject(project, pmMap[project.id]) });
});

const create = asyncHandler(async (req, res) => {
  const { name, region, status, projectManagerIds = [], contracts = [] } = req.body;
  if (!name || !region) {
    return res.status(400).json({ success: false, message: "name and region are required" });
  }
  validateEnum(status, Project.STATUSES, "status");

  const project = await sequelize.transaction(async (transaction) => {
    const created = await Project.create(
      { name, region, status: status || "Active" },
      { transaction },
    );

    if (contracts.length) {
      await Contract.bulkCreate(
        contracts.map((c) => ({
          projectId: created.id,
          contractNumber: c.contractNumber,
          contractor: c.contractor,
          awardedAt: new Date(),
        })),
        { transaction },
      );
    }

    if (projectManagerIds.length) {
      const pms = await User.findAll({
        where: { id: projectManagerIds, role: "ProjectManager" },
        transaction,
      });
      await UserProject.bulkCreate(
        pms.map((pm) => ({ userId: pm.id, projectId: created.id })),
        { transaction, ignoreDuplicates: true },
      );
    }

    return created;
  });

  const full = await Project.findByPk(project.id, { include: [{ model: Contract, as: "contracts" }] });
  const pmMap = await getProjectManagerIdsMap([project.id]);
  res.status(201).json({ success: true, project: serializeProject(full, pmMap[project.id]) });
});

const addContract = asyncHandler(async (req, res) => {
  const project = await Project.findOne({
    where: { id: req.params.id, ...projectScopeWhere(req.user, "id") },
  });
  if (!project) {
    return res.status(404).json({ success: false, message: "Project not found" });
  }
  const { contractNumber, contractor } = req.body;
  if (!contractNumber || !contractor) {
    return res
      .status(400)
      .json({ success: false, message: "contractNumber and contractor are required" });
  }
  await Contract.create({
    projectId: project.id,
    contractNumber,
    contractor,
    awardedAt: new Date(),
  });

  const full = await Project.findByPk(project.id, { include: [{ model: Contract, as: "contracts" }] });
  const pmMap = await getProjectManagerIdsMap([project.id]);
  res.status(201).json({ success: true, project: serializeProject(full, pmMap[project.id]) });
});

module.exports = { list, get, create, addContract };
