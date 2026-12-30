import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Kombee RnR database...");

  // Clear existing data in dependency order
  await prisma.auditLog.deleteMany();
  await prisma.gstInvoice.deleteMany();
  await prisma.integrationConfig.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.pulseSurvey.deleteMany();
  await prisma.challenge.deleteMany();
  await prisma.celebrationRun.deleteMany();
  await prisma.celebrationTemplate.deleteMany();
  await prisma.userBadge.deleteMany();
  await prisma.badge.deleteMany();
  await prisma.redemptionOrder.deleteMany();
  await prisma.wishlistItem.deleteMany();
  await prisma.tenantBrandVisibility.deleteMany();
  await prisma.rewardItem.deleteMany();
  await prisma.walletTransaction.deleteMany();
  await prisma.nomination.deleteMany();
  await prisma.budget.deleteMany();
  await prisma.award.deleteMany();
  await prisma.recognitionComment.deleteMany();
  await prisma.recognitionReaction.deleteMany();
  await prisma.recognition.deleteMany();
  await prisma.companyValue.deleteMany();
  await prisma.user.deleteMany();
  await prisma.grade.deleteMany();
  await prisma.location.deleteMany();
  await prisma.department.deleteMany();
  await prisma.tenant.deleteMany();

  const passwordHash = await bcrypt.hash("Password@123", 10);

  // 1. Tenants
  const acme = await prisma.tenant.create({
    data: {
      slug: "acme-india",
      name: "Acme Tech India",
      legalName: "Acme Tech India Private Limited",
      gstin: "27AABCA1234D1Z5",
      pan: "AABCA1234D",
      address: "14th Floor, Tower B, RMZ Ecospace, Bengaluru 560103",
      contactEmail: "peopleops@acmetech.in",
      contactPhone: "+91 80 4123 9000",
      primaryColor: "#5B4FE9",
      status: "ACTIVE",
      planCode: "GROWTH",
      seatLimit: 500,
      currency: "INR",
      pointToInrRate: 1.0,
      fiscalYearStart: 4,
      defaultLanguage: "en",
      timezone: "Asia/Kolkata",
      monthlyGiverCapPts: 1000,
      expiryDays: 365,
      carryForwardPct: 25,
      leaverPolicy: "FORFEIT",
      auditorCanExport: true,
      prepaidEscrowInr: 450000,
    },
  });

  const vanguard = await prisma.tenant.create({
    data: {
      slug: "vanguard-retail",
      name: "Vanguard Retail Ltd",
      legalName: "Vanguard Retail India Limited",
      gstin: "29AAACV5678E1Z2",
      address: "BKC Complex, Bandra East, Mumbai 400051",
      contactEmail: "hr@vanguardretail.in",
      primaryColor: "#0F766E",
      status: "TRIAL",
      planCode: "STARTER",
      seatLimit: 150,
      trialEndsAt: new Date(Date.now() + 18 * 86400000),
      currency: "INR",
      pointToInrRate: 1.0,
      prepaidEscrowInr: 50000,
    },
  });

  // 2. Departments, Locations, Grades for Acme
  const [engDept, prodDept, salesDept, opsDept] = await Promise.all([
    prisma.department.create({ data: { tenantId: acme.id, name: "Engineering", code: "ENG", headName: "Rohan Kulkarni" } }),
    prisma.department.create({ data: { tenantId: acme.id, name: "Product & Design", code: "PRD", headName: "Meera Iyer" } }),
    prisma.department.create({ data: { tenantId: acme.id, name: "Enterprise Sales", code: "SLS", headName: "Arjun Kapoor" } }),
    prisma.department.create({ data: { tenantId: acme.id, name: "People & Finance", code: "OPS", headName: "Ananya Sharma" } }),
  ]);

  const [blrLoc, mumLoc, punLoc] = await Promise.all([
    prisma.location.create({ data: { tenantId: acme.id, name: "Bengaluru HQ", city: "Bengaluru", state: "Karnataka" } }),
    prisma.location.create({ data: { tenantId: acme.id, name: "Mumbai BKC", city: "Mumbai", state: "Maharashtra" } }),
    prisma.location.create({ data: { tenantId: acme.id, name: "Pune Kharadi", city: "Pune", state: "Maharashtra" } }),
  ]);

  const [gL1, gL2, gL3] = await Promise.all([
    prisma.grade.create({ data: { tenantId: acme.id, code: "G1", name: "Associate", rankOrder: 1, monthlyAllowancePts: 300 } }),
    prisma.grade.create({ data: { tenantId: acme.id, code: "G2", name: "Senior / Lead", rankOrder: 2, monthlyAllowancePts: 500 } }),
    prisma.grade.create({ data: { tenantId: acme.id, code: "G3", name: "Manager / Director", rankOrder: 3, monthlyAllowancePts: 1000 } }),
  ]);

  // 3. Users (All 6 Roles + Team Members)
  const superAdmin = await prisma.user.create({
    data: {
      tenantId: null,
      employeeCode: "KMB-001",
      name: "Vikramaditya Rao",
      email: "superadmin@kombee.io",
      phone: "+91 98200 10001",
      passwordHash,
      roles: "PLATFORM_SUPER_ADMIN",
      primaryRole: "PLATFORM_SUPER_ADMIN",
      designation: "Platform Operations Lead",
      avatarInitials: "VR",
      mfaEnabled: true,
    },
  });

  const hrAdmin = await prisma.user.create({
    data: {
      tenantId: acme.id,
      employeeCode: "ACM-101",
      name: "Ananya Sharma",
      email: "hr@acmetech.in",
      phone: "+91 98450 20001",
      passwordHash,
      roles: "HR_ADMIN,EMPLOYEE",
      primaryRole: "HR_ADMIN",
      designation: "Head of People Operations",
      departmentId: opsDept.id,
      locationId: blrLoc.id,
      gradeId: gL3.id,
      dob: new Date("1991-12-23"), // Today's birthday for celebrations demo!
      doj: new Date("2022-04-15"),
      avatarInitials: "AS",
      mfaEnabled: true,
      payrollId: "PAY-101",
      walletAvailablePts: 4200,
      lifetimeEarnedPts: 8400,
      streakWeeks: 4,
    },
  });

  const manager = await prisma.user.create({
    data: {
      tenantId: acme.id,
      employeeCode: "ACM-102",
      name: "Rohan Kulkarni",
      email: "manager@acmetech.in",
      phone: "+91 98450 20002",
      passwordHash,
      roles: "MANAGER,EMPLOYEE",
      primaryRole: "MANAGER",
      designation: "VP of Engineering",
      departmentId: engDept.id,
      locationId: blrLoc.id,
      gradeId: gL3.id,
      dob: new Date("1988-06-14"),
      doj: new Date("2021-12-23"), // Today's work anniversary!
      avatarInitials: "RK",
      payrollId: "PAY-102",
      walletAvailablePts: 6500,
      lifetimeEarnedPts: 14500,
      giverCapUsedPts: 250,
      streakWeeks: 6,
    },
  });

  const employee = await prisma.user.create({
    data: {
      tenantId: acme.id,
      employeeCode: "ACM-103",
      name: "Kamyabali Momin",
      email: "employee@acmetech.in",
      phone: "+91 98450 20003",
      passwordHash,
      roles: "EMPLOYEE",
      primaryRole: "EMPLOYEE",
      designation: "Senior Full-Stack Engineer",
      departmentId: engDept.id,
      locationId: blrLoc.id,
      gradeId: gL2.id,
      managerId: manager.id,
      dob: new Date("1995-08-19"),
      doj: new Date("2023-01-10"),
      avatarInitials: "KM",
      payrollId: "PAY-103",
      walletAvailablePts: 10000,
      lifetimeEarnedPts: 10500,
      giverCapUsedPts: 200,
      streakWeeks: 5,
    },
  });

  const financeUser = await prisma.user.create({
    data: {
      tenantId: acme.id,
      employeeCode: "ACM-104",
      name: "Siddharth Mehta",
      email: "finance@acmetech.in",
      phone: "+91 98450 20004",
      passwordHash,
      roles: "FINANCE,EMPLOYEE",
      primaryRole: "FINANCE",
      designation: "Finance Controller",
      departmentId: opsDept.id,
      locationId: mumLoc.id,
      gradeId: gL3.id,
      managerId: hrAdmin.id,
      dob: new Date("1989-11-02"),
      doj: new Date("2022-07-01"),
      avatarInitials: "SM",
      payrollId: "PAY-104",
      walletAvailablePts: 2500,
      lifetimeEarnedPts: 5000,
    },
  });

  const auditorUser = await prisma.user.create({
    data: {
      tenantId: acme.id,
      employeeCode: "ACM-105",
      name: "Kavita Deshmukh",
      email: "auditor@acmetech.in",
      phone: "+91 98450 20005",
      passwordHash,
      roles: "AUDITOR",
      primaryRole: "AUDITOR",
      designation: "Internal Compliance Auditor",
      departmentId: opsDept.id,
      locationId: mumLoc.id,
      gradeId: gL2.id,
      dob: new Date("1987-03-22"),
      doj: new Date("2024-02-01"),
      avatarInitials: "KD",
      walletAvailablePts: 0,
    },
  });

  const [dev1, dev2, prod1, sales1] = await Promise.all([
    prisma.user.create({
      data: {
        tenantId: acme.id,
        employeeCode: "ACM-106",
        name: "Karthik Subramanian",
        email: "karthik@acmetech.in",
        phone: "+91 98450 20006",
        passwordHash,
        roles: "EMPLOYEE",
        primaryRole: "EMPLOYEE",
        designation: "Platform Engineer",
        departmentId: engDept.id,
        locationId: blrLoc.id,
        gradeId: gL2.id,
        managerId: manager.id,
        dob: new Date("1994-12-28"),
        doj: new Date("2023-06-15"),
        avatarInitials: "KS",
        payrollId: "PAY-106",
        walletAvailablePts: 3800,
        lifetimeEarnedPts: 7200,
        streakWeeks: 3,
      },
    }),
    prisma.user.create({
      data: {
        tenantId: acme.id,
        employeeCode: "ACM-107",
        name: "Neha Verma",
        email: "neha@acmetech.in",
        phone: "+91 98450 20007",
        passwordHash,
        roles: "EMPLOYEE",
        primaryRole: "EMPLOYEE",
        designation: "QA Automation Lead",
        departmentId: engDept.id,
        locationId: punLoc.id,
        gradeId: gL2.id,
        managerId: manager.id,
        dob: new Date("1996-05-11"),
        doj: new Date("2024-01-08"),
        avatarInitials: "NV",
        payrollId: "PAY-107",
        walletAvailablePts: 2100,
        lifetimeEarnedPts: 4100,
      },
    }),
    prisma.user.create({
      data: {
        tenantId: acme.id,
        employeeCode: "ACM-108",
        name: "Meera Iyer",
        email: "meera@acmetech.in",
        phone: "+91 98450 20008",
        passwordHash,
        roles: "MANAGER,EMPLOYEE",
        primaryRole: "MANAGER",
        designation: "Principal Product Designer",
        departmentId: prodDept.id,
        locationId: blrLoc.id,
        gradeId: gL3.id,
        dob: new Date("1992-09-09"),
        doj: new Date("2022-03-01"),
        avatarInitials: "MI",
        payrollId: "PAY-108",
        walletAvailablePts: 5400,
        lifetimeEarnedPts: 9800,
      },
    }),
    prisma.user.create({
      data: {
        tenantId: acme.id,
        employeeCode: "ACM-109",
        name: "Arjun Kapoor",
        email: "arjun@acmetech.in",
        phone: "+91 98450 20009",
        passwordHash,
        roles: "EMPLOYEE",
        primaryRole: "EMPLOYEE",
        designation: "Enterprise Account Executive",
        departmentId: salesDept.id,
        locationId: mumLoc.id,
        gradeId: gL2.id,
        managerId: hrAdmin.id,
        dob: new Date("1993-02-17"),
        doj: new Date("2023-09-12"),
        avatarInitials: "AK",
        payrollId: "PAY-109",
        walletAvailablePts: 4600,
        lifetimeEarnedPts: 6100,
      },
    }),
  ]);

  // Tenant 2 user for isolation testing
  await prisma.user.create({
    data: {
      tenantId: vanguard.id,
      employeeCode: "VNG-001",
      name: "Deepak Joshi",
      email: "hr@vanguardretail.in",
      passwordHash,
      roles: "HR_ADMIN,EMPLOYEE",
      primaryRole: "HR_ADMIN",
      designation: "HR Manager",
      avatarInitials: "DJ",
    },
  });

  // 4. Company Values
  const [valCustomer, valOwner, valTeam, valAction] = await Promise.all([
    prisma.companyValue.create({ data: { tenantId: acme.id, name: "Customer First", description: "Obsess over customer trust and outcomes", icon: "HeartHandshake", colorHex: "#5B4FE9" } }),
    prisma.companyValue.create({ data: { tenantId: acme.id, name: "Ownership", description: "Act like an owner, follow through end-to-end", icon: "Shield", colorHex: "#067647" } }),
    prisma.companyValue.create({ data: { tenantId: acme.id, name: "One Team", description: "Collaborate openly and lift others up", icon: "Users", colorHex: "#175CD3" } }),
    prisma.companyValue.create({ data: { tenantId: acme.id, name: "Bias for Action", description: "Ship fast, learn fast, stay pragmatic", icon: "Zap", colorHex: "#B54708" } }),
  ]);

  // 5. Awards (Monetary + Non-Monetary 0 pts)
  const [awardSpot, awardQuarter, awardCulture] = await Promise.all([
    prisma.award.create({
      data: {
        tenantId: acme.id,
        code: "SPOT-500",
        name: "Spot Excellence Award",
        description: "Instant appreciation for going above and beyond on a sprint or customer escalation.",
        category: "MONETARY",
        points: 500,
        frequency: "DAILY",
        scope: "INDIVIDUAL",
        requiresApproval: false,
        thresholdPts: 1000,
        valueId: valAction.id,
      },
    }),
    prisma.award.create({
      data: {
        tenantId: acme.id,
        code: "QTR-STAR",
        name: "Star of the Quarter",
        description: "High-impact quarterly award requiring L2/HR approval.",
        category: "MONETARY",
        points: 10000,
        frequency: "QUARTERLY",
        scope: "INDIVIDUAL",
        requiresApproval: true,
        thresholdPts: 2500,
        approverRole: "HR_ADMIN",
        valueId: valCustomer.id,
      },
    }),
    prisma.award.create({
      data: {
        tenantId: acme.id,
        code: "CULTURE-0",
        name: "Culture Champion (Badge)",
        description: "Non-monetary recognition celebrating living company values every day.",
        category: "NON_MONETARY",
        points: 0,
        frequency: "WEEKLY",
        scope: "INDIVIDUAL",
        requiresApproval: false,
        valueId: valTeam.id,
        badgeName: "Culture Champion",
      },
    }),
  ]);

  // 6. Budgets (Company + Dept + Manager ₹100,000 example)
  const companyBudget = await prisma.budget.create({
    data: {
      tenantId: acme.id,
      name: "FY 2026-27 Annual R&R Master Budget",
      fiscalYear: "FY 2026-27",
      level: "COMPANY",
      allocatedInr: 2500000,
      committedInr: 10000,
      debitedInr: 125000,
    },
  });

  await prisma.budget.create({
    data: {
      tenantId: acme.id,
      name: "Engineering Q3 Recognition Budget",
      fiscalYear: "FY 2026-27",
      level: "MANAGER",
      parentId: companyBudget.id,
      departmentId: engDept.id,
      locationId: blrLoc.id,
      managerId: manager.id,
      allocatedInr: 100000,
      committedInr: 10000, // Pending nomination below
      debitedInr: 0,
    },
  });

  await prisma.budget.create({
    data: {
      tenantId: acme.id,
      name: "Product & Design Q3 Budget",
      fiscalYear: "FY 2026-27",
      level: "DEPARTMENT",
      parentId: companyBudget.id,
      departmentId: prodDept.id,
      locationId: blrLoc.id,
      managerId: prod1.id,
      allocatedInr: 150000,
      committedInr: 0,
      debitedInr: 125000, // 83.3% utilised -> triggers 80% threshold alert!
    },
  });

  // 7. Pending Nomination (Matches BRD/FRD ₹10,000 Committed example)
  await prisma.nomination.create({
    data: {
      tenantId: acme.id,
      awardId: awardQuarter.id,
      budgetId: (await prisma.budget.findFirst({ where: { managerId: manager.id } }))!.id,
      nominatorId: manager.id,
      nomineeId: employee.id,
      approverId: hrAdmin.id,
      points: 10000,
      costInr: 10000,
      reason: "Led the zero-downtime payment gateway migration and mentored 3 junior engineers through Q3.",
      status: "PENDING",
    },
  });

  // 8. Social Feed Recognitions (Mix of Monetary & Non-Monetary 0 pts)
  const rec1CreatedAt = new Date(Date.now() - 1 * 86400000);
  const rec1 = await prisma.recognition.create({
    data: {
      tenantId: acme.id,
      senderId: manager.id,
      recipientId: employee.id,
      valueId: valCustomer.id,
      type: "PEER_KUDOS",
      message: "Huge thanks to Kamyabali for jumping on the late-night customer call and resolving the webhook retry edge case in under 20 minutes!",
      points: 500,
      status: "PUBLISHED",
      createdAt: rec1CreatedAt,
    },
  });

  const rec2 = await prisma.recognition.create({
    data: {
      tenantId: acme.id,
      senderId: employee.id,
      recipientId: dev1.id,
      valueId: valTeam.id,
      type: "PEER_KUDOS",
      message: "Thank you Karthik for pairing with me on the accessibility audit and keyboard focus fixes — true One Team spirit!",
      points: 0, // Non-monetary recognition!
      status: "PUBLISHED",
    },
  });

  await prisma.recognition.create({
    data: {
      tenantId: acme.id,
      senderId: prod1.id,
      recipientId: dev2.id,
      valueId: valOwner.id,
      type: "PEER_KUDOS",
      message: "Neha caught three subtle regression bugs before the release freeze. Amazing attention to detail!",
      points: 250,
      status: "PUBLISHED",
    },
  });

  await prisma.recognition.create({
    data: {
      tenantId: acme.id,
      senderId: null,
      recipientId: hrAdmin.id,
      type: "BIRTHDAY",
      title: "Happy Birthday, Ananya!",
      message: "Wishing Ananya Sharma a wonderful birthday from everyone at Acme Tech India!",
      points: 500,
      status: "PUBLISHED",
    },
  });

  await prisma.recognitionReaction.createMany({
    data: [
      { recognitionId: rec1.id, userId: dev1.id, emoji: "👏" },
      { recognitionId: rec1.id, userId: prod1.id, emoji: "🎉" },
      { recognitionId: rec2.id, userId: manager.id, emoji: "❤️" },
    ],
  });

  await prisma.recognitionComment.create({
    data: {
      recognitionId: rec1.id,
      userId: prod1.id,
      body: "Well deserved Kamyabali! That saved our enterprise SLA.",
    },
  });

  // 9. Wallet Transactions for Kamyabali (10,500 earned - 500 redeemed = 10,000 available)
  await prisma.walletTransaction.createMany({
    data: [
      {
        tenantId: acme.id,
        userId: employee.id,
        type: "CREDIT_AWARD",
        pointsSigned: 10000,
        balanceAfter: 10000,
        inrValue: 10000,
        rateUsed: 1.0,
        referenceId: "AWD-2026-089",
        reason: "Q2 Innovation Sprint Winner",
        expiresAt: new Date(Date.now() - 10 * 86400000 + acme.expiryDays * 86400000),
        createdAt: new Date(Date.now() - 10 * 86400000),
      },
      {
        tenantId: acme.id,
        userId: employee.id,
        type: "REDEEM_DEBIT",
        pointsSigned: -500,
        balanceAfter: 9500,
        inrValue: 500,
        rateUsed: 1.0,
        referenceId: "ORD-2026-1001",
        reason: "Redeemed Swiggy ₹500 e-Gift Voucher",
        createdAt: new Date(Date.now() - 5 * 86400000),
      },
      {
        tenantId: acme.id,
        userId: employee.id,
        type: "CREDIT_KUDOS",
        pointsSigned: 500,
        balanceAfter: 10000,
        inrValue: 500,
        rateUsed: 1.0,
        referenceId: rec1.id,
        reason: "Peer Kudos from Rohan Kulkarni (Customer First)",
        expiresAt: new Date(rec1CreatedAt.getTime() + acme.expiryDays * 86400000),
        createdAt: rec1CreatedAt,
      },
      // Opening balance ledger entries for remaining seeded users so Points Liability matches the ledger (BUG-34)
      {
        tenantId: acme.id,
        userId: hrAdmin.id,
        type: "CREDIT_AWARD",
        pointsSigned: 4200,
        balanceAfter: 4200,
        inrValue: 4200,
        rateUsed: 1.0,
        referenceId: "OPEN-ACM-101",
        reason: "Opening balance credit",
        expiresAt: new Date(Date.now() + acme.expiryDays * 86400000),
        createdAt: new Date(Date.now() - 30 * 86400000),
      },
      {
        tenantId: acme.id,
        userId: manager.id,
        type: "CREDIT_AWARD",
        pointsSigned: 6500,
        balanceAfter: 6500,
        inrValue: 6500,
        rateUsed: 1.0,
        referenceId: "OPEN-ACM-102",
        reason: "Opening balance credit",
        expiresAt: new Date(Date.now() + acme.expiryDays * 86400000),
        createdAt: new Date(Date.now() - 30 * 86400000),
      },
      {
        tenantId: acme.id,
        userId: financeUser.id,
        type: "CREDIT_AWARD",
        pointsSigned: 2500,
        balanceAfter: 2500,
        inrValue: 2500,
        rateUsed: 1.0,
        referenceId: "OPEN-ACM-104",
        reason: "Opening balance credit",
        expiresAt: new Date(Date.now() + acme.expiryDays * 86400000),
        createdAt: new Date(Date.now() - 30 * 86400000),
      },
      {
        tenantId: acme.id,
        userId: dev1.id,
        type: "CREDIT_AWARD",
        pointsSigned: 3800,
        balanceAfter: 3800,
        inrValue: 3800,
        rateUsed: 1.0,
        referenceId: "OPEN-ACM-106",
        reason: "Opening balance credit",
        expiresAt: new Date(Date.now() + acme.expiryDays * 86400000),
        createdAt: new Date(Date.now() - 30 * 86400000),
      },
      {
        tenantId: acme.id,
        userId: dev2.id,
        type: "CREDIT_AWARD",
        pointsSigned: 2100,
        balanceAfter: 2100,
        inrValue: 2100,
        rateUsed: 1.0,
        referenceId: "OPEN-ACM-107",
        reason: "Opening balance credit",
        expiresAt: new Date(Date.now() + acme.expiryDays * 86400000),
        createdAt: new Date(Date.now() - 30 * 86400000),
      },
      {
        tenantId: acme.id,
        userId: prod1.id,
        type: "CREDIT_AWARD",
        pointsSigned: 5400,
        balanceAfter: 5400,
        inrValue: 5400,
        rateUsed: 1.0,
        referenceId: "OPEN-ACM-108",
        reason: "Opening balance credit",
        expiresAt: new Date(Date.now() + acme.expiryDays * 86400000),
        createdAt: new Date(Date.now() - 30 * 86400000),
      },
      {
        tenantId: acme.id,
        userId: sales1.id,
        type: "CREDIT_AWARD",
        pointsSigned: 4600,
        balanceAfter: 4600,
        inrValue: 4600,
        rateUsed: 1.0,
        referenceId: "OPEN-ACM-109",
        reason: "Opening balance credit",
        expiresAt: new Date(Date.now() + acme.expiryDays * 86400000),
        createdAt: new Date(Date.now() - 30 * 86400000),
      },
    ],
  });

  // 10. Marketplace Rewards Catalogue (12 Indian & Global Brands)
  const rewards = await Promise.all([
    prisma.rewardItem.create({
      data: {
        sku: "AMZN-IN-GC",
        brand: "Amazon Pay",
        title: "Amazon Pay Gift Card",
        category: "E_COMMERCE",
        denominations: "250,500,1000,2000,5000",
        allowCustomAmt: true,
        minCustomInr: 100,
        maxCustomInr: 10000,
        terms: "Valid for 12 months on Amazon.in. Non-refundable once issued.",
        description: "Shop across millions of products, bill payments, and recharges on Amazon.in.",
        popularity: 990,
      },
    }),
    prisma.rewardItem.create({
      data: {
        sku: "SWIGGY-GC",
        brand: "Swiggy",
        title: "Swiggy Money Voucher",
        category: "FOOD_DINING",
        denominations: "250,500,1000,2000",
        terms: "Redeemable on Swiggy Food & Instamart orders across India.",
        description: "Order your favourite meals or 10-minute groceries via Swiggy.",
        popularity: 940,
      },
    }),
    prisma.rewardItem.create({
      data: {
        sku: "FLIPKART-GC",
        brand: "Flipkart",
        title: "Flipkart e-Gift Voucher",
        category: "E_COMMERCE",
        denominations: "500,1000,2500,5000",
        terms: "Valid for 12 months on Flipkart.com & app.",
        description: "Electronics, fashion, home essentials and more on Flipkart.",
        popularity: 910,
      },
    }),
    prisma.rewardItem.create({
      data: {
        sku: "ZOMATO-GC",
        brand: "Zomato",
        title: "Zomato Gift Card",
        category: "FOOD_DINING",
        denominations: "250,500,1000",
        terms: "Valid on Zomato food delivery and dining out.",
        description: "Discover great food and dining experiences with Zomato.",
        popularity: 880,
      },
    }),
    prisma.rewardItem.create({
      data: {
        sku: "MMT-TRAVEL",
        brand: "MakeMyTrip",
        title: "MakeMyTrip Holiday & Flight Voucher",
        category: "TRAVEL_HOTELS",
        denominations: "1000,2500,5000,10000",
        terms: "Redeemable on domestic & international flights and hotels.",
        description: "Plan your next weekend getaway or family vacation.",
        popularity: 860,
      },
    }),
    prisma.rewardItem.create({
      data: {
        sku: "BMS-MOVIE",
        brand: "BookMyShow",
        title: "BookMyShow WinPin",
        category: "OTT",
        denominations: "250,500,1000",
        terms: "Valid on movie tickets, events, and live shows.",
        description: "Book movie tickets, concerts, and comedy shows instantly.",
        popularity: 830,
      },
    }),
    prisma.rewardItem.create({
      data: {
        sku: "ZEPTO-GROC",
        brand: "Zepto",
        title: "Zepto Express Grocery Voucher",
        category: "GROCERY",
        denominations: "250,500,1000",
        terms: "Valid for 6 months on Zepto app.",
        description: "10-minute delivery for daily groceries, snacks, and essentials.",
        popularity: 810,
      },
    }),
    prisma.rewardItem.create({
      data: {
        sku: "CROMA-ELEC",
        brand: "Croma",
        title: "Croma Electronics e-Gift Card",
        category: "ELECTRONICS",
        denominations: "1000,2500,5000",
        terms: "Valid online at croma.com and all Croma retail stores.",
        description: "Upgrade your gadgets, headphones, and home appliances.",
        popularity: 770,
      },
    }),
    prisma.rewardItem.create({
      data: {
        sku: "CULT-WELL",
        brand: "Cult.fit",
        title: "Cult.fit Wellness & Gym Pass",
        category: "WELLNESS",
        denominations: "1000,2500,5000",
        terms: "Redeemable on Cultpass Elite/Pro memberships.",
        description: "Invest in fitness, yoga, and mental wellbeing.",
        popularity: 740,
      },
    }),
    prisma.rewardItem.create({
      data: {
        sku: "GIVEINDIA-NGO",
        brand: "GiveIndia",
        title: "GiveIndia Education & Green Donation",
        category: "CHARITY",
        deliveryFormat: "CHARITY_DONATION",
        denominations: "250,500,1000,2500",
        terms: "100% of value donated to verified NGOs with 80G receipt.",
        description: "Support child education, meals, or tree plantation drives.",
        isTaxExempt: true,
        popularity: 700,
      },
    }),
  ]);

  // Sample past order + wishlist for Priya
  await prisma.wishlistItem.create({
    data: { tenantId: acme.id, userId: employee.id, rewardItemId: rewards[4].id },
  });

  await prisma.redemptionOrder.create({
    data: {
      orderNumber: "ORD-2026-1001",
      tenantId: acme.id,
      userId: employee.id,
      rewardItemId: rewards[1].id,
      denominationInr: 500,
      pointsDeducted: 500,
      lockedRate: 1.0,
      deliveryChannel: "IN_APP_EMAIL",
      status: "DELIVERED",
      vendorUsed: "Qwikcilver",
      voucherCode: "SWGY-8842-KMB9-4410",
      voucherPin: "739201",
      voucherExpiresAt: new Date(Date.now() + 300 * 86400000),
      reconciled: true,
      createdAt: new Date(Date.now() - 5 * 86400000),
    },
  });

  // 11. Badges, Celebration Templates, Challenges, Surveys, Integrations, Invoices, Audit Logs
  const [b1, b2, b3] = await Promise.all([
    prisma.badge.create({ data: { tenantId: acme.id, name: "First Kudos Given", description: "Recognised a colleague for the first time", icon: "Sparkles", criteria: "1+ kudos sent" } }),
    prisma.badge.create({ data: { tenantId: acme.id, name: "Culture Champion", description: "Recognised 5+ times for living company values", icon: "Award", criteria: "5+ kudos received" } }),
    prisma.badge.create({ data: { tenantId: acme.id, name: "5-Week Streak", description: "Consistent weekly appreciation habit", icon: "Flame", criteria: "5-week streak" } }),
  ]);

  // Award only badges justified by actual seeded activity (1 kudos sent, 1 received)
  await prisma.userBadge.createMany({
    data: [
      { tenantId: acme.id, userId: employee.id, badgeId: b1.id },
    ],
  });

  await prisma.celebrationTemplate.createMany({
    data: [
      { tenantId: acme.id, type: "BIRTHDAY", title: "Happy Birthday, {{name}}!", messageTpl: "Wishing {{name}} a fantastic birthday from all of us at {{company}}!", bonusPoints: 500 },
      { tenantId: acme.id, type: "ANNIVERSARY", title: "Happy {{years}}-Year Work Anniversary, {{name}}!", messageTpl: "Thank you {{name}} for {{years}} amazing years of impact at {{company}}!", bonusPoints: 1000 },
    ],
  });

  await prisma.celebrationRun.create({
    data: { tenantId: acme.id, sentCount: 2, skippedCount: 0, failedCount: 0, status: "COMPLETED" },
  });

  await prisma.challenge.create({
    data: {
      tenantId: acme.id,
      title: "Q3 Customer First Sprint",
      description: "Share 3 thoughtful recognitions aligned with Customer First before quarter-end.",
      rewardPoints: 500,
      endsAt: new Date(Date.now() + 21 * 86400000),
      participants: 42,
    },
  });

  await prisma.pulseSurvey.create({
    data: {
      tenantId: acme.id,
      title: "Q3 Engagement & eNPS Check-in",
      question: "How likely are you to recommend Acme Tech India as a great place to work? (0–10)",
      isEnps: true,
      minCohort: 5,
      responses: 38,
      avgScore: 8.4,
    },
  });

  await prisma.integrationConfig.createMany({
    data: [
      { tenantId: acme.id, provider: "SLACK", category: "MESSAGING", status: "SANDBOX", lastSyncAt: new Date() },
      { tenantId: acme.id, provider: "MS_TEAMS", category: "MESSAGING", status: "DISCONNECTED" },
      { tenantId: acme.id, provider: "RAZORPAY", category: "PAYMENT", status: "SANDBOX", lastSyncAt: new Date() },
      { tenantId: acme.id, provider: "KEKA", category: "HRMS", status: "DISCONNECTED" },
    ],
  });

  await prisma.gstInvoice.createMany({
    data: [
      {
        invoiceNumber: "INV-KMB-2026-0041",
        tenantId: acme.id,
        period: "Nov 2026",
        planName: "Growth Plan (₹99/seat)",
        seats: 240,
        subtotalInr: 23760,
        gstAmountInr: 4276.8,
        totalInr: 28036.8,
        status: "PAID",
      },
      {
        invoiceNumber: "INV-KMB-2026-0058",
        tenantId: acme.id,
        period: "Dec 2026",
        planName: "Growth Plan (₹99/seat)",
        seats: 250,
        subtotalInr: 24750,
        gstAmountInr: 4455,
        totalInr: 29205,
        status: "PAID",
      },
    ],
  });

  await prisma.notification.createMany({
    data: [
      {
        tenantId: acme.id,
        userId: employee.id,
        title: "You received 500 pts from Rohan Kulkarni",
        body: "Tagged with Customer First: \"Huge thanks to Kamyabali for jumping on the late-night customer call...\"",
        link: "/employee/feed",
        createdAt: rec1CreatedAt,
      },
      {
        tenantId: acme.id,
        userId: hrAdmin.id,
        title: "1 Nomination Pending Approval",
        body: "Rohan Kulkarni nominated Kamyabali Momin for Star of the Quarter (10,000 pts).",
        link: "/manager/approvals",
      },
      {
        tenantId: acme.id,
        userId: hrAdmin.id,
        title: "Budget Alert: Product & Design at 83%",
        body: "Product & Design Q3 Budget has crossed the 80% utilisation threshold.",
        link: "/hr/budgets",
      },
    ],
  });

  await prisma.auditLog.createMany({
    data: [
      {
        tenantId: acme.id,
        actorId: hrAdmin.id,
        actorRole: "HR_ADMIN",
        module: "BUDGETS",
        action: "ALLOCATE_BUDGET",
        targetId: "Engineering Q3",
        beforeJson: JSON.stringify({ allocatedInr: 0 }),
        afterJson: JSON.stringify({ allocatedInr: 100000 }),
      },
      {
        tenantId: acme.id,
        actorId: manager.id,
        actorRole: "MANAGER",
        module: "RECOGNITION",
        action: "GIVE_KUDOS",
        targetId: employee.name,
        afterJson: JSON.stringify({ recognitionId: rec1.id, points: 500 }),
        createdAt: rec1CreatedAt,
      },
      {
        tenantId: acme.id,
        actorId: employee.id,
        actorRole: "EMPLOYEE",
        module: "RECOGNITION",
        action: "GIVE_KUDOS",
        targetId: dev1.name,
        afterJson: JSON.stringify({ recognitionId: rec2.id, points: 0 }),
      },
      {
        tenantId: acme.id,
        actorId: manager.id,
        actorRole: "MANAGER",
        module: "NOMINATIONS",
        action: "SUBMIT_NOMINATION",
        targetId: "Kamyabali Momin",
        beforeJson: JSON.stringify({ committedInr: 0 }),
        afterJson: JSON.stringify({ committedInr: 10000, status: "PENDING" }),
      },
    ],
  });

  console.log("Seed completed! Demo users created (Password@123).");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
