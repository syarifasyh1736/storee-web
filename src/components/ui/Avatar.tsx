import { useState } from 'react'
import { cn, initials, resolveImageUrl } from '../../lib/utils'

/** Avatar pengguna: gambar lewat proxy /image bila perlu, jatuh ke inisial saat kosong/gagal dimuat. */
export function UserAvatar({
  name,
  username,
  url,
  className,
  fallbackClassName,
  imgClassName,
}: {
  name?: string
  username?: string
  url?: string
  className?: string
  fallbackClassName?: string
  imgClassName?: string
}) {
  const [failed, setFailed] = useState(false)
  const src = resolveImageUrl(url)
  const label = initials(name || username || '?')

  if (src && !failed) {
    return (
      <img
        src={src}
        alt=""
        onError={() => setFailed(true)}
        className={cn('border-[1.5px] border-ink object-cover', className, imgClassName)}
      />
    )
  }

  return (
    <span
      className={cn(
        'flex items-center justify-center border-[1.5px] border-ink font-mono font-bold',
        fallbackClassName,
        className,
      )}
      aria-hidden
    >
      {label}
    </span>
  )
}
