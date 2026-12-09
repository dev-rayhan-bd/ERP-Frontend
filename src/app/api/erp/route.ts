import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const entity = req.nextUrl.searchParams.get('entity');
  try {
    switch (entity) {
      case 'buyers': {
        const buyers = await prisma.buyer.findMany({
          include: { _count: { select: { styles: true, purchaseOrders: true } } },
          orderBy: { createdAt: 'desc' },
        });
        return NextResponse.json({ data: buyers });
      }
      case 'buyerBrands': {
        const [brands, buyers] = await Promise.all([
          prisma.buyerBrand.findMany({ orderBy: { createdAt: 'desc' } }),
          prisma.buyer.findMany(),
        ]);
        const buyerMap = new Map(buyers.map((b) => [b.id, b.name]));
        const formatted = brands.map((br) => ({
          id: br.id,
          buyerId: br.buyerId,
          buyer: buyerMap.get(br.buyerId) || 'AURORA TEXTILES',
          brandName: br.name,
          remarks: br.remarks || '',
          status: br.isActive ? 'Active' : 'Inactive',
        }));
        return NextResponse.json({ data: formatted, buyers });
      }
      case 'seasons': {
        const seasons = await prisma.season.findMany({ orderBy: { createdAt: 'desc' } });
        return NextResponse.json({
          data: seasons.map((s) => ({
            id: s.id,
            buyer: 'All Buyers',
            seasonName: s.name,
            seasonCode: s.code || s.name.slice(0, 4).toUpperCase(),
            remarks: 'Active seasonal export calendar',
            status: s.isActive ? 'Active' : 'Inactive',
          })),
        });
      }
      case 'styles': {
        const styles = await prisma.style.findMany({
          include: {
            buyer: true,
            fabricBoms: true,
            _count: { select: { purchaseOrders: true } },
          },
          orderBy: { createdAt: 'desc' },
        });
        return NextResponse.json({ data: styles });
      }
      case 'purchaseOrders': {
        const pos = await prisma.purchaseOrder.findMany({
          include: { buyer: true, style: true, colorBreakdowns: true },
          orderBy: { createdAt: 'desc' },
        });
        return NextResponse.json({ data: pos });
      }
      case 'employees': {
        const employees = await prisma.employeePayroll.findMany({
          orderBy: { createdAt: 'desc' },
        });
        return NextResponse.json({ data: employees });
      }
      case 'attendance': {
        const records = await prisma.attendanceRecord.findMany({
          include: { employee: true },
          orderBy: { attendDate: 'desc' },
        });
        return NextResponse.json({ data: records });
      }
      case 'leaveApplications': {
        const leaves = await prisma.leaveApplication.findMany({
          include: { employee: true },
          orderBy: { createdAt: 'desc' },
        });
        return NextResponse.json({ data: leaves });
      }
      case 'manpowerBudgets': {
        const budgets = await prisma.manpowerBudget.findMany({
          orderBy: { createdAt: 'desc' },
        });
        return NextResponse.json({ data: budgets });
      }
      case 'manpowerRequisitions': {
        const reqs = await prisma.manpowerRequisition.findMany({
          orderBy: { createdAt: 'desc' },
        });
        return NextResponse.json({ data: reqs });
      }
      case 'approvalGroups': {
        const groups = await prisma.approvalGroup.findMany({
          include: { members: { orderBy: { levelNumber: 'desc' } } },
          orderBy: { createdAt: 'desc' },
        });
        return NextResponse.json({ data: groups });
      }
      case 'finishingTargets': {
        const targets = await prisma.dailyFinishingTarget.findMany({
          include: { allocations: true, hourlyOutputs: true },
          orderBy: { createdAt: 'desc' },
        });
        return NextResponse.json({ data: targets });
      }
      default:
        return NextResponse.json({ error: 'Unknown entity' }, { status: 400 });
    }
  } catch (error) {
    console.error('ERP GET API Error:', error);
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { entity, data } = body;

    switch (entity) {
      case 'buyer': {
        const buyer = await prisma.buyer.create({
          data: {
            code: String(data.code).toUpperCase().trim(),
            name: String(data.name).trim(),
            country: data.country || null,
            contactPerson: data.contactPerson || null,
            email: data.email || null,
            incoterms: data.incoterms || 'FOB',
          },
          include: { _count: { select: { styles: true, purchaseOrders: true } } },
        });
        return NextResponse.json({ data: buyer });
      }

      case 'buyerBrand': {
        let targetBuyer = await prisma.buyer.findFirst({
          where: { OR: [{ id: data.buyerId || '' }, { name: data.buyer || '' }, { code: data.buyer || '' }] },
        });
        if (!targetBuyer) {
          targetBuyer = await prisma.buyer.findFirst();
        }
        if (!targetBuyer) {
          return NextResponse.json({ error: 'No buyer found' }, { status: 400 });
        }
        const brand = await prisma.buyerBrand.create({
          data: {
            buyerId: targetBuyer.id,
            name: String(data.brandName).trim(),
            remarks: data.remarks || null,
          },
        });
        return NextResponse.json({
          data: {
            id: brand.id,
            buyerId: brand.buyerId,
            buyer: targetBuyer.name,
            brandName: brand.name,
            remarks: brand.remarks || '',
            status: 'Active',
          },
        });
      }

      case 'season': {
        const season = await prisma.season.create({
          data: {
            name: String(data.seasonName).trim(),
            code: data.seasonCode || String(data.seasonName).slice(0, 4).toUpperCase(),
          },
        });
        return NextResponse.json({
          data: {
            id: season.id,
            buyer: data.buyer || 'All Buyers',
            seasonName: season.name,
            seasonCode: season.code,
            remarks: data.remarks || 'Active seasonal export calendar',
            status: 'Active',
          },
        });
      }

      case 'style': {
        const style = await prisma.style.create({
          data: {
            buyerId: data.buyerId,
            styleNo: String(data.styleNo).trim(),
            description: data.description || null,
            productType: data.productType || 'Basic T-Shirt',
            season: data.season || 'Summer 2026',
            department: data.department || 'Men',
            smv: Number(data.smv || 6.5),
            fobPrice: Number(data.fobPrice || 3.5),
            fabricBoms: {
              create: [
                {
                  gmtPartName: 'BODY',
                  fabricStructure: 'Single Jersey',
                  yarnCount: '30/1 Ne',
                  gsm: 160,
                  composition: '100% Cotton',
                  consumptionPerDzn: 2.4,
                },
              ],
            },
          },
          include: {
            buyer: true,
            fabricBoms: true,
            _count: { select: { purchaseOrders: true } },
          },
        });
        return NextResponse.json({ data: style });
      }

      case 'purchaseOrder': {
        const po = await prisma.purchaseOrder.create({
          data: {
            buyerId: data.buyerId,
            styleId: data.styleId,
            poNo: String(data.poNo).trim(),
            jobNo: data.jobNo || null,
            orderDate: new Date(),
            shipmentDate: new Date(data.shipmentDate || '2026-12-20'),
            orderQty: Number(data.orderQty || 10000),
            unitPrice: Number(data.unitPrice || 3.45),
            status: 'Confirmed',
            colorBreakdowns: {
              create: [
                { colorName: 'NAVY', sizeLabel: 'M', quantity: Math.floor(Number(data.orderQty || 10000) / 2) },
                { colorName: 'NAVY', sizeLabel: 'L', quantity: Math.ceil(Number(data.orderQty || 10000) / 2) },
              ],
            },
          },
          include: { buyer: true, style: true, colorBreakdowns: true },
        });
        return NextResponse.json({ data: po });
      }

      case 'employee': {
        const emp = await prisma.employeePayroll.create({
          data: {
            empCode: String(data.empCode).trim(),
            empName: String(data.empName).trim(),
            designation: data.designation || 'Sewing Operator',
            department: data.department || 'Sewing',
            section: data.section || 'Line-01',
            category: data.category || 'Worker',
            grossSalary: Number(data.grossSalary || 16000),
            proximityCard: data.proximityCard || null,
            payMode: data.payMode || 'Bank Transfer (DBBL)',
            phone: data.phone || '+880 1700 000000',
            status: 'Active',
          },
        });
        return NextResponse.json({ data: emp });
      }

      case 'attendance': {
        const emp = await prisma.employeePayroll.findUnique({ where: { empCode: data.empCode } });
        if (!emp) {
          return NextResponse.json({ error: `Employee ${data.empCode} not found` }, { status: 400 });
        }
        const attendDate = new Date(data.attendDate || '2026-11-27T00:00:00Z');
        const record = await prisma.attendanceRecord.upsert({
          where: { empCode_attendDate: { empCode: emp.empCode, attendDate } },
          update: {
            inTime: data.inTime,
            outTime: data.outTime,
            lateMinutes: Number(data.lateMinutes || 0),
            workingHours: Number(data.workingHours || 8),
            overtimeHours: Number(data.overtimeHours || 0),
            status: data.status || 'P',
            shiftName: data.shiftName || 'General 8H',
          },
          create: {
            empId: emp.id,
            empCode: emp.empCode,
            attendDate,
            inTime: data.inTime || '08:00 AM',
            outTime: data.outTime || '05:00 PM',
            lateMinutes: Number(data.lateMinutes || 0),
            workingHours: Number(data.workingHours || 8),
            overtimeHours: Number(data.overtimeHours || 0),
            status: data.status || 'P',
            shiftName: data.shiftName || 'General 8H',
          },
          include: { employee: true },
        });
        return NextResponse.json({ data: record });
      }

      case 'leaveApplication': {
        let emp = await prisma.employeePayroll.findUnique({ where: { empCode: data.empCode } });
        if (!emp) emp = await prisma.employeePayroll.findFirst();
        if (!emp) return NextResponse.json({ error: 'No employees in system' }, { status: 400 });

        const leave = await prisma.leaveApplication.create({
          data: {
            empId: emp.id,
            empCode: emp.empCode,
            leaveType: data.leaveType || 'Casual Leave (CL)',
            startDate: new Date(data.startDate),
            endDate: new Date(data.endDate),
            totalDays: Number(data.totalDays || 1),
            reason: data.reason || 'Personal leave',
            status: 'Pending',
            currentLevel: 2,
            finalApproved: false,
            appliedBy: data.appliedBy || 'Self',
          },
          include: { employee: true },
        });
        return NextResponse.json({ data: leave });
      }

      case 'leaveAction': {
        const updated = await prisma.leaveApplication.update({
          where: { id: data.id },
          data: {
            status: data.action === 'approve' ? 'Approved' : 'Rejected',
            finalApproved: data.action === 'approve',
            currentLevel: 1,
          },
          include: { employee: true },
        });
        return NextResponse.json({ data: updated });
      }

      case 'manpowerBudget': {
        const budget = await prisma.manpowerBudget.upsert({
          where: {
            unit_department_section_designationGroup: {
              unit: data.unit || 'Regards Fashion Ltd.',
              department: data.department,
              section: data.section,
              designationGroup: data.group,
            },
          },
          update: {
            existingManpower: Number(data.existing),
            budgetManpower: Number(data.budget),
            lineNumber: data.line || null,
          },
          create: {
            unit: data.unit || 'Regards Fashion Ltd.',
            empCategory: data.category || 'Worker',
            department: data.department,
            section: data.section,
            lineNumber: data.line || null,
            designationGroup: data.group,
            existingManpower: Number(data.existing),
            budgetManpower: Number(data.budget),
          },
        });
        return NextResponse.json({ data: budget });
      }

      case 'manpowerRequisition': {
        const count = await prisma.manpowerRequisition.count();
        const serial = `RFL-MPREQ-${String(count + 1).padStart(7, '0')}`;
        const reqRecord = await prisma.manpowerRequisition.create({
          data: {
            requisitionNo: serial,
            unit: data.unit || 'Regards Fashion Ltd.',
            department: data.department,
            section: data.section,
            lineNumber: data.line || null,
            existingCount: Number(data.existing),
            budgetCount: Number(data.budget),
            requiredCount: Number(data.newRequired),
            status: 'Pending',
            remarks: data.remarks || null,
          },
        });
        return NextResponse.json({ data: reqRecord });
      }

      case 'approvalGroup': {
        const levelsCount = Number(data.levelsCount || 2);
        const membersData = Array.from({ length: levelsCount }, (_, idx) => {
          const levelNum = levelsCount - idx;
          return {
            levelNumber: levelNum,
            username: levelNum === 1 ? 'SUPERADMIN' : 'PRODUCTION',
            userRole:
              levelNum === 1
                ? 'Level 1 Final Signoff (Super Admin)'
                : `Level ${levelNum} Reviewer`,
          };
        });
        const group = await prisma.approvalGroup.create({
          data: {
            groupName: String(data.groupName).trim(),
            factoryName: 'Regards Fashion Ltd.',
            approvalType: data.approvalType || 'Leave Application',
            levelsCount,
            members: { create: membersData },
          },
          include: { members: { orderBy: { levelNumber: 'desc' } } },
        });
        return NextResponse.json({ data: group });
      }

      case 'finishingTarget': {
        const targetDate = new Date((data.dateTime || '2026-11-27T08:00').split('T')[0] + 'T08:00:00Z');
        const target = await prisma.dailyFinishingTarget.upsert({
          where: {
            factoryName_floorName_lineNo_targetDate: {
              factoryName: data.factory || 'Regards Fashion Ltd.',
              floorName: data.floor || 'Floor-01',
              lineNo: data.lineNo || 'Line-01',
              targetDate,
            },
          },
          update: {
            targetHour: Number(data.targetHour || 8),
            targetEfficiencyPct: Number(data.targetEffi || 85),
            qualityManCount: Number(data.qualityCount || 2),
            ironManCount: Number(data.ironCount || 4),
            suckerManCount: Number(data.suckerCount || 2),
            polyManCount: Number(data.polyCount || 4),
            packingManCount: Number(data.packingCount || 4),
            remarks: data.remarks || null,
          },
          create: {
            factoryName: data.factory || 'Regards Fashion Ltd.',
            floorName: data.floor || 'Floor-01',
            lineNo: data.lineNo || 'Line-01',
            targetDate,
            targetHour: Number(data.targetHour || 8),
            targetEfficiencyPct: Number(data.targetEffi || 85),
            qualityManCount: Number(data.qualityCount || 2),
            ironManCount: Number(data.ironCount || 4),
            suckerManCount: Number(data.suckerCount || 2),
            polyManCount: Number(data.polyCount || 4),
            packingManCount: Number(data.packingCount || 4),
            remarks: data.remarks || null,
          },
          include: { allocations: true, hourlyOutputs: true },
        });
        return NextResponse.json({ data: target });
      }

      default:
        return NextResponse.json({ error: 'Unknown entity' }, { status: 400 });
    }
  } catch (error) {
    console.error('ERP POST API Error:', error);
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
