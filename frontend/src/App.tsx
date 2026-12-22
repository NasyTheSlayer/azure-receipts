import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import { ReceiptForm } from './components/ReceiptForm'
import { ReceiptList } from './components/ReceiptList'
import { useReceipts } from './hooks/useReceipts'

export const App = () => {
  const { state, reload } = useReceipts()

  return (
    <Container component="main" sx={{ py: 4 }}>
      <Typography component="h1" variant="h4" sx={{ mb: 3 }}>
        Чеки витрат
      </Typography>
      <Box
        sx={{
          display: 'grid',
          gap: 4,
          gridTemplateColumns: { xs: '1fr', md: '320px 1fr' },
          alignItems: 'start',
        }}
      >
        <ReceiptForm onCreated={reload} />
        <ReceiptList state={state} reload={reload} />
      </Box>
    </Container>
  )
}
