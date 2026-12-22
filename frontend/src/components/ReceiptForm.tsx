import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { type FormEvent, useState } from 'react'
import { createReceipt } from '../api/receipts'
import { parseCents } from '../utils/money'

const MAX_PHOTO_SIZE = 5 * 1024 * 1024

type FormState =
  | { status: 'idle' }
  | { status: 'submitting' }
  | { status: 'error'; message: string }

interface ReceiptFormProps {
  onCreated: () => void
}

export const ReceiptForm = ({ onCreated }: ReceiptFormProps) => {
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [photo, setPhoto] = useState<File | null>(null)
  const [state, setState] = useState<FormState>({ status: 'idle' })

  const amountInCents = parseCents(amount)
  const isAmountInvalid = amount !== '' && amountInCents === null
  const isPhotoTooLarge = photo !== null && photo.size > MAX_PHOTO_SIZE
  const isSubmitting = state.status === 'submitting'

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!title.trim() || amountInCents === null || !photo || isPhotoTooLarge) return

    const form = event.currentTarget
    setState({ status: 'submitting' })
    try {
      await createReceipt({ title: title.trim(), amountInCents, photo })
      setTitle('')
      setAmount('')
      setPhoto(null)
      // A file input is uncontrolled, so only a form reset clears it.
      form.reset()
      setState({ status: 'idle' })
      onCreated()
    } catch {
      setState({ status: 'error', message: 'Не вдалося зберегти чек. Спробуйте ще раз.' })
    }
  }

  return (
    <Stack component="form" spacing={2} onSubmit={handleSubmit}>
      <Typography component="h2" variant="h6">
        Новий чек
      </Typography>
      <TextField
        id="title"
        label="Назва"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        slotProps={{ htmlInput: { maxLength: 100 } }}
        required
      />
      <TextField
        id="amount"
        label="Сума, грн"
        value={amount}
        onChange={(event) => setAmount(event.target.value)}
        error={isAmountInvalid}
        helperText={isAmountInvalid ? 'Введіть суму, наприклад 125,50' : ' '}
        slotProps={{ htmlInput: { inputMode: 'decimal' } }}
        required
      />
      <TextField
        id="photo"
        label="Фото чека"
        type="file"
        onChange={(event) => {
          const { target } = event
          setPhoto(target instanceof HTMLInputElement ? (target.files?.[0] ?? null) : null)
        }}
        error={isPhotoTooLarge}
        helperText={isPhotoTooLarge ? 'Фото завелике, максимум 5 МБ' : 'JPG, PNG або WebP до 5 МБ'}
        slotProps={{
          htmlInput: { accept: 'image/jpeg,image/png,image/webp' },
          inputLabel: { shrink: true },
        }}
        required
      />
      {state.status === 'error' && <Alert severity="error">{state.message}</Alert>}
      <Button
        type="submit"
        variant="contained"
        disabled={isSubmitting || amountInCents === null || isPhotoTooLarge}
      >
        {isSubmitting ? 'Зберігаємо…' : 'Додати чек'}
      </Button>
    </Stack>
  )
}
