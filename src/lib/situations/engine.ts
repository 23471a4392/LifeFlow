import { db } from "@/lib/db";
import { SITUATION_CATALOG } from "./catalog";
import { SituationKey, PriorityLevel, DetectedAsset } from "@/types";
import { addMinutes } from "date-fns";

export async function detectUserAssetsForSituation(
  userId: string,
  situationKey: SituationKey
): Promise<DetectedAsset[]> {
  const definition = SITUATION_CATALOG.find((s) => s.key === situationKey);
  if (!definition) return [];

  const results: DetectedAsset[] = [];

  // Fetch relevant user entities in parallel
  const [contacts, documents, vehicles, homes, payments] = await Promise.all([
    db.emergencyContact.findMany({ where: { userId }, orderBy: { isPrimary: "desc" } }),
    db.document.findMany({ where: { userId } }),
    db.vehicle.findMany({ where: { userId } }),
    db.homeProperty.findMany({
      where: { userId },
      include: { serviceContacts: true, utilities: true },
    }),
    db.payment.findMany({ where: { userId } }),
  ]);

  for (const req of definition.requiredInformation) {
    if (req.type === "EMERGENCY_CONTACT") {
      const primaryContact = contacts.find((c) => c.isPrimary) || contacts[0];
      if (primaryContact) {
        results.push({
          type: req.type,
          label: req.label,
          found: true,
          itemDetails: {
            id: primaryContact.id,
            name: `${primaryContact.name} (${primaryContact.relationship})`,
            detail: primaryContact.phone,
          },
        });
      } else {
        results.push({
          type: req.type,
          label: req.label,
          found: false,
          recommendation: "Add a primary emergency contact with phone number.",
        });
      }
    } else if (req.type === "INSURANCE_DOC") {
      const insuranceDoc = documents.find(
        (d) =>
          d.category === "INSURANCE" ||
          d.name.toLowerCase().includes("insurance") ||
          d.name.toLowerCase().includes("policy")
      );
      if (insuranceDoc) {
        results.push({
          type: req.type,
          label: req.label,
          found: true,
          itemDetails: {
            id: insuranceDoc.id,
            name: insuranceDoc.name,
            detail: insuranceDoc.documentNumber || insuranceDoc.issuingOrg || "Document available",
          },
        });
      } else {
        results.push({
          type: req.type,
          label: req.label,
          found: false,
          recommendation: "Add your Insurance policy document and claims hotline.",
        });
      }
    } else if (req.type === "VEHICLE") {
      const vehicle = vehicles[0];
      if (vehicle) {
        results.push({
          type: req.type,
          label: req.label,
          found: true,
          itemDetails: {
            id: vehicle.id,
            name: vehicle.name,
            detail: `Plate: ${vehicle.regNumber}${
              vehicle.insuranceProvider ? ` | Insurer: ${vehicle.insuranceProvider}` : ""
            }`,
            meta: {
              insuranceProvider: vehicle.insuranceProvider,
              policyNumber: vehicle.policyNumber,
            },
          },
        });
      } else {
        results.push({
          type: req.type,
          label: req.label,
          found: false,
          recommendation: "Add your vehicle details and registration number.",
        });
      }
    } else if (req.type === "ID_DOC") {
      const idDoc = documents.find(
        (d) =>
          d.category === "IDENTIFICATION" ||
          d.name.toLowerCase().includes("license") ||
          d.name.toLowerCase().includes("passport") ||
          d.name.toLowerCase().includes("id")
      );
      if (idDoc) {
        results.push({
          type: req.type,
          label: req.label,
          found: true,
          itemDetails: {
            id: idDoc.id,
            name: idDoc.name,
            detail: idDoc.documentNumber || "Stored in Vault",
          },
        });
      } else {
        results.push({
          type: req.type,
          label: req.label,
          found: false,
          recommendation: "Store your Driver's License or ID card in the Document Vault.",
        });
      }
    } else if (req.type === "HOME") {
      const home = homes[0];
      if (home) {
        results.push({
          type: req.type,
          label: req.label,
          found: true,
          itemDetails: {
            id: home.id,
            name: home.name,
            detail: `${home.address}${
              home.emergencyShutoffNotes ? ` | Shutoff: ${home.emergencyShutoffNotes}` : ""
            }`,
          },
        });
      } else {
        results.push({
          type: req.type,
          label: req.label,
          found: false,
          recommendation: "Add your Home Property and shutoff valve notes.",
        });
      }
    } else if (req.type === "FINANCE") {
      const recentPayment = payments[0];
      if (recentPayment) {
        results.push({
          type: req.type,
          label: req.label,
          found: true,
          itemDetails: {
            id: recentPayment.id,
            name: recentPayment.name,
            detail: `Amount: $${recentPayment.amount} | Recipient: ${recentPayment.recipient || "N/A"}`,
          },
        });
      } else {
        results.push({
          type: req.type,
          label: req.label,
          found: false,
          recommendation: "Track recent transactions or card details in Finance.",
        });
      }
    }
  }

  return results;
}

