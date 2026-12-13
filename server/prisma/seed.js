/**
 * FundBridge development seed.
 * All numbers are SIMULATED sample data for an academic prototype.
 * Run: npm run seed   (requires a migrated database)
 */
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { PrismaClient, Prisma } from '@prisma/client';

const prisma = new PrismaClient();
const uploadDir = path.resolve(process.cwd(), process.env.UPLOAD_DIR || 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

// Deterministic pseudo-random walk so NAV history is stable between runs.
function makeRng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function buildNavSeries(startNav, days, drift, volatility, seed) {
  const rng = makeRng(seed);
  const points = [];
  let nav = startNav;
  const start = new Date();
  start.setUTCHours(0, 0, 0, 0);
  start.setUTCDate(start.getUTCDate() - days);
  for (let i = 0; i <= days; i += 1) {
    const date = new Date(start);
    date.setUTCDate(start.getUTCDate() + i);
    const weekday = date.getUTCDay();
    if (weekday === 5 || weekday === 6) continue; // Fri/Sat weekend in Bangladesh
    const shock = (rng() - 0.5) * 2 * volatility;
    nav = Math.max(1, nav * (1 + drift / 252 + shock));
    points.push({ navDate: date, nav: new Prisma.Decimal(nav.toFixed(4)) });
  }
  return points;
}

function writeSampleDoc(fileName, content) {
  fs.writeFileSync(path.join(uploadDir, fileName), content, 'utf8');
  return { storedName: fileName, size: Buffer.byteLength(content) };
}

async function wipe() {
  await prisma.newsletterSubscriber.deleteMany();
  await prisma.chatMessage.deleteMany();
  await prisma.chatSession.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.complaint.deleteMany();
  await prisma.transactionEvent.deleteMany();
  await prisma.investmentRequest.deleteMany();
  await prisma.contribution.deleteMany();
  await prisma.campaignUpdate.deleteMany();
  await prisma.document.deleteMany();
  await prisma.campaign.deleteMany();
  await prisma.fundWatchlist.deleteMany();
  await prisma.fundNavHistory.deleteMany();
  await prisma.fund.deleteMany();
  await prisma.fundManagerProfile.deleteMany();
  await prisma.organizerProfile.deleteMany();
  await prisma.investorProfile.deleteMany();
  await prisma.user.deleteMany();
  await prisma.assetManagementCompany.deleteMany();
}

async function main() {
  console.log('[seed] Clearing existing development data...');
  await wipe();

  const passwordHash = await bcrypt.hash('Passw0rd!', 10);

  console.log('[seed] Creating users...');
  const admin = await prisma.user.create({
    data: { name: 'Platform Admin', email: 'admin@fundbridge.test', passwordHash, role: 'ADMIN', investorProfile: { create: {} } },
  });
  const investor = await prisma.user.create({
    data: {
      name: 'Ayesha Rahman',
      email: 'investor@fundbridge.test',
      passwordHash,
      role: 'INVESTOR',
      phone: '+8801700000001',
      investorProfile: {
        create: {
          occupation: 'Software Engineer',
          address: 'Banani, Dhaka 1213',
          riskLevel: 'MODERATE',
          nidNumber: '1995482910482',
          kycStatus: 'VERIFIED',
          nomineeName: 'Tariq Rahman',
          nomineeRelation: 'Spouse',
          bankName: 'BRAC Bank PLC',
          bankAccountLast4: '4829',
          boAccountNumber: '1201950074829104',
          boStatus: 'VERIFIED',
          onboardingStep: 5,
        },
      },
    },
  });
  const investor2 = await prisma.user.create({
    data: {
      name: 'Tanvir Hasan',
      email: 'investor2@fundbridge.test',
      passwordHash,
      role: 'INVESTOR',
      investorProfile: {
        create: {
          occupation: 'Architect',
          address: 'Dhanmondi, Dhaka',
          riskLevel: 'AGGRESSIVE',
          kycStatus: 'VERIFIED',
          nomineeName: 'Sadia Hasan',
          nomineeRelation: 'Sibling',
          bankName: 'City Bank PLC',
          bankAccountLast4: '7712',
          boStatus: 'PENDING',
          onboardingStep: 4,
        },
      },
    },
  });
  const organizerUser = await prisma.user.create({
    data: {
      name: 'Nusrat Jahan',
      email: 'organizer@fundbridge.test',
      passwordHash,
      role: 'ORGANIZER',
      investorProfile: {
        create: {
          address: 'Chattogram',
          occupation: 'Social entrepreneur',
          riskLevel: 'MODERATE',
        },
      },
      organizerProfile: {
        create: {
          organizationName: 'Green Delta Agri Ventures',
          description: 'Smallholder farming cooperative working on solar irrigation in Chattogram.',
          verificationStatus: 'VERIFIED',
          contactEmail: 'organizer@fundbridge.test',
        },
      },
    },
    include: { organizerProfile: true },
  });
  const managerUser = await prisma.user.create({
    data: { name: 'Rakib Chowdhury', email: 'manager@fundbridge.test', passwordHash, role: 'FUND_MANAGER' },
  });

  console.log('[seed] Creating asset management companies and funds...');
  const amcData = [
    {
      name: 'EDGE Asset Management',
      shortCode: 'EDGE',
      description: 'Research-driven Bangladeshi asset manager specializing in fundamental equity growth and SIP mutual funds.',
      website: 'https://example.com/edge-amc',
      custodian: 'BRAC Bank PLC',
      accentColor: '#248da2',
      establishedYear: 2018,
    },
    {
      name: 'VIPB Asset Management',
      shortCode: 'VIPB',
      description: 'BSEC-licensed asset management company focused on disciplined equity and fixed-income mutual funds.',
      website: 'https://example.com/vipb-amc',
      custodian: 'Investment Corporation of Bangladesh (ICB)',
      accentColor: '#155360',
      establishedYear: 2014,
    },
    {
      name: 'Ekush Wealth Management',
      shortCode: 'EKUSH',
      description: 'Modern investment management company offering balanced, growth, and stable return unit funds.',
      website: 'https://example.com/ekush-amc',
      custodian: 'Sandhani Life Insurance / BRAC Bank',
      accentColor: '#1c6d7d',
      establishedYear: 2019,
    },
    {
      name: 'Midland Bank Asset Management',
      shortCode: 'MDBL',
      description: 'Bank-backed asset management company offering low-volatility income and Shariah-aligned unit funds.',
      website: 'https://example.com/midland-amc',
      custodian: 'Sentinel Trustee & Custodial Services',
      accentColor: '#2eb4cf',
      establishedYear: 2020,
    },
    {
      name: 'Padma Asset Management',
      shortCode: 'PADMA',
      description: 'Sample AMC for the FundBridge platform spanning equity, balanced, and money market strategies.',
      website: 'https://example.com/padma-amc',
      custodian: 'Eastern Bank PLC',
      accentColor: '#0f0f0f',
      establishedYear: 2010,
    },
    {
      name: 'Meghna Investments',
      shortCode: 'MEGHNA',
      description: 'Sample AMC dedicated to Islamic sukuk, fixed income, and SME growth funds in Bangladesh.',
      website: 'https://example.com/meghna',
      custodian: 'City Bank PLC',
      accentColor: '#b38f00',
      establishedYear: 2014,
    },
  ];
  const amcs = [];
  for (const data of amcData) amcs.push(await prisma.assetManagementCompany.create({ data }));

  const managerProfile = await prisma.fundManagerProfile.create({
    data: { userId: managerUser.id, amcId: amcs[4].id, designation: 'Senior Fund Manager' },
  });

  const fundSeed = [
    {
      code: 'EDGE-GRW',
      name: 'EDGE AMC Growth Fund',
      amcId: amcs[0].id,
      category: 'Growth',
      fundType: 'OPEN_END',
      riskLevel: 'HIGH',
      minInvestment: 1000,
      expenseRatio: 1.85,
      exitLoad: 1.0,
      equityPct: 72,
      bondsPct: 18,
      cashPct: 10,
      isFeatured: true,
      aum: 1450000000,
      objective: 'Long-term capital appreciation through concentrated holdings in high-conviction Bangladeshi equities.',
      startNav: 11.4, drift: 0.16, volatility: 0.0085, seed: 101,
    },
    {
      code: 'VIPB-FIF',
      name: 'VIPB Fixed Income Fund',
      amcId: amcs[1].id,
      category: 'Income',
      fundType: 'OPEN_END',
      riskLevel: 'LOW',
      minInvestment: 1000,
      expenseRatio: 1.25,
      exitLoad: 0.5,
      equityPct: 12,
      bondsPct: 74,
      cashPct: 14,
      isFeatured: true,
      aum: 400000000,
      objective: 'Consistent annual income via treasury bills, corporate bonds, and high-grade money market instruments.',
      startNav: 10.2, drift: 0.18, volatility: 0.0025, seed: 202,
    },
    {
      code: 'EKU-FUF',
      name: 'Ekush First Unit Fund',
      amcId: amcs[2].id,
      category: 'Balanced',
      fundType: 'OPEN_END',
      riskLevel: 'MODERATE',
      minInvestment: 1000,
      expenseRatio: 1.5,
      exitLoad: 1.0,
      equityPct: 55,
      bondsPct: 30,
      cashPct: 15,
      isFeatured: true,
      aum: 596000000,
      objective: 'Balanced capital growth and regular dividend yield across equities, T-bills, and FDRs.',
      startNav: 10.8, drift: 0.21, volatility: 0.0055, seed: 303,
    },
    {
      code: 'EKU-SRF',
      name: 'Ekush Stable Return Fund',
      amcId: amcs[2].id,
      category: 'Fixed Income',
      fundType: 'OPEN_END',
      riskLevel: 'LOW',
      minInvestment: 1000,
      expenseRatio: 1.15,
      exitLoad: 0.5,
      equityPct: 15,
      bondsPct: 70,
      cashPct: 15,
      isFeatured: true,
      aum: 596000000,
      objective: 'Capital preservation with steady inflation-beating fixed-income returns for conservative savers.',
      startNav: 10.35, drift: 0.135, volatility: 0.002, seed: 404,
    },
    {
      code: 'MDB-GRW',
      name: 'Midland Bank Growth Fund',
      amcId: amcs[3].id,
      category: 'Equity',
      fundType: 'OPEN_END',
      riskLevel: 'HIGH',
      minInvestment: 2000,
      expenseRatio: 1.9,
      exitLoad: 1.0,
      equityPct: 78,
      bondsPct: 12,
      cashPct: 10,
      isFeatured: true,
      aum: 780000000,
      objective: 'Outperform the DSEX index over multi-year horizons via blue-chip equities and IPO allocations.',
      startNav: 10.6, drift: 0.14, volatility: 0.009, seed: 505,
    },
    {
      code: 'EDGE-BLC',
      name: 'EDGE Bangladesh Mutual Fund',
      amcId: amcs[0].id,
      category: 'Balanced',
      fundType: 'OPEN_END',
      riskLevel: 'MODERATE',
      minInvestment: 1000,
      expenseRatio: 1.65,
      exitLoad: 1.0,
      equityPct: 50,
      bondsPct: 38,
      cashPct: 12,
      isFeatured: false,
      aum: 610000000,
      objective: 'Moderate risk-adjusted returns combining dividend-paying DSE leaders with sovereign debt.',
      startNav: 11.15, drift: 0.115, volatility: 0.005, seed: 606,
    },
    {
      code: 'PAD-EQF',
      name: 'Padma Equity Growth Fund',
      amcId: amcs[4].id,
      managerId: managerProfile.id,
      category: 'Equity',
      fundType: 'OPEN_END',
      riskLevel: 'HIGH',
      minInvestment: 5000,
      expenseRatio: 2.1,
      exitLoad: 1.0,
      equityPct: 80,
      bondsPct: 10,
      cashPct: 10,
      isFeatured: true,
      aum: 1850000000,
      objective: 'Long-term capital growth by investing mainly in listed equity securities of Bangladesh.',
      startNav: 12.4, drift: 0.11, volatility: 0.012, seed: 11,
    },
    {
      code: 'PAD-BAL',
      name: 'Padma Balanced Fund',
      amcId: amcs[4].id,
      managerId: managerProfile.id,
      category: 'Balanced',
      fundType: 'OPEN_END',
      riskLevel: 'MODERATE',
      minInvestment: 5000,
      expenseRatio: 1.8,
      exitLoad: 0.75,
      equityPct: 52,
      bondsPct: 33,
      cashPct: 15,
      isFeatured: false,
      aum: 920000000,
      objective: 'Balanced growth from a mix of equity and fixed income securities with moderate risk.',
      startNav: 10.2, drift: 0.07, volatility: 0.006, seed: 22,
    },
    {
      code: 'PAD-MMF',
      name: 'Padma Money Market Fund',
      amcId: amcs[4].id,
      managerId: managerProfile.id,
      category: 'Money Market',
      fundType: 'OPEN_END',
      riskLevel: 'LOW',
      minInvestment: 1000,
      expenseRatio: 0.9,
      exitLoad: 0.0,
      equityPct: 0,
      bondsPct: 65,
      cashPct: 35,
      isFeatured: false,
      aum: 2450000000,
      objective: 'Preserve capital and provide steady income through short-term money market instruments.',
      startNav: 10.05, drift: 0.05, volatility: 0.0015, seed: 33,
    },
    {
      code: 'MEG-ISL',
      name: 'Meghna Islamic Income Fund',
      amcId: amcs[5].id,
      category: 'Islamic',
      fundType: 'OPEN_END',
      riskLevel: 'MODERATE',
      minInvestment: 3000,
      expenseRatio: 1.5,
      exitLoad: 0.5,
      equityPct: 35,
      bondsPct: 50,
      cashPct: 15,
      isFeatured: false,
      aum: 640000000,
      objective: 'Shariah-compliant income from sukuk and permitted fixed income investments.',
      startNav: 11.1, drift: 0.065, volatility: 0.004, seed: 44,
    },
    {
      code: 'MEG-SME',
      name: 'Meghna SME Growth Fund',
      amcId: amcs[5].id,
      category: 'SME',
      fundType: 'CLOSED_END',
      riskLevel: 'VERY_HIGH',
      minInvestment: 10000,
      expenseRatio: 2.4,
      exitLoad: 2.0,
      equityPct: 85,
      bondsPct: 5,
      cashPct: 10,
      isFeatured: false,
      aum: 310000000,
      objective: 'Growth through equity participation in small and medium enterprises of Bangladesh.',
      startNav: 9.6, drift: 0.09, volatility: 0.02, seed: 55,
    },
    {
      code: 'MEG-FIF',
      name: 'Meghna Fixed Income Fund',
      amcId: amcs[5].id,
      category: 'Fixed Income',
      fundType: 'OPEN_END',
      riskLevel: 'LOW',
      minInvestment: 2000,
      expenseRatio: 1.1,
      exitLoad: 0.0,
      equityPct: 10,
      bondsPct: 75,
      cashPct: 15,
      isFeatured: false,
      aum: 1120000000,
      objective: 'Regular income from government and corporate fixed income securities.',
      startNav: 10.4, drift: 0.06, volatility: 0.003, seed: 66,
    },
  ];

  const funds = [];
  for (const item of fundSeed) {
    const { startNav, drift, volatility, seed, ...fundData } = item;
    const inception = new Date();
    inception.setUTCFullYear(inception.getUTCFullYear() - 3);
    const fund = await prisma.fund.create({
      data: {
        ...fundData,
        inceptionDate: inception,
        disclosureDate: new Date(),
        status: 'ACTIVE',
        navHistory: { create: buildNavSeries(startNav, 460, drift, volatility, seed) },
      },
    });
    funds.push(fund);
  }

  console.log('[seed] Creating fund documents...');
  const factSheet = writeSampleDoc(
    'seed-padma-equity-factsheet.txt',
    `Padma Equity Growth Fund — Sample Fact Sheet (SIMULATED DATA)
Fund code: PAD-EQF
Category: Equity (open end)
Risk level: High
Expense ratio: 2.10% per year
Minimum investment: BDT 5,000
Objective: long-term capital growth from listed Bangladeshi equities.
Note: This fact sheet is sample content created for the FundBridge academic prototype.
Past performance does not indicate future results.`,
  );
  await prisma.document.create({
    data: {
      uploadedById: managerUser.id,
      fundId: funds[0].id,
      title: 'Padma Equity Growth Fund — Sample Fact Sheet',
      type: 'FACT_SHEET',
      fileName: 'padma-equity-factsheet.txt',
      storedName: factSheet.storedName,
      mimeType: 'text/plain',
      sizeBytes: factSheet.size,
      sourceDate: new Date(),
      extractedText: fs.readFileSync(path.join(uploadDir, factSheet.storedName), 'utf8'),
    },
  });

  console.log('[seed] Creating campaigns...');
  const organizerId = organizerUser.organizerProfile.id;
  const inDays = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);

  const openCampaign = await prisma.campaign.create({
    data: {
      organizerId,
      title: 'Solar Irrigation for Smallholder Farms',
      summary: 'Install 40 solar-powered irrigation pumps for smallholder farms in Chattogram district.',
      description:
        'Green Delta Agri Ventures plans to install 40 solar irrigation pumps that replace diesel pumps. Each pump is shared by five farms. The project includes training for maintenance and a spare-parts fund. This campaign is sample content for an academic prototype.',
      category: 'Renewable Energy',
      targetAmount: new Prisma.Decimal('1500000.00'),
      minContribution: new Prisma.Decimal('500.00'),
      maxContribution: new Prisma.Decimal('100000.00'),
      deadline: inDays(42),
      useOfFunds: '65% equipment purchase, 20% installation labour, 10% training, 5% administration.',
      milestones: 'Month 1-2: procurement. Month 3-4: installation of 40 pumps. Month 5: training and handover.',
      riskDisclosure:
        'Project delays, import cost changes and weather risk may affect delivery. Contributions are simulated and not refundable in this prototype.',
      status: 'OPEN',
      submittedAt: inDays(-20),
      reviewedAt: inDays(-15),
      reviewedById: admin.id,
    },
  });

  await prisma.campaign.create({
    data: {
      organizerId,
      title: 'Rural Cold Storage Cooperative',
      summary: 'Build a small cold storage unit for vegetable farmers to cut post-harvest losses.',
      description:
        'This sample campaign proposes a 20-tonne cold storage unit run by a farmer cooperative. It includes a maintenance plan and an energy-efficient cooling system. All content is sample data for the FundBridge prototype.',
      category: 'Agriculture',
      targetAmount: new Prisma.Decimal('2500000.00'),
      minContribution: new Prisma.Decimal('1000.00'),
      deadline: inDays(60),
      useOfFunds: '55% equipment, 25% building works, 10% training, 10% reserve.',
      milestones: 'Phase 1: site preparation. Phase 2: equipment installation. Phase 3: commissioning.',
      riskDisclosure: 'Demand for storage, electricity cost and construction delays are the main risks.',
      status: 'SUBMITTED',
      submittedAt: inDays(-3),
    },
  });

  await prisma.campaign.create({
    data: {
      organizerId,
      title: 'Women-Led Handloom Export Hub',
      summary: 'Create a shared handloom production and export hub for 60 women artisans.',
      description:
        'A sample campaign to set up a shared production hub with quality control and export support for women-led handloom businesses. Sample data only.',
      category: 'SME',
      targetAmount: new Prisma.Decimal('1800000.00'),
      minContribution: new Prisma.Decimal('500.00'),
      deadline: inDays(-10),
      useOfFunds: '40% looms, 30% workspace, 20% training, 10% marketing.',
      milestones: 'Workspace setup, equipment purchase, training, first export order.',
      riskDisclosure: 'Export demand and currency movement may affect revenue.',
      status: 'DRAFT',
    },
  });

  const openCampaign2 = await prisma.campaign.create({
    data: {
      organizerId,
      title: 'Sundarbans Mangrove Honey Collective',
      summary: 'Equip 80 coastal honey collectors with protective gear, glass processing units, and fair-trade market access.',
      description:
        'A community-backed enterprise helping coastal families in Satkhira harvest, filter, and package pure mangrove honey sustainably while protecting forest biodiversity.',
      category: 'Agriculture',
      targetAmount: new Prisma.Decimal('950000.00'),
      raisedAmount: new Prisma.Decimal('425000.00'),
      minContribution: new Prisma.Decimal('500.00'),
      maxContribution: new Prisma.Decimal('50000.00'),
      deadline: inDays(28),
      useOfFunds: '50% processing & bottling unit, 25% safety kits, 15% quality testing, 10% logistics.',
      milestones: 'Month 1: safety gear distribution. Month 2: bottling hub setup. Month 3: first retail batch.',
      riskDisclosure: 'Seasonal weather variations may affect harvest volumes.',
      status: 'OPEN',
      submittedAt: inDays(-14),
      reviewedAt: inDays(-10),
      reviewedById: admin.id,
    },
  });

  const openCampaign3 = await prisma.campaign.create({
    data: {
      organizerId,
      title: 'Dhaka SME Rooftop Solar Micro-Grid',
      summary: 'Install 60 kW rooftop solar capacity across three garment accessory workshops in Gazipur.',
      description:
        'Replacing high-cost diesel backup generators with net-metered rooftop solar panels for SME workshops, cutting energy expenses by 38%.',
      category: 'Renewable Energy',
      targetAmount: new Prisma.Decimal('2200000.00'),
      raisedAmount: new Prisma.Decimal('1340000.00'),
      minContribution: new Prisma.Decimal('1000.00'),
      maxContribution: new Prisma.Decimal('150000.00'),
      deadline: inDays(19),
      useOfFunds: '70% solar panels & inverters, 20% mounting & wiring, 10% net-metering certification.',
      milestones: 'Week 1-3: hardware procurement. Week 4-6: installation and DESCO/BREB grid sync.',
      riskDisclosure: 'Equipment import lead times and grid synchronization approvals may extend timeline.',
      status: 'OPEN',
      submittedAt: inDays(-25),
      reviewedAt: inDays(-21),
      reviewedById: admin.id,
    },
  });

  const completedCampaign = await prisma.campaign.create({
    data: {
      organizerId,
      title: 'Clean Cooking Stoves Pilot',
      summary: 'Pilot 200 efficient cooking stoves in two unions of Khulna district.',
      description:
        'A completed sample pilot that distributed efficient cooking stoves and measured fuel savings. Included here to show the completed campaign state.',
      category: 'Clean Energy',
      targetAmount: new Prisma.Decimal('400000.00'),
      minContribution: new Prisma.Decimal('100.00'),
      deadline: inDays(-90),
      useOfFunds: '70% stoves, 20% distribution, 10% measurement.',
      milestones: 'Procurement, distribution, follow-up measurement.',
      riskDisclosure: 'Adoption rate and stove durability were the main risks.',
      status: 'COMPLETED',
      submittedAt: inDays(-180),
      reviewedAt: inDays(-170),
      reviewedById: admin.id,
    },
  });

  const proposal = writeSampleDoc(
    'seed-solar-irrigation-proposal.txt',
    `Solar Irrigation Campaign Proposal (SIMULATED SAMPLE)
Campaign: Solar Irrigation for Smallholder Farms
Target: BDT 1,500,000
Location: Chattogram district, Bangladesh
Plan: install 40 solar irrigation pumps. Each pump serves five farms.
Budget: 65% equipment, 20% installation, 10% training, 5% administration.
Main risks: import delay, weather, maintenance capacity.
This document is sample content for the FundBridge academic prototype.`,
  );
  await prisma.document.create({
    data: {
      uploadedById: organizerUser.id,
      campaignId: openCampaign.id,
      title: 'Solar Irrigation Campaign Proposal',
      type: 'CAMPAIGN_PROPOSAL',
      fileName: 'solar-irrigation-proposal.txt',
      storedName: proposal.storedName,
      mimeType: 'text/plain',
      sizeBytes: proposal.size,
      sourceDate: new Date(),
      extractedText: fs.readFileSync(path.join(uploadDir, proposal.storedName), 'utf8'),
    },
  });

  await prisma.campaignUpdate.create({
    data: {
      campaignId: openCampaign.id,
      authorId: organizerUser.id,
      title: 'First 10 pump sites surveyed',
      body: 'Ten farm clusters have completed site surveys. Procurement starts next week. Sample update for the prototype.',
    },
  });

  console.log('[seed] Creating contributions...');
  const contributionSeed = [
    { amount: '25000.00', message: 'Happy to support solar irrigation.' },
    { amount: '15000.00', message: 'For the Chattogram pilot.' },
    { amount: '5000.00', message: null },
  ];
  for (const [index, item] of contributionSeed.entries()) {
    const investorId = index === 2 ? investor2.id : investor.id;
    const contribution = await prisma.contribution.create({
      data: {
        campaignId: openCampaign.id,
        investorId,
        amount: new Prisma.Decimal(item.amount),
        requestKey: `seed-contribution-${index + 1}`,
        message: item.message,
      },
    });
    await prisma.transactionEvent.create({
      data: {
        userId: investorId,
        type: 'CONTRIBUTION',
        referenceType: 'Contribution',
        referenceId: contribution.id,
        amount: new Prisma.Decimal(item.amount),
        description: 'Simulated contribution to "Solar Irrigation for Smallholder Farms"',
      },
    });
  }
  await prisma.contribution.create({
    data: {
      campaignId: completedCampaign.id,
      investorId: investor2.id,
      amount: new Prisma.Decimal('10000.00'),
      requestKey: 'seed-contribution-completed-1',
    },
  });
  const openRaised = contributionSeed.reduce((sum, c) => sum + Number(c.amount), 0);
  await prisma.campaign.update({
    where: { id: openCampaign.id },
    data: { raisedAmount: new Prisma.Decimal(openRaised.toFixed(2)) },
  });
  await prisma.campaign.update({
    where: { id: completedCampaign.id },
    data: { raisedAmount: new Prisma.Decimal('400000.00') },
  });

  console.log('[seed] Creating simulated investment requests...');
  const navOf = async (fundId) => {
    const point = await prisma.fundNavHistory.findFirst({ where: { fundId }, orderBy: { navDate: 'desc' } });
    return point;
  };

  const approvedSeeds = [
    { fund: funds[0], amount: '50000.00', key: 'seed-investment-1', daysAgo: 60 },
    { fund: funds[1], amount: '30000.00', key: 'seed-investment-2', daysAgo: 30 },
  ];
  for (const item of approvedSeeds) {
    const nav = await navOf(item.fund.id);
    const units = Number(item.amount) / Number(nav.nav);
    const created = new Date(Date.now() - item.daysAgo * 24 * 60 * 60 * 1000);
    const request = await prisma.investmentRequest.create({
      data: {
        userId: investor.id,
        fundId: item.fund.id,
        amount: new Prisma.Decimal(item.amount),
        units: new Prisma.Decimal(units.toFixed(4)),
        navAtRequest: nav.nav,
        status: 'APPROVED',
        requestKey: item.key,
        reviewedById: admin.id,
        reviewedAt: created,
        createdAt: created,
      },
    });
    await prisma.transactionEvent.create({
      data: {
        userId: investor.id,
        type: 'INVESTMENT_SETTLED',
        referenceType: 'InvestmentRequest',
        referenceId: request.id,
        amount: new Prisma.Decimal(item.amount),
        description: `Simulated units allocated in ${item.fund.name}`,
        createdAt: created,
      },
    });
  }

  const pendingFund = funds[2];
  const pendingNav = await navOf(pendingFund.id);
  await prisma.investmentRequest.create({
    data: {
      userId: investor.id,
      fundId: pendingFund.id,
      amount: new Prisma.Decimal('10000.00'),
      navAtRequest: pendingNav.nav,
      status: 'PENDING',
      requestKey: 'seed-investment-pending-1',
      note: 'Interested in the money market fund.',
    },
  });
  await prisma.transactionEvent.create({
    data: {
      userId: investor.id,
      type: 'INVESTMENT_REQUEST',
      referenceType: 'InvestmentRequest',
      referenceId: 0,
      amount: new Prisma.Decimal('10000.00'),
      description: `Simulated investment request for ${pendingFund.name}`,
    },
  });

  const inv2Nav = await navOf(funds[6].id);
  const inv2Amount = '120000.00';
  await prisma.investmentRequest.create({
    data: {
      userId: investor2.id,
      fundId: funds[6].id,
      type: 'SIP',
      amount: new Prisma.Decimal(inv2Amount),
      units: new Prisma.Decimal((Number(inv2Amount) / Number(inv2Nav.nav)).toFixed(4)),
      navAtRequest: inv2Nav.nav,
      status: 'APPROVED',
      requestKey: 'seed-investment-inv2-1',
      reviewedById: admin.id,
      reviewedAt: new Date(Date.now() - 12 * 86400000),
    },
  });

  await prisma.contribution.createMany({
    data: [
      {
        campaignId: openCampaign2.id,
        investorId: investor.id,
        amount: new Prisma.Decimal('425000.00'),
        requestKey: 'seed-contribution-open2-1',
        message: 'Supporting coastal mangrove honey collectors.',
      },
      {
        campaignId: openCampaign3.id,
        investorId: investor2.id,
        amount: new Prisma.Decimal('1340000.00'),
        requestKey: 'seed-contribution-open3-1',
        message: 'Backing clean rooftop solar for SMEs.',
      },
    ],
  });

  console.log('[seed] Creating watchlist, notifications, newsletter subscribers and a complaint...');
  await prisma.fundWatchlist.createMany({
    data: [
      { userId: investor.id, fundId: funds[0].id },
      { userId: investor.id, fundId: funds[1].id },
      { userId: investor.id, fundId: funds[3].id },
    ],
  });
  await prisma.newsletterSubscriber.createMany({
    data: [
      { email: 'investor@fundbridge.test', source: 'seed' },
      { email: 'reader@bangladesh-finance.test', source: 'footer' },
    ],
  });
  await prisma.notification.createMany({
    data: [
      {
        userId: organizerUser.id,
        title: 'New simulated contribution',
        body: 'A contribution of 25000 BDT was recorded for "Solar Irrigation for Smallholder Farms".',
        link: `/crowdfunding/${openCampaign.id}`,
      },
      {
        userId: investor.id,
        title: 'Investment request approved',
        body: 'Your simulated request for EDGE AMC Growth Fund was approved.',
        link: '/portfolio',
      },
    ],
  });
  await prisma.complaint.create({
    data: {
      userId: investor.id,
      subject: 'NAV history chart did not load',
      message: 'On the fund detail page the NAV chart stayed empty for a few seconds. Please check the chart loading state.',
    },
  });

  console.log('\n[seed] Done. Sample accounts (password: Passw0rd!):');
  for (const user of [admin, investor, investor2, organizerUser, managerUser]) {
    console.log(`  ${user.role.padEnd(12)} ${user.email}`);
  }
  console.log('[seed] All financial data is simulated for the academic prototype.\n');
}

main()
  .catch((error) => {
    console.error('[seed] failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
