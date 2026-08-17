"use strict";

const {
  HaulTicket,
  HaulTicketLoadSection,
  HaulTicketMeasureSection,
  HaulTicketDisposalSection,
  HaulTicketSectionVersion,
  ReconciliationItem,
  ReconciliationItemTicket,
  Truck,
  User,
  sequelize,
} = require("../models");
const { getPhotos, savePhotos } = require("./photos");

const SECTION_INCLUDES = [
  {
    model: HaulTicketLoadSection,
    as: "loadSection",
    include: [{ model: User, as: "monitor", attributes: ["id", "name"] }],
  },
  {
    model: HaulTicketMeasureSection,
    as: "measureSection",
    include: [{ model: User, as: "monitor", attributes: ["id", "name"] }],
  },
  {
    model: HaulTicketDisposalSection,
    as: "disposalSection",
    include: [{ model: User, as: "monitor", attributes: ["id", "name"] }],
  },
  {
    model: HaulTicketSectionVersion,
    as: "previousVersions",
    include: [{ model: User, as: "supersededBy", attributes: ["id", "name"] }],
  },
];

const deriveStatus = (ticket) =>
  ticket.loadSection && ticket.measureSection && ticket.disposalSection
    ? "Complete"
    : "TowerPending";

const computeQuantity = async (truckId, fullPercent) => {
  const truck = await Truck.findByPk(truckId);
  if (!truck) return null;
  return Number(((Number(truck.certifiedCapacityCyd) * fullPercent) / 100).toFixed(2));
};

/** Loads a full ticket (sections + photos + versions) and shapes it into the frontend's HaulTicket type. */
const serializeTicket = async (ticket) => {
  const [loadPhotos, measurePhotos, disposalPhotos] = await Promise.all([
    ticket.loadSection ? getPhotos("haul_load", ticket.id) : null,
    ticket.measureSection ? getPhotos("haul_measure", ticket.id) : null,
    ticket.disposalSection ? getPhotos("haul_disposal", ticket.id) : null,
  ]);

  return {
    id: ticket.id,
    paperTicketBarcode: ticket.paperTicketBarcode,
    projectId: ticket.projectId,
    status: ticket.status,
    loadSection: ticket.loadSection
      ? {
          monitor: ticket.loadSection.monitor.name,
          truckId: ticket.loadSection.truckId,
          debrisTypeId: ticket.loadSection.debrisTypeId,
          location: {
            lat: Number(ticket.loadSection.lat),
            lng: Number(ticket.loadSection.lng),
            address: ticket.loadSection.address || undefined,
          },
          photos: loadPhotos,
          signature: ticket.loadSection.signature,
          timestamp: ticket.loadSection.timestamp.toISOString(),
        }
      : undefined,
    measureSection: ticket.measureSection
      ? {
          monitor: ticket.measureSection.monitor.name,
          fullPercent: Number(ticket.measureSection.fullPercent),
          location:
            ticket.measureSection.lat != null
              ? {
                  lat: Number(ticket.measureSection.lat),
                  lng: Number(ticket.measureSection.lng),
                  address: ticket.measureSection.address || undefined,
                }
              : undefined,
          dumpSiteId: ticket.measureSection.dumpSiteId || undefined,
          photos: measurePhotos,
          signature: ticket.measureSection.signature,
          timestamp: ticket.measureSection.timestamp.toISOString(),
        }
      : undefined,
    disposalSection: ticket.disposalSection
      ? {
          monitor: ticket.disposalSection.monitor.name,
          photos: disposalPhotos,
          signature: ticket.disposalSection.signature,
          timestamp: ticket.disposalSection.timestamp.toISOString(),
        }
      : undefined,
    computedQuantityCyd:
      ticket.computedQuantityCyd != null ? Number(ticket.computedQuantityCyd) : undefined,
    reviewStatus: ticket.reviewStatus,
    previousVersions: (ticket.previousVersions || []).map((v) => ({
      section: v.section,
      data: v.data,
      supersededAt: v.supersededAt.toISOString(),
      supersededBy: v.supersededBy ? v.supersededBy.name : v.supersededByUserId,
    })),
  };
};

const findFullTicket = (where) =>
  HaulTicket.findOne({ where, include: SECTION_INCLUDES });

const findFullTicketById = (id) => findFullTicket({ id });

/** Snapshots the current section (with its live photos) onto haul_ticket_section_versions before it's replaced. */
const snapshotSection = async (ticket, section, sectionRow, ownerType, transaction) => {
  if (!sectionRow) return;
  const photos = await getPhotos(ownerType, ticket.id);
  const data =
    section === "load"
      ? {
          monitor: sectionRow.monitor.name,
          truckId: sectionRow.truckId,
          debrisTypeId: sectionRow.debrisTypeId,
          location: { lat: Number(sectionRow.lat), lng: Number(sectionRow.lng), address: sectionRow.address || undefined },
          photos,
          signature: sectionRow.signature,
          timestamp: sectionRow.timestamp.toISOString(),
        }
      : section === "measure"
        ? {
            monitor: sectionRow.monitor.name,
            fullPercent: Number(sectionRow.fullPercent),
            location:
              sectionRow.lat != null
                ? { lat: Number(sectionRow.lat), lng: Number(sectionRow.lng), address: sectionRow.address || undefined }
                : undefined,
            dumpSiteId: sectionRow.dumpSiteId || undefined,
            photos,
            signature: sectionRow.signature,
            timestamp: sectionRow.timestamp.toISOString(),
          }
        : {
            monitor: sectionRow.monitor.name,
            photos,
            signature: sectionRow.signature,
            timestamp: sectionRow.timestamp.toISOString(),
          };

  await HaulTicketSectionVersion.create(
    {
      haulTicketId: ticket.id,
      section,
      data,
      supersededAt: new Date(),
      supersededByUserId: sectionRow.monitorUserId,
    },
    { transaction },
  );
  const { Photo } = require("../models");
  await Photo.destroy({ where: { ownerType, ownerId: ticket.id }, transaction });
};

const openReconciliationFor = async (haulTicketId, reason, transaction) => {
  const item = await ReconciliationItem.create({ reason, suggestedMatch: false, status: "Open" }, { transaction });
  await ReconciliationItemTicket.create(
    { reconciliationItemId: item.id, haulTicketId },
    { transaction },
  );
  return item;
};

/** Auto-resolves any Open reconciliation item pointing solely at a ticket that just got its missing section. */
const autoResolveReconciliation = async (haulTicketId, transaction) => {
  const links = await ReconciliationItemTicket.findAll({ where: { haulTicketId }, transaction });
  for (const link of links) {
    const item = await ReconciliationItem.findByPk(link.reconciliationItemId, { transaction });
    if (item && item.status === "Open") {
      await item.update(
        { status: "Resolved", resolvedAt: new Date(), resolvedByUserId: null },
        { transaction },
      );
    }
  }
};

module.exports = {
  SECTION_INCLUDES,
  deriveStatus,
  computeQuantity,
  serializeTicket,
  findFullTicket,
  findFullTicketById,
  snapshotSection,
  openReconciliationFor,
  autoResolveReconciliation,
  sequelize,
};
