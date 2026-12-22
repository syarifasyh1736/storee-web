import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api, errorMessage } from '../../lib/api'
import { useToast } from '../../context/ToastContext'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { Field, Input, Select } from '../ui/Field'
import type { Address, AddressInput } from '../../types'

const empty: AddressInput = {
  recipient_name: '',
  phone: '',
  label: 'home',
  province: '',
  city: '',
  district: '',
  postal_code: '',
  detail: '',
  is_default: false,
}

function toForm(address?: Address | null): AddressInput {
  if (!address) return empty
  return {
    recipient_name: address.recipient_name,
    phone: address.phone,
    label: (address.label as AddressInput['label']) || 'home',
    province: address.province,
    city: address.city,
    district: address.district,
    postal_code: address.postal_code,
    detail: address.detail,
    is_default: address.is_default,
  }
}

/** Modal form alamat; parent merender komponen ini hanya saat terbuka (atau ganti `key`) agar state segar. */
export function AddressFormModal({
  onClose,
  address,
  onSaved,
}: {
  onClose: () => void
  address?: Address | null
  onSaved: (address: Address) => void
}) {
  const queryClient = useQueryClient()
  const { toast } = useToast()
  const [form, setForm] = useState<AddressInput>(() => toForm(address))
  const [error, setError] = useState('')

  const set = <K extends keyof AddressInput>(key: K, value: AddressInput[K]) =>
    setForm((current) => ({ ...current, [key]: value }))

  const mutation = useMutation({
    mutationFn: () => {
      if (address) return api.put<Address>(`/addresses/${address.id}`, form)
      return api.post<Address>('/addresses', form)
    },
    onSuccess: (saved) => {
      void queryClient.invalidateQueries({ queryKey: ['addresses'] })
      toast({ title: address ? 'Alamat diperbarui' : 'Alamat ditambahkan', tone: 'success' })
      onSaved(saved)
    },
    onError: (err) => setError(errorMessage(err)),
  })

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    const required: (keyof AddressInput)[] = ['recipient_name', 'phone', 'province', 'city', 'district', 'postal_code', 'detail']
    const missing = required.find((key) => !String(form[key] ?? '').trim())
    if (missing) {
      setError('Lengkapi semua kolom wajib (bertanda *).')
      return
    }
    mutation.mutate()
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={address ? 'Ubah alamat' : 'Alamat pengiriman baru'}
      description="Alamat ini dipakai untuk menghitung pengiriman pesananmu."
      size="lg"
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nama penerima" required>
            <Input value={form.recipient_name} onChange={(event) => set('recipient_name', event.target.value)} placeholder="mis. Siti Rahma" />
          </Field>
          <Field label="Nomor HP" required>
            <Input value={form.phone} onChange={(event) => set('phone', event.target.value)} placeholder="0812xxxxxxx" inputMode="tel" />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Label">
            <Select value={form.label} onChange={(event) => set('label', event.target.value as AddressInput['label'])}>
              <option value="home">Rumah</option>
              <option value="office">Kantor</option>
              <option value="other">Lainnya</option>
            </Select>
          </Field>
          <Field label="Provinsi" required className="sm:col-span-2">
            <Input value={form.province} onChange={(event) => set('province', event.target.value)} placeholder="mis. DKI Jakarta" />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Kota/Kabupaten" required>
            <Input value={form.city} onChange={(event) => set('city', event.target.value)} placeholder="Jakarta Selatan" />
          </Field>
          <Field label="Kecamatan" required>
            <Input value={form.district} onChange={(event) => set('district', event.target.value)} placeholder="Kebayoran Baru" />
          </Field>
          <Field label="Kode pos" required>
            <Input value={form.postal_code} onChange={(event) => set('postal_code', event.target.value)} placeholder="12180" inputMode="numeric" />
          </Field>
        </div>

        <Field label="Alamat lengkap" required>
          <Input value={form.detail} onChange={(event) => set('detail', event.target.value)} placeholder="Nama jalan, nomor rumah, RT/RW, patokan" />
        </Field>

        <label className="flex items-center gap-2.5 rounded-xl border-[1.5px] border-ink/15 bg-paper px-3.5 py-3 text-sm">
          <input
            type="checkbox"
            checked={form.is_default}
            onChange={(event) => set('is_default', event.target.checked)}
            className="size-4 accent-[#2c45f5]"
          />
          Jadikan alamat utama
        </label>

        {error ? (
          <p role="alert" className="rounded-xl border-[1.5px] border-ink bg-tangerine-soft px-3.5 py-2.5 text-sm font-medium">
            {error}
          </p>
        ) : null}

        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <Button variant="ghost" onClick={onClose} type="button">
            Batal
          </Button>
          <Button type="submit" loading={mutation.isPending}>
            {address ? 'Simpan perubahan' : 'Simpan alamat'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
