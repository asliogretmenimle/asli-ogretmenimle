import { useEffect, useState } from 'react'
import { CloudUpload, Eye, EyeOff, KeyRound, Plus, Trash2, UserPlus, Zap } from 'lucide-react'
import { loadSetting, saveSetting, studioCall, triggerDeploy, type StudioSettings } from '../api'
import { sb } from '../supabase'
import { monthUsage, type UsageSummary } from '../studio/usage'
import { Badge, Button, Callout, Card, Field, PageHead, Segmented, Select, TextArea, TextInput, Toggle, useConfirm, useToast } from '../ui'

interface AdminRow {
  user_id: string
  email: string
  role: 'owner' | 'editor'
  created_at: string
}

// gpt-5 OpenAI'de kullanımdan kaldırıldı (model_not_found)
const MODELS = ['gpt-5.1', 'gpt-5.2', 'gpt-5.4', 'gpt-5.4-mini', 'gpt-5.5', 'gpt-4.1']

export function SettingsPage({ email }: { email: string }) {
  return (
    <div className="space-y-6">
      <PageHead title="Ayarlar" desc="Stüdyo asistanı, yöneticiler ve yayın ayarları." />
      <OpenAiKeyCard />
      <StudioCard />
      <UsageCard />
      <PublishCard />
      <PasswordCard />
      <AdminsCard email={email} />
    </div>
  )
}

function UsageCard() {
  const [u, setU] = useState<UsageSummary | null>(null)
  const [err, setErr] = useState<string | null>(null)
  useEffect(() => {
    monthUsage().then(setU, (e) => setErr((e as Error).message))
  }, [])
  const n = (x: number) => x.toLocaleString('tr-TR')
  const usd = (x: number) => `${x.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} $`
  const MODE: Record<string, string> = { studio: 'Stüdyo', plan: 'Ders planı', exam: 'LGS denemesi' }
  return (
    <Card title="Bu ayki AI kullanımı" desc="OpenAI fiyatlarına göre tahmini; kesin tutar OpenAI faturasındadır.">
      {err ? (
        <Callout tone="amber">Kullanım okunamadı: {err}</Callout>
      ) : !u ? (
        <div className="h-20 animate-pulse rounded-xl bg-paper" />
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ['Tahmini harcama', usd(u.cost)],
              ['Üretim', n(u.runs)],
              ['Girdi tokenı', `${n(u.input)} (${u.input ? Math.round((u.cached / u.input) * 100) : 0}% önbellekten)`],
              ['Çıktı tokenı', `${n(u.output)} (${n(u.reasoning)} düşünme)`],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-paper p-3">
                <p className="text-xs font-bold text-ink-soft">{k}</p>
                <p className="mt-0.5 text-sm font-black text-ink">{v}</p>
              </div>
            ))}
          </div>
          {Object.keys(u.byMode).length > 0 && (
            <p className="text-xs font-bold text-ink-soft">
              {Object.entries(u.byMode)
                .map(([m, x]) => `${MODE[m] ?? m}: ${n(x.runs)} üretim, ${usd(x.cost)}`)
                .join(' · ')}
            </p>
          )}
        </div>
      )}
    </Card>
  )
}

