import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Typography from '@mui/material/Typography'
import type { UseReceiptsResult } from '../hooks/useReceipts'
import { ReceiptCard } from './ReceiptCard'

export const ReceiptList = ({ state, reload }: UseReceiptsResult) => {
  if (state.status === 'loading') {
    return <CircularProgress aria-label="Завантаження чеків" />
  }

  if (state.status === 'error') {
    return (
      <Alert severity="error" action={<Button onClick={reload}>Повторити</Button>}>
        Не вдалося завантажити чеки
      </Alert>
    )
  }

  if (state.receipts.length === 0) {
    return <Typography>Чеків ще немає. Додайте перший.</Typography>
  }

  return (
    <Box
      sx={{
        display: 'grid',
        gap: 2,
        gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
      }}
    >
      {state.receipts.map((receipt) => (
        <ReceiptCard key={receipt.id} receipt={receipt} onDeleted={reload} />
      ))}
    </Box>
  )
}
