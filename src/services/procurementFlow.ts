import { Requisition, RequisitionStatus } from "../types/procurement.types";

const statusSequence: RequisitionStatus[] = [
  "DRAFT",
  "PENDING",
  "OFFICE_REVIEWING",
  "APPROVED",
  "ORDERED",
  "IN_TRANSIT",
  "DELIVERED",
];

export const procurementFlow = {
  advanceStatus: (req: Requisition, actorRole: string): Requisition => {
    const currentIndex = statusSequence.indexOf(req.status);
    if (currentIndex === -1 || currentIndex === statusSequence.length - 1)
      return req;

    const nextStatus = statusSequence[currentIndex + 1];

    if (nextStatus === "OFFICE_REVIEWING" && actorRole !== "OFFICE") {
      throw new Error("Pending taleplerini sadece ofis incelemeye alabilir.");
    }
    if (
      nextStatus === "APPROVED" &&
      actorRole !== "CHIEF_ENGINEER" &&
      actorRole !== "CAPTAIN"
    ) {
      throw new Error("Sadece yetkililer onaylayabilir.");
    }
    if (
      (nextStatus === "ORDERED" || nextStatus === "IN_TRANSIT") &&
      actorRole !== "OFFICE"
    ) {
      throw new Error("Sadece ofis ekibi bu statüyü güncelleyebilir.");
    }
    if (nextStatus === "DELIVERED" && actorRole !== "CHIEF_ENGINEER") {
      throw new Error("Gemiye teslimatı yetkililer onaylayabilir.");
    }

    return { ...req, status: nextStatus, syncStatus: "PENDING_SYNC" };
  },
};