function StudioCard() {
  const toast = useToast()
  const [s, setS] = useState<StudioSettings | null>(null)
  const [status, setStatus] = useState<{ ok: boolean; model?: string; hasKey?: boolean; hasDeployHook?: boolean; error?: string } | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    loadSetting<StudioSettings>('studio').then((v) => setS(v ?? {}), () => setS({}))
    studioCall<{ ok: boolean; model: string; hasKey: boolean; hasDeployHook: boolean }>({ action: 'status' }).then(setStatus, (e) => setStatus({ ok: false, error: (e as Error).message }))
  }, [])

  const save = async () => {
    setBusy(true)
    try {
      const cur = (await loadSetting<StudioSettings>('studio')) ?? {}
      await saveSetting('studio', { ...cur, model: s?.model, effort: s?.effort, instructions: s?.instructions, monthlyBudgetUsd: s?.monthlyBudgetUsd })
      toast('Stüdyo ayarları kaydedildi')
    } catch (e) {
      toast((e as Error).message, 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card title="Stüdyo asistanı" desc="OpenAI modeli ve kalıcı yönergeler" action={<Button variant="primary" size="sm" loading={busy} onClick={save} disabled={!s}>Kaydet</Button>}>
      {!s ? (
        <div className="h-40 animate-pulse rounded-xl bg-paper" />
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
            <span className="text-ink-soft">Bağlantı:</span>
            {!status ? <Badge>kontrol ediliyor…</Badge> : status.ok ? <Badge tone="green">Stüdyo sunucusu çalışıyor</Badge> : <Badge tone="red">Stüdyo sunucusuna ulaşılamıyor</Badge>}
            {status?.ok && (status.hasKey ? <Badge tone="green">OpenAI anahtarı tanımlı</Badge> : <Badge tone="red">OpenAI anahtarı yok</Badge>)}
          </div>
          {status && !status.ok && <Callout tone="amber" title="Kurulum gerekli">{status.error} — Ayrıntılı adımlar: docs/yonetim-paneli.md</Callout>}
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Model" help={`Boş bırakılırsa sunucudaki varsayılan kullanılır${status?.model ? ` (şu an: ${status.model})` : ''}.`}>
              <TextInput value={s.model ?? ''} onChange={(model) => setS({ ...s, model })} placeholder="gpt-5.1" list="studio-models" />
              <datalist id="studio-models">
                {MODELS.map((m) => (
                  <option key={m} value={m} />
                ))}
              </datalist>
            </Field>
            <Field label="Düşünme düzeyi" help="Yüksek düzey daha özenli ama daha yavaş üretir. Otomatik: ilk üretimde Dengeli, düzeltmelerde Hızlı.">
              <Segmented
                value={s.effort ?? 'auto'}
                onChange={(effort) => setS({ ...s, effort })}
                options={[
                  { value: 'auto', label: 'Otomatik' },
                  { value: 'low', label: 'Hızlı' },
                  { value: 'medium', label: 'Dengeli' },
                  { value: 'high', label: 'Özenli' },
                ]}
              />
            </Field>
          </div>
          <Field label="Aylık AI bütçesi ($)" help="Bu ayın tahmini harcaması bu tutara ulaşınca yeni üretim başlatılmaz. 0 ya da boş: sınırsız.">
            <TextInput
              value={s.monthlyBudgetUsd ? String(s.monthlyBudgetUsd) : ''}
              onChange={(v) => setS({ ...s, monthlyBudgetUsd: Math.max(0, Number(v.replace(',', '.')) || 0) || undefined })}
              inputMode="decimal"
              placeholder="ör. 20"
              className="max-w-40"
            />
          </Field>
          <Field label="Kalıcı yönergeler" help="Her üretimde asistana söylenir. Örn. “Her etkinlikte Aslı Öğretmen maskotu olsun”, “Renk paletinde pastel tonlar kullan”.">
            <TextArea value={s.instructions ?? ''} onChange={(instructions) => setS({ ...s, instructions })} minRows={4} placeholder="Örn. Oyunlarda süre baskısı kullanma; yanlış cevapta her zaman ipucu ver." />
          </Field>
        </div>
      )}
    </Card>
  )
}

function PublishCard() {
  const toast = useToast()
  const [s, setS] = useState<StudioSettings | null>(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    loadSetting<StudioSettings>('studio').then((v) => setS(v ?? {}), () => setS({}))
  }, [])

  const deploy = async () => {
    setBusy(true)
    try {
      await triggerDeploy()
      toast('Site yeniden derleniyor. 1–3 dakika içinde arama motoru sayfaları güncellenir.', 'info')
    } catch (e) {
      toast((e as Error).message, 'error')
    } finally {
      setBusy(false)
    }
  }
  const setAuto = async (autoDeploy: boolean) => {
    const next = { ...(s ?? {}), autoDeploy }
    setS(next)
    try {
      // Stüdyo ayarlarıyla aynı kayıtta: önce güncelini oku ki diğer alanlar ezilmesin
      const cur = (await loadSetting<StudioSettings>('studio')) ?? {}
      await saveSetting('studio', { ...cur, autoDeploy })
      toast(autoDeploy ? 'Yayından sonra site otomatik derlenecek' : 'Otomatik derleme kapatıldı')
    } catch (e) {
      toast((e as Error).message, 'error')
    }
  }

  return (
    <Card title="Yayın" desc="Değişiklikler sitede anında görünür. Arama motorları için hazırlanan sayfaların da güncellenmesi için site yeniden derlenir.">
      <div className="space-y-5">
        <Toggle checked={!!s?.autoDeploy} onChange={setAuto} label="Stüdyo’dan yayınladıktan sonra siteyi otomatik derle" help="Vercel deploy hook gerekir (VERCEL_DEPLOY_HOOK)." />
        <div className="flex flex-wrap items-center gap-3">
          <Button icon={<CloudUpload size={16} />} loading={busy} onClick={deploy}>
            Siteyi şimdi yeniden derle
          </Button>
          <span className="text-xs font-semibold text-ink-soft">Çok sayıda değişiklikten sonra bir kez çalıştırmanız yeterli.</span>
        </div>
      </div>
    </Card>
  )
}

