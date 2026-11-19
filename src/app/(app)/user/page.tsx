import Link from "next/link";
import { requireOwner } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { Card, Table, btn, td, th } from "@/components/ui";
import StatusToggle from "@/components/StatusToggle";
import Avatar from "@/components/Avatar";
import UserForm from "./UserForm";
import { setAktifUser } from "./actions";

type P = { id: string; nama: string; username: string; role: "owner" | "gudang"; aktif: boolean; foto_url: string | null };

export default async function UserPage({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const me = await requireOwner();
  const sp = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("id,nama,username,role,aktif,foto_url").order("created_at");
  const list = (data ?? []) as P[];
  const diedit = list.find((u) => u.id === sp.edit);

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <div className="min-w-0">
        {!process.env.SUPABASE_SERVICE_ROLE_KEY && (
          <p className="mb-4 rounded-lg bg-bad-bg px-3 py-2 text-sm text-bad">
            SUPABASE_SERVICE_ROLE_KEY belum diisi di <b>.env.local</b>, jadi menambah dan mengubah user belum bisa. Isi lalu mulai ulang server.
          </p>
        )}
        <Card title="Daftar User">
          <Table>
            <thead>
              <tr><th className={th}>Foto</th><th className={th}>Nama</th><th className={th}>Username</th><th className={th}>Role</th><th className={th}>Status</th><th className={th}>Aksi</th></tr>
            </thead>
            <tbody>
              {list.map((u) => (
                <tr key={u.id}>
                  <td className={td}><Avatar nama={u.nama} foto={u.foto_url} size={32} /></td>
                  <td className={`${td} font-medium`}>{u.nama}</td>
                  <td className={td}>{u.username}</td>
                  <td className={`${td} capitalize`}>{u.role}</td>
                  <td className={td}>
                    <StatusToggle aktif={u.aktif} kind="user" name={u.nama} canEdit={u.id !== me.id}
                      note="User nonaktif tidak dapat login." onToggle={setAktifUser.bind(null, u.id)} />
                  </td>
                  <td className={td}><Link href={`/user?edit=${u.id}`} className={`${btn} !px-3 !py-1 text-xs`}>Edit</Link></td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
      </div>
      <Card title={diedit ? `Edit User: ${diedit.nama}` : "Tambah User"}>
        <UserForm key={diedit?.id ?? "baru"} user={diedit} />
      </Card>
    </div>
  );
}
