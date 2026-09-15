import { SituationDefinition } from "@/types";

export const SITUATION_CATALOG: SituationDefinition[] = [
  {
    key: "VEHICLE_ACCIDENT",
    icon: "Car",
    title: "Vehicle Accident",
    description:
      "Immediate incident handling, injury triage, police reporting, photo documentation, and insurance claim coordination.",
    category: "EMERGENCY",
    defaultSeverity: "CRITICAL",
    questions: [
      {
        id: "injuries",
        question: "Is anyone injured or in need of immediate medical attention?",
        type: "boolean",
        affectsPriority: true,
      },
      {
        id: "safe_location",
        question: "Is your vehicle in a safe location away from oncoming traffic?",
        type: "boolean",
      },
      {
        id: "drivable",
        question: "Is the vehicle drivable or does it need emergency towing?",
        type: "boolean",
      },
      {
        id: "other_parties",
        question: "Was another vehicle, pedestrian, or public property involved?",
        type: "boolean",
      },
      {
        id: "police_called",
        question: "Have emergency services or police been notified yet?",
        type: "boolean",
      },
    ],
    requiredInformation: [
      {
        type: "VEHICLE",
        label: "Registered Vehicle",
        description: "Registration number, make, and model of the car.",
      },
      {
        type: "INSURANCE_DOC",
        label: "Vehicle Insurance Policy",
        description: "Insurance provider, policy number, and claims hotline.",
      },
      {
        type: "EMERGENCY_CONTACT",
        label: "Primary Emergency Contact",
        description: "Next of kin or close family member to notify.",
      },
      {
        type: "ID_DOC",
        label: "Driver's License",
        description: "Driver's license number for police and counterparty exchange.",
      },
    ],
    actionTemplates: [
      {
        title: "Ensure immediate safety & call emergency services (911/112) if injured",
        description: "Turn on hazard lights. Move out of the flow of traffic. If anyone is injured, call 911 immediately.",
        priority: "CRITICAL",
        dueMinutesFromNow: 5,
      },
      {
        title: "Notify Primary Emergency Contact",
        description: "Alert your emergency contact about the situation, your location, and current physical condition.",
        priority: "CRITICAL",
        dueMinutesFromNow: 15,
        linkRequirement: "EMERGENCY_CONTACT",
      },
      {
        title: "Document the scene with comprehensive photos and video",
        description: "Take wide shots of the intersection/road, vehicle damage from all 4 angles, license plates, and road conditions.",
        priority: "HIGH",
        dueMinutesFromNow: 30,
      },
      {
        title: "Exchange Driver, Vehicle & Insurance details with other party",
        description: "Exchange full name, phone number, insurer, policy number, license plate, and driver's license number.",
        priority: "HIGH",
        dueMinutesFromNow: 45,
        linkRequirement: "ID_DOC",
      },
      {
        title: "File official Police Incident Report",
        description: "Obtain the police officer's badge number, precinct, and the official police report case number.",
        priority: "HIGH",
        dueMinutesFromNow: 60,
      },
      {
        title: "Initiate Insurance Claim with your provider",
        description: "Contact your insurance claims line. Provide date, time, location, other party info, and incident summary.",
        priority: "HIGH",
        dueMinutesFromNow: 180,
        linkRequirement: "INSURANCE_DOC",
      },
      {
        title: "Arrange vehicle towing & authorized repair estimate",
        description: "If vehicle is not drivable, dispatch roadside assistance and designate an approved repair shop.",
        priority: "MEDIUM",
        dueMinutesFromNow: 240,
        linkRequirement: "VEHICLE",
      },
    ],
  },
  {
    key: "HOME_EMERGENCY",
    icon: "Home",
    title: "Home Emergency",
    description:
      "Urgent residential incident response for major water leaks, electrical hazards, gas leaks, or storm damage.",
    category: "EMERGENCY",
    defaultSeverity: "CRITICAL",
    questions: [
      {
        id: "hazard_type",
        question: "What is the primary nature of the hazard?",
        type: "select",
        options: [
          { label: "Major Water Pipe Burst / Flooding", value: "water" },
          { label: "Electrical Spark / Power Failure", value: "electrical" },
          { label: "Gas Leak / Odor", value: "gas" },
          { label: "Structural / Storm Damage", value: "storm" },
        ],
        affectsPriority: true,
      },
      {
        id: "evacuation_needed",
        question: "Are occupants in immediate danger requiring evacuation?",
        type: "boolean",
        affectsPriority: true,
      },
      {
        id: "shutoff_accessible",
        question: "Can you safely access the main shutoff valve or circuit breaker?",
        type: "boolean",
      },
    ],
    requiredInformation: [
      {
        type: "HOME",
        label: "Home Property Details",
        description: "Address and emergency shutoff valve locations.",
      },
      {
        type: "INSURANCE_DOC",
        label: "Homeowners / Renters Insurance",
        description: "Policy number and property claim assistance.",
      },
      {
        type: "EMERGENCY_CONTACT",
        label: "Plumber / Electrician / Contractor",
        description: "Emergency maintenance service phone numbers.",
      },
    ],
    actionTemplates: [
      {
        title: "Evacuate premises if gas smell or active electrical fire hazard",
        description: "If gas is detected or sparks are active, evacuate immediately and dial emergency gas utility / 911 from outside.",
        priority: "CRITICAL",
        dueMinutesFromNow: 5,
      },
      {
        title: "Shut off relevant main utility (Water, Breaker, or Gas)",
        description: "Locate main valve or breaker according to your home emergency notes and shut it off to halt damage.",
        priority: "CRITICAL",
        dueMinutesFromNow: 15,
        linkRequirement: "HOME",
      },
      {
        title: "Contact Emergency Service Technician (Plumber / Electrician)",
        description: "Call your saved emergency home service provider to dispatch a technician immediately.",
        priority: "HIGH",
        dueMinutesFromNow: 30,
        linkRequirement: "EMERGENCY_CONTACT",
      },
      {
        title: "Photograph and document all property and content damage",
        description: "Take clear photos and video of all damaged floors, walls, and personal belongings before cleanup.",
        priority: "HIGH",
        dueMinutesFromNow: 60,
      },
      {
        title: "Notify Homeowners / Renters Insurance Claims Desk",
        description: "Report the incident to open a claim file and request guidance on mitigation expenses.",
        priority: "HIGH",
        dueMinutesFromNow: 120,
        linkRequirement: "INSURANCE_DOC",
      },
    ],
  },
  {
    key: "TRAVEL_PROBLEM",
    icon: "Plane",
    title: "Travel Problem",
    description:
      "Rapid resolution for lost passports, cancelled international flights, medical incidents abroad, or lost baggage.",
    category: "URGENT",
    defaultSeverity: "HIGH",
    questions: [
      {
        id: "issue_type",
        question: "What is the primary travel issue?",
        type: "select",
        options: [
          { label: "Lost or Stolen Passport / ID", value: "lost_passport" },
          { label: "Stranded / Cancelled Flight", value: "flight_cancelled" },
          { label: "Medical Emergency Abroad", value: "medical" },
          { label: "Lost Luggage / High-Value Items", value: "luggage" },
        ],
        affectsPriority: true,
      },
      {
        id: "in_foreign_country",
        question: "Are you currently in a foreign country?",
        type: "boolean",
      },
    ],
    requiredInformation: [
      {
        type: "ID_DOC",
        label: "Passport / National ID Scan",
        description: "Digital copy of passport photo page and visa.",
      },
      {
        type: "INSURANCE_DOC",
        label: "Travel Insurance Policy",
        description: "Emergency overseas assistance hotline and policy certificate.",
      },
      {
        type: "EMERGENCY_CONTACT",
        label: "Primary Emergency Contact",
        description: "Family member who holds duplicate documents.",
      },
    ],
    actionTemplates: [
      {
        title: "File local police report for lost/stolen document or luggage",
        description: "A formal police report is strictly mandatory for embassy replacement and travel insurance claims.",
        priority: "HIGH",
        dueMinutesFromNow: 60,
      },
      {
        title: "Contact nearest Embassy / Consulate for Emergency Travel Document",
        description: "Submit passport copy and police report to request emergency passport or evacuation certificate.",
        priority: "CRITICAL",
        dueMinutesFromNow: 120,
        linkRequirement: "ID_DOC",
      },
      {
        title: "Contact Travel Insurance 24/7 International Assistance",
        description: "Notify insurer of claim event, medical necessity, or delayed flight accommodation coverage.",
        priority: "HIGH",
        dueMinutesFromNow: 180,
        linkRequirement: "INSURANCE_DOC",
      },
      {
        title: "Notify Airline Baggage / Ticket Desk & get PIR reference",
        description: "Obtain Property Irregularity Report (PIR) code or rebooking voucher documentation.",
        priority: "MEDIUM",
        dueMinutesFromNow: 240,
      },
    ],
  },
  {
    key: "FINANCIAL_ISSUE",
    icon: "CreditCard",
    title: "Financial Issue",
    description:
      "Triage for stolen debit/credit cards, unauthorized account breaches, bank freeze, or identity theft.",
    category: "URGENT",
    defaultSeverity: "HIGH",
    questions: [
      {
        id: "compromise_type",
        question: "What financial asset is compromised?",
        type: "select",
        options: [
          { label: "Lost or Stolen Credit / Debit Card", value: "card_stolen" },
          { label: "Fraudulent Bank / Account Transfer", value: "bank_fraud" },
          { label: "Compromised Digital Wallet / Identity", value: "identity_theft" },
        ],
        affectsPriority: true,
      },
      {
        id: "active_charges",
        question: "Are unauthorized charges actively being placed right now?",
        type: "boolean",
        affectsPriority: true,
      },
    ],
    requiredInformation: [
      {
        type: "FINANCE",
        label: "Bank & Card Records",
        description: "Card last 4 digits, issuing institution, and fraud hotline.",
      },
      {
        type: "ID_DOC",
        label: "Identification Verification",
        description: "ID documents needed for banking identity verification.",
      },
    ],
    actionTemplates: [
      {
        title: "Freeze or lock compromised cards via banking app or phone hotline",
        description: "Immediately toggle card freeze in your bank app or call customer support fraud division.",
        priority: "CRITICAL",
        dueMinutesFromNow: 10,
      },
      {
        title: "Review and flag all fraudulent transactions with Fraud Department",
        description: "Itemize recent charges, dispute unauthorized transactions, and request replacement card issuance.",
        priority: "HIGH",
        dueMinutesFromNow: 60,
      },
      {
        title: "Change online banking and linked email passwords",
        description: "Update master passwords and ensure 2FA is active on banking logins and email.",
        priority: "HIGH",
        dueMinutesFromNow: 90,
      },
      {
        title: "Place a credit freeze / alert with major credit bureaus",
        description: "If identity theft is suspected, place a 90-day fraud alert or credit lock with Equifax, Experian, and TransUnion.",
        priority: "MEDIUM",
        dueMinutesFromNow: 240,
      },
    ],
  },
  {
    key: "DOCUMENT_EXPIRY",
    icon: "FileText",
    title: "Document Expiry",
    description:
      "Urgent renewal workflow for expiring or lapsed passports, driver's licenses, professional certificates, or visas.",
    category: "ADMINISTRATIVE",
    defaultSeverity: "MEDIUM",
    questions: [
      {
        id: "urgent_travel_planned",
        question: "Do you have international travel or vehicle operations within 30 days?",
        type: "boolean",
        affectsPriority: true,
      },
      {
        id: "already_expired",
        question: "Has the document already passed its expiry date?",
        type: "boolean",
        affectsPriority: true,
      },
    ],
    requiredInformation: [
      {
        type: "ID_DOC",
        label: "Expiring Document Record",
        description: "Document number, issuing agency, and current expiration date.",
      },
    ],
    actionTemplates: [
      {
        title: "Review government renewal criteria and processing timelines",
        description: "Check if expedited renewal is required given your upcoming schedule.",
        priority: "HIGH",
        dueMinutesFromNow: 120,
        linkRequirement: "ID_DOC",
      },
      {
        title: "Gather required identity proofs, passport photos, and application forms",
        description: "Prepare utility bills, previous certificate copy, and certified biometric photos.",
        priority: "MEDIUM",
        dueMinutesFromNow: 1440,
      },
      {
        title: "Book official appointment or submit online renewal portal application",
        description: "Schedule appointment with licensing authority/embassy and pay renewal fee.",
        priority: "MEDIUM",
        dueMinutesFromNow: 2880,
      },
      {
        title: "Track renewal application tracking number until delivery",
        description: "Record application acknowledgment number and update LifeFlow upon document receipt.",
        priority: "LOW",
        dueMinutesFromNow: 7200,
      },
    ],
  },
  {
    key: "SECURITY_ISSUE",
    icon: "ShieldAlert",
    title: "Security Issue",
    description:
      "Incident containment for personal email breaches, password dumps, unauthorized device logins, or SIM swapping.",
    category: "URGENT",
    defaultSeverity: "HIGH",
    questions: [
      {
        id: "breach_type",
        question: "What is the nature of the security incident?",
        type: "select",
        options: [
          { label: "Primary Email / Cloud Account Compromised", value: "email_breach" },
          { label: "SIM Swap / Phone Number Hijacked", value: "sim_swap" },
          { label: "Malware / Ransomware on Personal Device", value: "malware" },
          { label: "Suspicious Login Alert", value: "suspicious_login" },
        ],
        affectsPriority: true,
      },
      {
        id: "access_lost",
        question: "Have you lost access to your primary recovery phone or email?",
        type: "boolean",
        affectsPriority: true,
      },
    ],
    requiredInformation: [
      {
        type: "ID_DOC",
        label: "Government ID for Account Recovery",
        description: "ID required for carrier and cloud account recovery verification.",
      },
    ],
    actionTemplates: [
      {
        title: "Revoke all active sessions and reset master account password",
        description: "Log out of all unknown devices from your account security dashboard and reset credentials.",
        priority: "CRITICAL",
        dueMinutesFromNow: 15,
      },
      {
        title: "Verify and reset Two-Factor Authentication (2FA) / Authenticator app",
        description: "Ensure recovery phone number and authenticator keys have not been altered by an attacker.",
        priority: "CRITICAL",
        dueMinutesFromNow: 30,
      },
      {
        title: "Check email forwarding rules and mailbox filters",
        description: "Verify that an adversary did not set up silent forwarding or delete filters in your mailbox settings.",
        priority: "HIGH",
        dueMinutesFromNow: 60,
      },
      {
        title: "Contact mobile carrier to verify SIM lock and port protection PIN",
        description: "Confirm your phone line is secure and activate carrier account protection PIN.",
        priority: "HIGH",
        dueMinutesFromNow: 120,
      },
    ],
  },
  {
    key: "DELIVERY_DISPUTE",
    icon: "Package",
    title: "Delivery / Return Issue",
    description:
      "Tracking and claims process for stolen packages, defective high-value orders, or unresponsive merchants.",
    category: "ADMINISTRATIVE",
    defaultSeverity: "MEDIUM",
    questions: [
      {
        id: "value_high",
        question: "Is the item high value (over $200)?",
        type: "boolean",
      },
      {
        id: "delivered_marked",
        question: "Has carrier marked item as 'Delivered' but it was not received?",
        type: "boolean",
        affectsPriority: true,
      },
    ],
    requiredInformation: [
      {
        type: "FINANCE",
        label: "Order Payment Receipt",
        description: "Transaction date, order reference, and payment method used.",
      },
    ],
    actionTemplates: [
      {
        title: "Inspect perimeter, porch camera, and check with neighbors",
        description: "Check for delivery photos or misdelivery to neighboring addresses.",
        priority: "MEDIUM",
        dueMinutesFromNow: 60,
      },
      {
        title: "Open formal carrier lost package investigation ticket",
        description: "File tracking inquiry with courier service (FedEx, UPS, USPS, DHL) to request GPS drop proof.",
        priority: "HIGH",
        dueMinutesFromNow: 180,
      },
      {
        title: "Submit refund or replacement claim with merchant",
        description: "Contact merchant customer support with carrier case number and tracking records.",
        priority: "HIGH",
        dueMinutesFromNow: 1440,
      },
      {
        title: "Initiate credit card chargeback dispute if merchant refuses remedy",
        description: "Provide payment receipt and carrier ticket to your card issuer for billing dispute.",
        priority: "MEDIUM",
        dueMinutesFromNow: 7200,
      },
    ],
  },
  {
    key: "MAINTENANCE_EMERGENCY",
    icon: "Wrench",
    title: "Maintenance Emergency",
    description:
      "Rapid fix workflow for severe HVAC breakdown in extreme weather, sewer backup, or major appliance catastrophe.",
    category: "URGENT",
    defaultSeverity: "HIGH",
    questions: [
      {
        id: "weather_extreme",
        question: "Is indoor temperature unsafe (freezing weather or extreme heat wave)?",
        type: "boolean",
        affectsPriority: true,
      },
      {
        id: "active_leak_present",
        question: "Is there active water discharge causing ongoing damage?",
        type: "boolean",
        affectsPriority: true,
      },
    ],
    requiredInformation: [
      {
        type: "HOME",
        label: "Home Appliance & Maintenance Record",
        description: "Appliance model, warranty status, and service history.",
      },
      {
        type: "EMERGENCY_CONTACT",
        label: "HVAC / Appliance Repair Technician",
        description: "Preferred technician phone number.",
      },
    ],
    actionTemplates: [
      {
        title: "Take emergency measures to safeguard occupants and prevent secondary loss",
        description: "Use space heaters/portable fans or catch pans. Shut off supply valve if water-related.",
        priority: "CRITICAL",
        dueMinutesFromNow: 15,
      },
      {
        title: "Dispatch emergency technician or warranty repair provider",
        description: "Call your primary HVAC / appliance service contact for priority emergency dispatch.",
        priority: "HIGH",
        dueMinutesFromNow: 45,
        linkRequirement: "EMERGENCY_CONTACT",
      },
      {
        title: "Verify appliance warranty and home warranty coverage terms",
        description: "Review warranty documents to confirm deductible and whether pre-authorization is required.",
        priority: "MEDIUM",
        dueMinutesFromNow: 180,
      },
      {
        title: "Log repair receipt, parts invoice, and update maintenance schedule",
        description: "Save invoice into LifeFlow records and schedule next preventive checkup.",
        priority: "LOW",
        dueMinutesFromNow: 2880,
      },
    ],
  },
  {
    key: "PERSONAL_EMERGENCY",
    icon: "HeartPulse",
    title: "Personal / Medical Emergency",
    description:
      "Essential medical data dispatch, emergency contact alerting, hospitalization coordination, and healthcare directives.",
    category: "EMERGENCY",
    defaultSeverity: "CRITICAL",
    questions: [
      {
        id: "active_medical_threat",
        question: "Is there an active medical life-threat requiring immediate ambulance / paramedics?",
        type: "boolean",
        affectsPriority: true,
      },
      {
        id: "hospitalized",
        question: "Is the person already in or en route to a hospital / emergency room?",
        type: "boolean",
      },
    ],
    requiredInformation: [
      {
        type: "EMERGENCY_CONTACT",
        label: "Primary Emergency Contacts",
        description: "Immediate family members to alert.",
      },
      {
        type: "INSURANCE_DOC",
        label: "Health Insurance Card",
        description: "Health insurance member ID, group number, and network provider.",
      },
      {
        type: "ID_DOC",
        label: "Medical Emergency Profile",
        description: "Blood group, critical allergies, medications, and medical instructions.",
      },
    ],
    actionTemplates: [
      {
        title: "Call Emergency Medical Services (911/112) immediately",
        description: "If unconscious, severe chest pain, difficulty breathing, or trauma, dial 911 right now.",
        priority: "CRITICAL",
        dueMinutesFromNow: 2,
      },
      {
        title: "Alert Primary & Secondary Emergency Contacts",
        description: "Contact family members with current status, location, and hospital facility name.",
        priority: "CRITICAL",
        dueMinutesFromNow: 10,
        linkRequirement: "EMERGENCY_CONTACT",
      },
      {
        title: "Provide medical alert info (Blood group, allergies, medications) to attending doctors",
        description: "Show LifeFlow emergency medical card to emergency medical team.",
        priority: "CRITICAL",
        dueMinutesFromNow: 20,
        linkRequirement: "ID_DOC",
      },
      {
        title: "Present Health Insurance ID to Hospital Admissions Desk",
        description: "Provide member card and pre-authorization hotline to avoid out-of-network balance billing.",
        priority: "HIGH",
        dueMinutesFromNow: 60,
        linkRequirement: "INSURANCE_DOC",
      },
    ],
  },
];