function AdminsCard({ email }: { email: string }) {
  const toast = useToast()
  const confirm = useConfirm()
  const [rows, setRows] = useState<AdminRow[] | null>(null)
  const [isOwner, setIsOwner] = useState(false)
  const [newEmail, setNewEmail] = useState('')
  const [newPw, setNewPw] = useState('')
  const [role, setRole] = useState<'editor' | 'owner'>('editor')
  const [busy, setBusy] = useState(false)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    sb.from('cms_admins').select('*').order('created_at').then(({ data }) => setRows((data ?? []) as AdminRow[]))
    sb.rpc('is_cms_owner').then(({ data }) => setIsOwner(!!data))
  }, [tick])

  const add = async () => {
    setBusy(true)
    try {
      const r = await studioCall<{ ok: boolean; existed?: boolean }>({ action: 'create_admin', email: newEmail, password: newPw, role })
      toast(r.existed ? `${newEmail} zaten kayıtlıydı; yönetici yapıldı (şifresi değiştirilmedi)` : `${newEmail} için hesap oluşturuldu. Bu e-posta ve şifreyle /yonetim adresinden giriş yapabilir.`)
      setNewEmail('')
      setNewPw('')
      setTick((x) => x + 1)
    } catch (e) {
      toast((e as Error).message, 'error')
    } finally {
      setBusy(false)
    }
  }
  const remove = async (r: AdminRow) => {
    if (!(await confirm({ title: 'Yöneticilik kaldırılsın mı?', desc: `${r.email} artık panele giremez.`, confirm: 'Kaldır', danger: true }))) return
    const { error } = await sb.rpc('remove_cms_admin', { p_user: r.user_id })
    if (error) return toast(error.message, 'error')
    setTick((x) => x + 1)
  }

  return (
    <Card title="Yöneticiler" desc="Panele girip içerik düzenleyebilen kişiler">
      {!rows ? (
        <div className="h-24 animate-pulse rounded-xl bg-paper" />
      ) : (
        <ul className="divide-y divide-line rounded-2xl ring-1 ring-line">
          {rows.map((r) => (
            <li key={r.user_id} className="flex items-center gap-3 px-4 py-2.5">
              <span className="grid size-8 place-items-center rounded-full bg-brand-soft text-sm font-black text-brand-ink uppercase">{r.email.slice(0, 1)}</span>
              <span className="min-w-0 flex-1 truncate text-sm font-bold">
                {r.email} {r.email === email && <span className="text-ink-soft">(siz)</span>}
              </span>
              <Badge tone={r.role === 'owner' ? 'pink' : 'gray'}>{r.role === 'owner' ? 'Sahip' : 'Editör'}</Badge>
              {isOwner && r.email !== email && (
                <Button size="sm" variant="ghost" icon={<Trash2 size={14} />} onClick={() => remove(r)}>
                  Kaldır
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
      {isOwner ? (
        <div className="mt-5 rounded-2xl bg-paper p-4 ring-1 ring-line">
          <p className="mb-3 flex items-center gap-2 text-sm font-black">
            <UserPlus size={16} />
            Yönetici ekle
          </p>
          <div className="flex flex-wrap gap-2">
            <TextInput value={newEmail} onChange={setNewEmail} placeholder="ogretmen@eposta.com" type="email" autoComplete="off" className="min-w-56 flex-1" />
            <TextInput value={newPw} onChange={setNewPw} placeholder="Şifre (en az 8 karakter)" type="text" autoComplete="new-password" className="min-w-48 flex-1" />
            <Select
              value={role}
              onChange={setRole}
              options={[
                { value: 'editor', label: 'Editör' },
                { value: 'owner', label: 'Sahip' },
              ]}
              className="w-36"
            />
            <Button variant="primary" icon={<Plus size={16} />} loading={busy} disabled={!/\S+@\S+\.\S+/.test(newEmail) || newPw.length < 6} onClick={add}>
              Hesap oluştur
            </Button>
          </div>
          <p className="mt-2 text-xs font-semibold text-ink-soft">Kişi bu e-posta ve şifreyle /yonetim adresinden giriş yapar; şifresini sonra Ayarlar’dan değiştirebilir. Editörler içerik düzenler; sahipler ayrıca yönetici ekleyip çıkarabilir.</p>
        </div>
      ) : (
        <p className="mt-3 text-xs font-semibold text-ink-soft">Yönetici eklemek için “Sahip” yetkisi gerekir.</p>
      )}
    </Card>
  )
}

function PasswordCard() {
  const toast = useToast()
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [busy, setBusy] = useState(false)
  const save = async () => {
    if (pw.length < 8) return toast('Şifre en az 8 karakter olmalı', 'error')
    if (pw !== pw2) return toast('Şifreler aynı değil', 'error')
    setBusy(true)
    const { error } = await sb.auth.updateUser({ password: pw })
    setBusy(false)
    if (error) return toast(error.message, 'error')
    setPw('')
    setPw2('')
    toast('Şifreniz değiştirildi')
  }
  return (
    <Card title="Şifremi değiştir">
      <div className="flex flex-wrap gap-2">
        <TextInput type="password" autoComplete="new-password" value={pw} onChange={setPw} placeholder="Yeni şifre" className="min-w-48 flex-1" />
        <TextInput type="password" autoComplete="new-password" value={pw2} onChange={setPw2} placeholder="Yeni şifre (tekrar)" className="min-w-48 flex-1" />
        <Button variant="primary" loading={busy} disabled={!pw || !pw2} onClick={save}>
          Kaydet
        </Button>
      </div>
    </Card>
  )
}

interface KeyStatus {
  ok: boolean
  hasKey?: boolean
  keySource?: 'panel' | 'env' | null
  keyHint?: string | null
  error?: string
}

/** OpenAI API anahtarı: panelden değiştirilebilir, tarayıcıya hiç geri gönderilmez */
function OpenAiKeyCard() {
  const toast = useToast()
  const confirm = useConfirm()
  const [status, setStatus] = useState<KeyStatus | null>(null)
  const [isOwner, setIsOwner] = useState(false)
  const [key, setKey] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState<'save' | 'test' | 'remove' | null>(null)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    setStatus(null)
    studioCall<KeyStatus>({ action: 'status' }).then(setStatus, (e) => setStatus({ ok: false, error: (e as Error).message }))
    sb.rpc('is_cms_owner').then(({ data }) => setIsOwner(!!data))
  }, [tick])

  const save = async () => {
    setBusy('save')
    try {
      const r = await studioCall<{ ok: boolean; hint: string }>({ action: 'set_openai_key', key })
      toast(`Anahtar doğrulandı ve kaydedildi (${r.hint})`)
      setKey('')
      setTick((x) => x + 1)
    } catch (e) {
      toast((e as Error).message, 'error')
    } finally {
      setBusy(null)
    }
  }
  const test = async () => {
    setBusy('test')
    try {
      const r = await studioCall<{ ok: boolean; error?: string }>({ action: 'test_openai' })
      if (r.ok) toast('OpenAI bağlantısı çalışıyor')
      else toast(`OpenAI bağlantısı başarısız: ${r.error}`, 'error')
    } catch (e) {
      toast((e as Error).message, 'error')
    } finally {
      setBusy(null)
    }
  }
  const remove = async () => {
    if (!(await confirm({ title: 'Panelden kaydedilen anahtar silinsin mi?', desc: 'Sunucuda OPENAI_API_KEY secret’ı varsa o kullanılır; yoksa Stüdyo çalışmaz.', confirm: 'Sil', danger: true }))) return
    setBusy('remove')
    try {
      await studioCall({ action: 'set_openai_key', key: '' })
      toast('Panel anahtarı silindi')
      setTick((x) => x + 1)
    } catch (e) {
      toast((e as Error).message, 'error')
    } finally {
      setBusy(null)
    }
  }

  return (
    <Card title={<span className="flex items-center gap-2"><KeyRound size={16} />OpenAI anahtarı</span>} desc="Stüdyo’nun yapay zekâ üretimi için kullanılır. Anahtar güvenli sunucuda saklanır; kaydedildikten sonra panelde bile tamamı gösterilmez.">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
          <span className="text-ink-soft">Durum:</span>
          {!status ? (
            <Badge>kontrol ediliyor…</Badge>
          ) : !status.ok ? (
            <Badge tone="red">Stüdyo sunucusuna ulaşılamıyor</Badge>
          ) : status.hasKey ? (
            <>
              <Badge tone="green">Tanımlı{status.keyHint ? ` · ${status.keyHint}` : ''}</Badge>
              <Badge>{status.keySource === 'panel' ? 'Panelden girildi' : 'Sunucu secret’ı (OPENAI_API_KEY)'}</Badge>
            </>
          ) : (
            <Badge tone="red">Anahtar yok</Badge>
          )}
          {status?.hasKey && (
            <Button size="sm" variant="ghost" icon={<Zap size={14} />} loading={busy === 'test'} onClick={test}>
              Bağlantıyı test et
            </Button>
          )}
        </div>
        {status && !status.ok && <Callout tone="amber">{status.error}</Callout>}
        {isOwner ? (
          <div>
            <Field label={status?.hasKey ? 'Yeni anahtar' : 'Anahtar'} help="platform.openai.com → API keys bölümünden oluşturun. Kaydetmeden önce OpenAI’ye bağlanıp doğrulanır.">
              <div className="flex flex-wrap gap-2">
                <div className="relative min-w-60 flex-1">
                  <TextInput type={show ? 'text' : 'password'} value={key} onChange={setKey} placeholder="sk-…" autoComplete="off" spellCheck={false} className="pr-10 font-mono" />
                  <button type="button" onClick={() => setShow((x) => !x)} className="absolute top-1/2 right-2 grid size-7 -translate-y-1/2 place-items-center rounded-lg text-ink-soft hover:bg-paper" aria-label={show ? 'Gizle' : 'Göster'}>
                    {show ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                <Button variant="primary" loading={busy === 'save'} disabled={key.trim().length < 20} onClick={save}>
                  Doğrula ve kaydet
                </Button>
              </div>
            </Field>
            {status?.keySource === 'panel' && (
              <Button size="sm" variant="ghost" className="mt-2" icon={<Trash2 size={14} />} loading={busy === 'remove'} onClick={remove}>
                Panel anahtarını kaldır
              </Button>
            )}
          </div>
        ) : (
          <p className="text-xs font-semibold text-ink-soft">Anahtarı yalnızca panel sahibi değiştirebilir.</p>
        )}
      </div>
    </Card>
  )
}