export async function createSituationWorkflow(
  userId: string,
  situationKey: SituationKey,
  triageAnswers: Record<string, any>,
  linkedEntityIds?: Record<string, any>
) {
  const definition = SITUATION_CATALOG.find((s) => s.key === situationKey);
  if (!definition) throw new Error("Unknown situation key");

  // Determine dynamic severity based on triage answers
  let severity: PriorityLevel = definition.defaultSeverity;
  const affectsPriority = Object.entries(triageAnswers).some(([key, val]) => {
    return (
      (key === "injuries" && val === true) ||
      (key === "evacuation_needed" && val === true) ||
      (key === "active_medical_threat" && val === true) ||
      (key === "active_charges" && val === true) ||
      (key === "access_lost" && val === true)
    );
  });

  if (affectsPriority) {
    severity = "CRITICAL";
  }

  // Detect relevant assets for linking
  const detectedAssets = await detectUserAssetsForSituation(userId, situationKey);
  const primaryContactAsset = detectedAssets.find((a) => a.type === "EMERGENCY_CONTACT" && a.found);
  const insuranceDocAsset = detectedAssets.find((a) => a.type === "INSURANCE_DOC" && a.found);
  const idDocAsset = detectedAssets.find((a) => a.type === "ID_DOC" && a.found);

  // Create the Situation database record
  const situation = await db.situation.create({
    data: {
      userId,
      situationKey,
      title: definition.title,
      description: definition.description,
      status: "ACTIVE",
      severity,
      triageAnswers: JSON.stringify(triageAnswers),
      linkedEntityIds: JSON.stringify(linkedEntityIds || {}),
      startedAt: new Date(),
    },
  });

  // Generate actionable tasks from template
  const now = new Date();
  const createdActions = [];

  for (let i = 0; i < definition.actionTemplates.length; i++) {
    const template = definition.actionTemplates[i];
    let linkedContactId = null;
    let linkedDocId = null;

    if (template.linkRequirement === "EMERGENCY_CONTACT" && primaryContactAsset?.itemDetails?.id) {
      linkedContactId = primaryContactAsset.itemDetails.id;
    }
    if (template.linkRequirement === "INSURANCE_DOC" && insuranceDocAsset?.itemDetails?.id) {
      linkedDocId = insuranceDocAsset.itemDetails.id;
    }
    if (template.linkRequirement === "ID_DOC" && idDocAsset?.itemDetails?.id) {
      linkedDocId = idDocAsset.itemDetails.id;
    }

    const actionPriority = severity === "CRITICAL" && i < 2 ? "CRITICAL" : template.priority;
    const dueDate = template.dueMinutesFromNow ? addMinutes(now, template.dueMinutesFromNow) : null;

    const action = await db.situationAction.create({
      data: {
        userId,
        situationId: situation.id,
        title: template.title,
        description: template.description,
        priority: actionPriority,
        status: "PENDING",
        dueDate,
        order: i,
        linkedContactId,
        linkedDocId,
      },
    });
    createdActions.push(action);
  }

  // Record in Activity Log
  await db.activityLog.create({
    data: {
      userId,
      action: "START_SITUATION",
      module: "SITUATIONS",
      description: `Initiated situation workflow: ${definition.title} (${severity})`,
      metadata: JSON.stringify({
        situationId: situation.id,
        actionsGenerated: createdActions.length,
      }),
    },
  });

  // Create immediate Notification
  await db.notification.create({
    data: {
      userId,
      title: `Active Emergency: ${definition.title}`,
      message: `${createdActions.length} action items generated. Top priority: "${createdActions[0]?.title}".`,
      type: severity === "CRITICAL" ? "EMERGENCY" : "WARNING",
      link: `/dashboard/situations/${situation.id}`,
    },
  });

  return { situation, actions: createdActions };
}
