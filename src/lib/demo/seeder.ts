import { db } from "@/lib/db";
import { addDays, subDays } from "date-fns";
import { createSituationWorkflow } from "@/lib/situations/engine";
import { evaluateAndGenerateNotifications } from "@/lib/notifications/service";

export async function seedDemoDataForUser(userId: string) {
  const now = new Date();

  // 1. Profile emergency medical information
  await db.profile.upsert({
    where: { userId },
    update: {
      dateOfBirth: new Date("1992-06-15"),
      bloodGroup: "O+",
      allergies: "Penicillin, Shellfish",
      medicalNotes: "Asthma (inhaler in glove compartment). Mild hypertension.",
      emergencyInstructions: "In case of trauma, contact Dr. Sarah Lin (PCP) at (555) 392-1044.",
      idType: "Driver's License",
      idNumber: "DL-9823419-CA",
      idExpiry: addDays(now, 450),
    },
    create: {
      userId,
      dateOfBirth: new Date("1992-06-15"),
      bloodGroup: "O+",
      allergies: "Penicillin, Shellfish",
      medicalNotes: "Asthma (inhaler in glove compartment). Mild hypertension.",
      emergencyInstructions: "In case of trauma, contact Dr. Sarah Lin (PCP) at (555) 392-1044.",
      idType: "Driver's License",
      idNumber: "DL-9823419-CA",
      idExpiry: addDays(now, 450),
    },
  });

  // 2. Primary & Secondary Emergency Contacts
  const primaryContact = await db.emergencyContact.create({
    data: {
      userId,
      name: "Ananya Sharma",
      relationship: "Sister",
      phone: "+1 (555) 849-2019",
      email: "ananya.sharma@example.com",
      isPrimary: true,
      priority: "CRITICAL",
      notes: "Lives 15 minutes away. Has spare house keys and power of attorney.",
    },
  });

  const secondaryContact = await db.emergencyContact.create({
    data: {
      userId,
      name: "David Miller",
      relationship: "Spouse",
      phone: "+1 (555) 712-4490",
      email: "david.miller@example.com",
      isPrimary: false,
      priority: "HIGH",
      notes: "Work desk: (555) 991-3000 ext 402",
    },
  });

  // 3. Important Documents
  const driverLicense = await db.document.create({
    data: {
      userId,
      name: "California Driver's License",
      category: "IDENTIFICATION",
      documentNumber: "DL-9823419-CA",
      issueDate: subDays(now, 700),
      expiryDate: addDays(now, 450),
      issuingOrg: "California DMV",
      notes: "Class C driver license. Organ donor endorsed.",
      status: "VALID",
    },
  });

  const passport = await db.document.create({
    data: {
      userId,
      name: "US Passport",
      category: "IDENTIFICATION",
      documentNumber: "P91823401",
      issueDate: subDays(now, 3500),
      expiryDate: addDays(now, 24), // Expiring Soon (< 30 days)
      issuingOrg: "U.S. Department of State",
      notes: "Only 2 blank visa pages remaining.",
      status: "EXPIRING_SOON",
    },
  });

  const autoInsurance = await db.document.create({
    data: {
      userId,
      name: "Geico Auto Insurance Policy",
      category: "INSURANCE",
      documentNumber: "POL-AUTO-882319",
      issueDate: subDays(now, 180),
      expiryDate: addDays(now, 185),
      issuingOrg: "GEICO Casualty Co.",
      notes: "$500 Collision deductible. Roadside assistance included. Claims line: 1-800-841-3000.",
      status: "VALID",
    },
  });

  const healthInsurance = await db.document.create({
    data: {
      userId,
      name: "BlueCross Health Insurance Card",
      category: "INSURANCE",
      documentNumber: "BC-HMO-4401928",
      issueDate: subDays(now, 90),
      expiryDate: addDays(now, 275),
      issuingOrg: "Anthem Blue Cross",
      notes: "Group #99214. Copay: $25 Primary / $75 Specialist / $150 ER.",
      status: "VALID",
    },
  });

  // 4. Vehicle
  const vehicle = await db.vehicle.create({
    data: {
      userId,
      name: "2023 Honda Civic Sport",
      make: "Honda",
      model: "Civic Sport",
      year: 2023,
      regNumber: "7XYZ918",
      vin: "1HGCV1F19PA019284",
      insuranceProvider: "GEICO Casualty Co.",
      policyNumber: "POL-AUTO-882319",
      insuranceExpiry: addDays(now, 185),
      lastServiceDate: subDays(now, 90),
      nextServiceDue: addDays(now, 90),
      pollutionExpiry: addDays(now, 275),
      notes: "Dark Gray Metallic. Parked in Assigned Space 14.",
    },
  });

  // 5. Home Property & Utilities & Contractors
  const home = await db.homeProperty.create({
    data: {
      userId,
      name: "Primary Residence",
      address: "742 Evergreen Terrace, Springfield, OR 97477",
      propertyType: "HOUSE",
      emergencyShutoffNotes:
        "Water main shutoff: basement northeast corner behind water heater. Electric panel: garage left wall next to tool bench. Gas shutoff valve: meter outside southeast exterior.",
    },
  });

  await db.homeUtility.createMany({
    data: [
      {
        homeId: home.id,
        userId,
        name: "Springfield Municipal Water",
        provider: "Springfield Water District",
        accountNumber: "WTR-881923",
        emergencyPhone: "1-800-555-0191",
        notes: "24/7 main break reporting hotline.",
      },
      {
        homeId: home.id,
        userId,
        name: "Pacific Electric & Gas",
        provider: "PGE Energy",
        accountNumber: "PGE-449102",
        emergencyPhone: "1-800-555-0199",
        notes: "Gas emergency dispatch: 1-800-743-5000.",
      },
    ],
  });

  await db.homeServiceContact.createMany({
    data: [
      {
        homeId: home.id,
        userId,
        serviceType: "PLUMBER",
        companyName: "Apex 24/7 Rapid Plumbing",
        contactPerson: "Mark Sullivan",
        phone: "+1 (555) 439-0112",
        email: "dispatch@apexplumbing.example.com",
        notes: "Has 60-minute emergency dispatch guarantee.",
      },
      {
        homeId: home.id,
        userId,
        serviceType: "ELECTRICIAN",
        companyName: "VoltGuard Electrical Services",
        contactPerson: "Elena Rostova",
        phone: "+1 (555) 918-7734",
        notes: "Licensed master electrician #EC-48821.",
      },
    ],
  });

  // 6. Subscriptions & Payments
  await db.subscription.createMany({
    data: [
      {
        userId,
        name: "Cloud Data Backup & Storage (2TB)",
        category: "SOFTWARE",
        amount: 9.99,
        billingFrequency: "MONTHLY",
        nextBillingDate: addDays(now, 8),
        status: "ACTIVE",
        notes: "Contains automatic nightly phone camera backups.",
      },
      {
        userId,
        name: "Home Security & Monitoring 24/7",
        category: "UTILITY",
        amount: 39.99,
        billingFrequency: "MONTHLY",
        nextBillingDate: addDays(now, 14),
        status: "ACTIVE",
        notes: "Cellular backup monitoring.",
      },
      {
        userId,
        name: "AAA Premier Roadside Assistance",
        category: "INSURANCE",
        amount: 119.0,
        billingFrequency: "YEARLY",
        nextBillingDate: addDays(now, 120),
        status: "ACTIVE",
        notes: "Covers 100-mile free towing and extrication.",
      },
    ],
  });

  await db.payment.createMany({
    data: [
      {
        userId,
        name: "Residential Property Mortgage / Rent",
        amount: 1850.0,
        dueDate: addDays(now, 5),
        category: "RENT",
        status: "PENDING",
        recipient: "Cascade Mortgage Servicing",
      },
      {
        userId,
        name: "Electric & Heating Utility Bill",
        amount: 142.5,
        dueDate: addDays(now, 2),
        category: "BILL",
        status: "PENDING",
        recipient: "Pacific Electric & Gas",
      },
      {
        userId,
        name: "Annual Vehicle Registration Renewal",
        amount: 185.0,
        dueDate: subDays(now, 3), // Overdue for demo
        category: "TAX",
        status: "OVERDUE",
        recipient: "Department of Motor Vehicles",
      },
    ],
  });

  // 7. Maintenance Tasks
  await db.maintenanceTask.createMany({
    data: [
      {
        userId,
        title: "Test Smoke and Carbon Monoxide Detectors",
        category: "HOME",
        dueDate: addDays(now, 3),
        priority: "HIGH",
        recurrence: "MONTHLY",
        status: "PENDING",
        notes: "Check bedroom, hallway, and basement detectors. Replace 9V batteries if beeping.",
      },
      {
        userId,
        title: "Vehicle 15,000-Mile Tire Rotation & Multi-Point Inspection",
        category: "VEHICLE",
        dueDate: addDays(now, 12),
        priority: "MEDIUM",
        recurrence: "QUARTERLY",
        status: "PENDING",
        notes: "Authorized Honda dealership on 5th Ave.",
      },
      {
        userId,
        title: "HVAC Spring Air Filter Replacement (MERV 13)",
        category: "APPLIANCE",
        dueDate: subDays(now, 4), // Overdue for demo
        priority: "MEDIUM",
        recurrence: "QUARTERLY",
        status: "OVERDUE",
        notes: "Filter size 20x25x4 in return vent.",
      },
    ],
  });

  // 8. Launch a live demonstration Situation Workflow: Vehicle Accident
  const triageAnswers = {
    injuries: true,
    safe_location: false,
    drivable: false,
    other_parties: true,
    police_called: true,
  };

  const { situation, actions } = await createSituationWorkflow(
    userId,
    "VEHICLE_ACCIDENT",
    triageAnswers,
    {
      vehicleId: vehicle.id,
      insuranceDocId: autoInsurance.id,
      contactId: primaryContact.id,
      driverLicenseId: driverLicense.id,
    }
  );

  // Mark the first action as completed to showcase realistic progress
  if (actions.length > 0) {
    await db.situationAction.update({
      where: { id: actions[0].id },
      data: {
        status: "COMPLETED",
        completedAt: new Date(),
        notes: "Paramedics arrived at scene; passenger assessed with minor contusion. Scene secure.",
      },
    });

    await db.activityLog.create({
      data: {
        userId,
        action: "COMPLETE",
        module: "ACTIONS",
        description: `Completed emergency action: "${actions[0].title}"`,
      },
    });
  }

  // 9. Generate notifications based on real data
  await evaluateAndGenerateNotifications(userId);

  // 10. Record seed activity
  await db.activityLog.create({
    data: {
      userId,
      action: "CREATE",
      module: "VAULT",
      description: "Imported comprehensive demonstration scenario with linked emergency workflow.",
    },
  });

  return { success: true, situationId: situation.id };
}

export async function wipeUserData(userId: string) {
  // Clean all user-generated operational data
  await db.$transaction([
    db.situationAction.deleteMany({ where: { userId } }),
    db.situation.deleteMany({ where: { userId } }),
    db.notification.deleteMany({ where: { userId } }),
    db.activityLog.deleteMany({ where: { userId } }),
    db.reminder.deleteMany({ where: { userId } }),
    db.maintenanceTask.deleteMany({ where: { userId } }),
    db.payment.deleteMany({ where: { userId } }),
    db.subscription.deleteMany({ where: { userId } }),
    db.homeServiceContact.deleteMany({ where: { userId } }),
    db.homeUtility.deleteMany({ where: { userId } }),
    db.homeAppliance.deleteMany({ where: { userId } }),
    db.homeProperty.deleteMany({ where: { userId } }),
    db.vehicle.deleteMany({ where: { userId } }),
    db.document.deleteMany({ where: { userId } }),
    db.emergencyContact.deleteMany({ where: { userId } }),
    db.profile.deleteMany({ where: { userId } }),
  ]);

  return { success: true };
}
