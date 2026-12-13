import bcrypt from 'bcryptjs';
import prisma from '../../config/prisma.js';
import ApiError from '../../utils/ApiError.js';

const ROUNDS = 10;

/** Public-safe user object. Never includes passwordHash. */
export function toPublicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    phone: user.phone,
    locale: user.locale,
    createdAt: user.createdAt,
    investorProfile: user.investorProfile
      ? {
          dateOfBirth: user.investorProfile.dateOfBirth,
          address: user.investorProfile.address,
          occupation: user.investorProfile.occupation,
          riskLevel: user.investorProfile.riskLevel,
          nidNumber: user.investorProfile.nidNumber,
          kycStatus: user.investorProfile.kycStatus,
          nomineeName: user.investorProfile.nomineeName,
          nomineeRelation: user.investorProfile.nomineeRelation,
          bankName: user.investorProfile.bankName,
          bankAccountLast4: user.investorProfile.bankAccountLast4,
          boAccountNumber: user.investorProfile.boAccountNumber,
          boStatus: user.investorProfile.boStatus,
          onboardingStep: user.investorProfile.onboardingStep,
        }
      : null,
    organizerProfile: user.organizerProfile
      ? {
          organizationName: user.organizerProfile.organizationName,
          description: user.organizerProfile.description,
          verificationStatus: user.organizerProfile.verificationStatus,
          contactEmail: user.organizerProfile.contactEmail,
        }
      : null,
  };
}

const profileInclude = { investorProfile: true, organizerProfile: true };

export async function register({ name, email, password, role = 'INVESTOR', organizationName, phone }) {
  const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (existing) throw ApiError.conflict('An account with this email already exists.');

  const passwordHash = await bcrypt.hash(password, ROUNDS);
  const isOrganizer = role === 'ORGANIZER';

  const user = await prisma.$transaction(async (tx) => {
    const created = await tx.user.create({
      data: {
        name,
        email,
        passwordHash,
        phone: phone ?? null,
        role: isOrganizer ? 'ORGANIZER' : 'INVESTOR',
        investorProfile: { create: {} },
        ...(isOrganizer
          ? {
              organizerProfile: {
                create: {
                  organizationName: organizationName || name,
                  contactEmail: email,
                },
              },
            }
          : {}),
      },
      include: profileInclude,
    });
    return created;
  });

  return user;
}

export async function login({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email }, include: profileInclude });
  // Same message for unknown email and wrong password to avoid account probing.
  if (!user) throw ApiError.unauthorized('Email or password is incorrect.');
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) throw ApiError.unauthorized('Email or password is incorrect.');
  if (user.status === 'SUSPENDED') throw ApiError.forbidden('This account is suspended. Contact the administrator.');
  return user;
}

export async function getMe(userId) {
  const user = await prisma.user.findUnique({ where: { id: userId }, include: profileInclude });
  if (!user) throw ApiError.notFound('User not found.');
  return user;
}

export async function updateMe(userId, payload) {
  const { name, phone, locale, investor, organizer, password } = payload;

  if (password) {
    const current = await prisma.user.findUnique({ where: { id: userId }, select: { passwordHash: true } });
    const ok = await bcrypt.compare(password.currentPassword, current?.passwordHash || '');
    if (!ok) throw ApiError.badRequest('Current password is incorrect.');
  }

  return prisma.$transaction(async (tx) => {
    const data = {};
    if (name !== undefined) data.name = name;
    if (phone !== undefined) data.phone = phone;
    if (locale !== undefined) data.locale = locale;
    if (password) data.passwordHash = await bcrypt.hash(password.newPassword, ROUNDS);
    if (Object.keys(data).length) await tx.user.update({ where: { id: userId }, data });

    if (investor) {
      await tx.investorProfile.upsert({
        where: { userId },
        create: { userId, ...investor },
        update: investor,
      });
    }
    if (organizer) {
      const profile = await tx.organizerProfile.findUnique({ where: { userId } });
      if (!profile) throw ApiError.forbidden('Only organizer accounts have an organizer profile.');
      await tx.organizerProfile.update({ where: { userId }, data: organizer });
    }
    return tx.user.findUnique({ where: { id: userId }, include: profileInclude });
  });
}
