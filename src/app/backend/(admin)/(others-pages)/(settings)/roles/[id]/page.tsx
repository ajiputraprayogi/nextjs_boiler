// "use client";

// import React, { useEffect, useState } from "react";
// import { useRouter, useParams } from "next/navigation";
// import PageBreadcrumb from "@/components/common/PageBreadCrumb";
// import ComponentCard from "@/components/common/ComponentCard";
// import Label from '@/components/form/Label';
// import Input from '@/components/form/input/InputField';
// import Button from "@/components/ui/button/Button";
// import SkeletonDefault from "@/components/skeleton/Default";


// export default function EditRole() {
//   useEffect(() => {
//       document.title = "Edit Role | Admin Panel";
//   }, []);

//   const router = useRouter();
//   const params = useParams();
//   const [name, setName] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [initialLoading, setInitialLoading] = useState(true);

//   useEffect(() => {
//     const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

//     const Loading = async () => {
//       // await delay(2000); // Simulasi loading awal 5 detik
//       setInitialLoading(false);
//     };

//     Loading();
    
//     fetch(`/api/backend/roles/${params.id}`)
//       .then((res) => res.json())
//       .then((data) => {
//         setName(data.name);
//       })
//       .catch(() => alert("Gagal memuat role"));
//   }, [params.id]);

//   if (initialLoading) {
//     return <>
//       <PageBreadcrumb pageTitle="Data Roles" />
//       <ComponentCard title="Form Edit Role">
//         <SkeletonDefault />
//       </ComponentCard>
//     </>
//   }

//   async function handleSubmit(e: React.FormEvent) {
//     e.preventDefault();
//     setLoading(true);

//     const res = await fetch(`/api/backend/roles/${params.id}`, {
//       method: "PUT",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({ name }),
//     });

//     setLoading(false);

//     if (res.ok) {
//       router.push("/backend/roles");
//     } else {
//       alert("Gagal update role");
//     }
//   }


// //   if (!role) return <div>Loading...</div>;

//   return (
//     <div>
//       <PageBreadcrumb pageTitle="Data Users" />
//       <ComponentCard title="Form Edit User">
//         <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4">
//             <div>
//                 <Label>Nama Role</Label>
//                 <Input 
//                     type="text" 
//                     id="name" 
//                     name="name" 
//                     value={name}
//                     required
//                     onChange={(e) => setName(e.target.value)}
//                     placeholder="Input Nama Role"/>
//                 </div>
//                 <div></div>
//                 <div className="flex justify-end">
//                 <Button
//                     size="sm"
//                     className="mr-2"
//                     variant="danger"
//                     type="button"
//                     onClick={(e) => {
//                     e.preventDefault();
//                     router.back();
//                     }}
//                 >
//                     Kembali
//                 </Button>

//                 <Button size="sm" variant="green" type="submit" disabled={loading}>
//                     {loading ? "Menyimpan..." : "Simpan"}
//                 </Button>
//             </div>
//         </form>
//       </ComponentCard>
//     </div>
//   );
// }


"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import Label from '@/components/form/Label';
import Input from '@/components/form/input/InputField';
import Button from "@/components/ui/button/Button";

type Permission = {
  id: number;
  name: string;
};

export default function EditRole() {
  const router = useRouter();
  const params = useParams();

  const [name, setName] = useState("");
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [selectedPermissionIds, setSelectedPermissionIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        if (!params.id) throw new Error("Role ID tidak ditemukan");

        // Fetch role detail termasuk permissions yang sudah dipilih
        const roleRes = await fetch(`/api/backend/roles/${params.id}`);
        if (!roleRes.ok) throw new Error("Gagal memuat role");
        const roleData = await roleRes.json();

        setName(roleData.name);
        setSelectedPermissionIds(roleData.role_has_permissions.map((rp: any) => rp.permission_id));

        // Fetch semua permissions
        const permRes = await fetch("/api/backend/permissions");
        if (!permRes.ok) throw new Error("Gagal memuat permissions");
        const permData = await permRes.json();
        setPermissions(permData);
      } catch (error: any) {
        alert(error.message || "Terjadi kesalahan");
      } finally {
        setInitialLoading(false);
      }
    }

    fetchData();
  }, [params.id]);

  // Toggle checkbox permission
  function togglePermission(id: number) {
    setSelectedPermissionIds(prev => 
      prev.includes(id) ? prev.filter(pid => pid !== id) : [...prev, id]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch(`/api/backend/roles/${params.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          permissionIds: selectedPermissionIds,
        }),
      });

      if (!res.ok) throw new Error("Gagal update role");

      router.push("/backend/roles");
    } catch (error: any) {
      alert(error.message || "Gagal update role");
    } finally {
      setLoading(false);
    }
  }

  if (initialLoading) {
    return <>
      <PageBreadcrumb pageTitle="Data Roles" />
      <ComponentCard title="Form Edit Role">
        <p>Loading...</p>
      </ComponentCard>
    </>
  }

  return (
    <div>
      <PageBreadcrumb pageTitle="Edit Role" />
      <ComponentCard title="Form Edit Role">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4">
          <div>
            <Label>Nama Role</Label>
            <Input 
              type="text" 
              id="name" 
              name="name" 
              value={name}
              required
              onChange={(e) => setName(e.target.value)}
              placeholder="Input Nama Role"
              disabled={loading}
            />
          </div>

          <div>
            <Label>Permissions</Label>
            <div className="grid grid-cols-2 gap-2 max-h-48 overflow-auto border rounded p-2">
              {permissions.map((perm) => (
                <label key={perm.id} className="flex items-center space-x-2">
                  <input 
                    type="checkbox" 
                    checked={selectedPermissionIds.includes(perm.id)} 
                    onChange={() => togglePermission(perm.id)}
                    disabled={loading}
                  />
                  <span>{perm.name}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <Button
              size="sm"
              className="mr-2"
              variant="danger"
              type="button"
              onClick={(e) => {
                e.preventDefault();
                router.back();
              }}
              disabled={loading}
            >
              Kembali
            </Button>

            <Button size="sm" variant="green" type="submit" disabled={loading}>
              {loading ? "Menyimpan..." : "Simpan"}
            </Button>
          </div>
        </form>
      </ComponentCard>
    </div>
  );
}
