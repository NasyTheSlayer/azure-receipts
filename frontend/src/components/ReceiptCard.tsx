import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardActions from '@mui/material/CardActions'
import CardContent from '@mui/material/CardContent'
import CardMedia from '@mui/material/CardMedia'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { deleteReceipt, getPhotoUrl, type Receipt } from '../api/receipts'
import { formatCents } from '../utils/money'

type DeleteStatus = 'idle' | 'deleting' | 'error'

interface ReceiptCardProps {
  receipt: Receipt
  onDeleted: () => void
}

export const ReceiptCard = ({ receipt, onDeleted }: ReceiptCardProps) => {
  const [deleteStatus, setDeleteStatus] = useState<DeleteStatus>('idle')

  const handleDelete = async () => {
    if (!window.confirm(`Видалити чек «${receipt.title}»?`)) return

    setDeleteStatus('deleting')
    try {
      await deleteReceipt(receipt.id)
      onDeleted()
    } catch {
      setDeleteStatus('error')
    }
  }

  return (
    <Card component="article" variant="outlined">
      <CardMedia
        component="img"
        height={180}
        image={getPhotoUrl(receipt.id)}
        alt={`Фото чека «${receipt.title}»`}
      />
      <CardContent>
        <Typography component="h3" variant="subtitle1" sx={{ overflowWrap: 'anywhere' }}>
          {receipt.title}
        </Typography>
        <Typography variant="h6" component="p">
          {formatCents(receipt.amountInCents)}
        </Typography>
        <Typography variant="body2" color="textSecondary">
          {new Date(receipt.createdAt).toLocaleDateString('uk-UA')}
        </Typography>
      </CardContent>
      {deleteStatus === 'error' && <Alert severity="error">Не вдалося видалити чек</Alert>}
      <CardActions>
        <Button color="error" onClick={handleDelete} disabled={deleteStatus === 'deleting'}>
          Видалити
        </Button>
      </CardActions>
    </Card>
  )
}
