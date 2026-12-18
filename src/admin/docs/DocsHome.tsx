/** Ders planları / LGS denemeleri listesi */
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, Trash2 } from 'lucide-react'
import { sb } from '../supabase'
import { Badge, Button, Card, Empty, PageHead, timeAgo, useConfirm, useToast } from '../ui'
import { defaultExamSettings, kindInfo, type DocKind } from './model'

interface Row {
  id: string
  title: string
  updated_at: string
  published: boolean
}

export function DocsHome({ kind }: { kind: DocKind }) {
  const info = kindInfo[kind]
  const toast = useToast()
  const confirm = useConfirm()
  const navigate = useNavigate()
  const [rows, setRows] = useState<Row[] | null>(null)
  const [busy, setBusy] = useState(false)

  const load = () =>
    sb
      .from('ai_docs')
      .select('id,title,updated_at,published')
      .eq('kind', kind)
      .order('updated_at', { ascending: false })
      .limit(300)
      .then(({ data, error }) => (error ? toast(/relation|does not exist/i.test(error.message) ? 'ai_docs tablosu yok: supabase/migrations/20261219120000_v3.sql çalıştırılmalı.' : error.message, 'error') : setRows((data ?? []) as Row[])))
  useEffect(() => {
    setRows(null)
    load()
  }, [kind]) // eslint-disable-line react-hooks/exhaustive-deps

  const create = async () => {
    setBusy(true)
    const { data, error } = await sb
      .from('ai_docs')
      .insert({ kind, title: 'Yeni belge', settings: kind === 'exam' ? defaultExamSettings() : { grade: 6 } })
      .select('id')
      .single()
    setBusy(false)
    if (error || !data) return toast(error?.message ?? 'Oluşturulamadı', 'error')
    navigate(`/yonetim/${info.path}/${data.id}`)
  }

  const remove = async (r: Row) => {
    if (!(await confirm({ title: `"${r.title}" silinsin mi?`, desc: kind === 'exam' ? 'Öğrenci sonuçları da silinir.' : undefined, danger: true, confirm: 'Sil' }))) return
    const { error } = await sb.from('ai_docs').delete().eq('id', r.id)
    if (error) return toast(error.message, 'error')
    load()
  }

  return (
    <div className="space-y-6">
      <PageHead
        title={`${info.emoji} ${info.plural}`}
        desc={info.desc}
        actions={
          <Button variant="primary" icon={<Plus size={16} />} loading={busy} onClick={create}>
            Yeni {info.label.toLocaleLowerCase('tr')}
          </Button>
        }
      />
      <Card pad={false}>
        {!rows ? (
          <div className="m-4 h-24 animate-pulse rounded-xl bg-paper" />
        ) : !rows.length ? (
          <Empty title={`Henüz ${info.label.toLocaleLowerCase('tr')} yok`} desc="Yeni oluşturup isteğinizi yazın." />
        ) : (
          <ul className="divide-y divide-line">
            {rows.map((r) => (
              <li key={r.id} className="flex items-center gap-3 px-4 py-3">
                <Link to={`/yonetim/${info.path}/${r.id}`} className="min-w-0 flex-1">
                  <span className="block truncate font-black text-ink">{r.title}</span>
                  <span className="text-xs font-bold text-ink-soft">{timeAgo(r.updated_at)}</span>
                </Link>
                {kind === 'exam' && r.published && <Badge tone="green">Yayında</Badge>}
                <button type="button" aria-label="Sil" onClick={() => remove(r)} className="rounded-lg p-1.5 text-ink-soft hover:bg-paper hover:text-bad">
                  <Trash2 size={16} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
