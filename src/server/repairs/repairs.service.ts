import "server-only";
import { z } from "zod";
import type { Prisma } from "@/generated/prisma/client";
import { RepairStatus } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { HttpError } from "../http-error";
import { generateOrderNumber } from "../order-number";
import { money, optionalString, pagination, pkPhone } from "../schemas";

const optionalMoney = z.union([z.literal("").transform(() => null), money]).optional().nullable();

export const repairSchema = z.object({
  customerName: z.string().trim().min(2, "Enter the customer's name").max(100),
  customerPhone: pkPhone,
  device: z.string().trim().min(2, "Enter the laptop brand and model").max(200),
  serialNumber: optionalString(100),
  problem: z.string().trim().min(3, "Describe the problem").max(5000),
  accessories: optionalString(300),
  diagnosis: optionalString(3000),
  internalNotes: optionalString(3000),
  estimatedCost: optionalMoney,
  finalCost: optionalMoney,
  advancePaid: z.union([z.literal("").transform(() => 0), money]).default(0),
  warrantyDays: z.union([z.literal("").transform(() => 0), z.coerce.number().int().min(0).max(3650)]).default(0),
  expectedAt: z
    .union([z.literal("").transform(() => null), z.iso.date().transform((d) => new Date(`${d}T12:00:00+05:00`))])
    .optional()
    .nullable(),
  status: z.enum(RepairStatus).optional(),
});

export const listRepairsQuery = pagination.extend({
  status: z.enum(RepairStatus).optional(),
  search: z.string().trim().min(1).max(100).optional(),
});

export const trackRepairSchema = z.object({
  jobNumber: z.string().trim().toUpperCase().min(5, "Enter your job number").max(40),
  phone: pkPhone,
});

export async function listRepairs(q: z.infer<typeof listRepairsQuery>) {
  const where: Prisma.RepairJobWhereInput = {
    // Default view: jobs still in the shop.
    ...(q.status ? { status: q.status } : q.search ? {} : { status: { notIn: ["DELIVERED", "CANCELLED"] } }),
    ...(q.search && {
      OR: [
        { jobNumber: { contains: q.search, mode: "insensitive" } },
        { customerName: { contains: q.search, mode: "insensitive" } },
        { customerPhone: { contains: q.search } },
        { device: { contains: q.search, mode: "insensitive" } },
        { serialNumber: { contains: q.search, mode: "insensitive" } },
      ],
    }),
  };
  const [data, total] = await prisma.$transaction([
    prisma.repairJob.findMany({ where, orderBy: { createdAt: "desc" }, skip: (q.page - 1) * q.limit, take: q.limit }),
    prisma.repairJob.count({ where }),
  ]);
  return { data, total, page: q.page, limit: q.limit };
}

export async function getRepair(id: string) {
  const job = await prisma.repairJob.findUnique({ where: { id } });
  if (!job) throw HttpError.notFound("Repair job not found");
  return job;
}

export function createRepair(input: z.infer<typeof repairSchema>) {
  return prisma.repairJob.create({ data: { ...input, jobNumber: generateOrderNumber("REP") } });
}

export async function updateRepair(id: string, input: z.infer<typeof repairSchema>) {
  const job = await getRepair(id);
  const delivered = input.status === "DELIVERED";
  return prisma.repairJob.update({
    where: { id },
    data: { ...input, deliveredAt: delivered ? (job.deliveredAt ?? new Date()) : input.status ? null : undefined },
  });
}

/** Public tracking: needs the job number AND the phone it was booked with. Never returns internal notes. */
export async function trackRepair(input: z.infer<typeof trackRepairSchema>) {
  const job = await prisma.repairJob.findUnique({ where: { jobNumber: input.jobNumber } });
  if (!job || job.customerPhone !== input.phone) {
    throw HttpError.notFound("We couldn't find a repair with this job number and phone number.");
  }
  return {
    jobNumber: job.jobNumber,
    status: job.status,
    device: job.device,
    problem: job.problem,
    diagnosis: job.diagnosis,
    cost: job.finalCost ?? job.estimatedCost ? Number(job.finalCost ?? job.estimatedCost) : null,
    costIsFinal: job.finalCost !== null,
    advancePaid: Number(job.advancePaid),
    expectedAt: job.expectedAt?.toISOString() ?? null,
    deliveredAt: job.deliveredAt?.toISOString() ?? null,
    warrantyDays: job.warrantyDays,
    createdAt: job.createdAt.toISOString(),
  };
}
