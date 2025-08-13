// import { NextResponse } from "next/server";
// import { prisma } from "@/lib/db";

// export async function GET(request: Request, { params }: { params: { id: string } }) {
//   try {
//     const id = Number(params.id);
//     const roles = await prisma.roles.findUnique({ where: { id } });
//     if (!roles) {
//       return NextResponse.json({ error: "Role not found" }, { status: 404 });
//     }
//     return NextResponse.json(roles);
//   } catch (error) {
//     return NextResponse.json({ error: "Failed to fetch role" }, { status: 500 });
//   }
// }

// export async function PUT(request: Request, { params }: { params: { id: string } }) {
//   try {
//     const id = Number(params.id);
//     const body = await request.json();
//     const { name } = body;

//     if (!name) {
//       return NextResponse.json({ error: "Role name is required" }, { status: 400 });
//     }

//     const updatedRole = await prisma.roles.update({
//       where: { id },
//       data: { name },
//     });

//     return NextResponse.json(updatedRole);
//   } catch (error) {
//     console.error("Prisma error:", error);
//     return NextResponse.json({ error: "Failed to update role" }, { status: 500 });
//   }
// }

// export async function DELETE(request: Request, { params }: { params: { id: string } }) {
//   try {
//     const id = Number(params.id);
//     await prisma.roles.delete({ where: { id } });
//     return NextResponse.json({ message: "Role deleted" });
//   } catch (error) {
//     return NextResponse.json({ error: "Failed to delete role" }, { status: 500 });
//   }
// }


import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const id = Number(params.id);

    // Ambil role beserta relasi role_has_permissions dan permission-nya
    const role = await prisma.roles.findUnique({
      where: { id },
      include: {
        role_has_permissions: {
          select: {
            permission_id: true,
          },
        },
      },
    });

    if (!role) {
      return NextResponse.json({ error: "Role not found" }, { status: 404 });
    }

    return NextResponse.json(role);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch role" }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const id = Number(params.id);
    const body = await request.json();
    const { name, permissionIds } = body;

    if (!name) {
      return NextResponse.json({ error: "Role name is required" }, { status: 400 });
    }
    if (!Array.isArray(permissionIds)) {
      return NextResponse.json({ error: "permissionIds harus array" }, { status: 400 });
    }

    // Update nama role
    const updatedRole = await prisma.roles.update({
      where: { id },
      data: { name },
    });

    // Sinkronisasi role_has_permissions:
    // Hapus dulu semua yang lama, lalu insert yang baru
    await prisma.role_has_permissions.deleteMany({
      where: { role_id: id },
    });

    if (permissionIds.length > 0) {
      const newRelations = permissionIds.map((permissionId: number) => ({
        role_id: id,
        permission_id: permissionId,
      }));
      await prisma.role_has_permissions.createMany({
        data: newRelations,
      });
    }

    // Return hasil update (beserta permissions terbaru)
    const roleWithPermissions = await prisma.roles.findUnique({
      where: { id },
      include: {
        role_has_permissions: true,
      },
    });

    return NextResponse.json(roleWithPermissions);
  } catch (error) {
    console.error("Prisma error:", error);
    return NextResponse.json({ error: "Failed to update role" }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const id = Number(params.id);
    await prisma.roles.delete({ where: { id } });
    return NextResponse.json({ message: "Role deleted" });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete role" }, { status: 500 });
  }
}
