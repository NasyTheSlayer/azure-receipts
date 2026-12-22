import { useEffect, useState } from 'react'
import { fetchReceipts, type Receipt } from '../api/receipts'

type ReceiptsState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'success'; receipts: Receipt[] }

export interface UseReceiptsResult {
  state: ReceiptsState
  reload: () => void
}

export const useReceipts = (): UseReceiptsResult => {
  const [state, setState] = useState<ReceiptsState>({ status: 'loading' })
  const [requestId, setRequestId] = useState(0)

  useEffect(() => {
    let isStale = false

    fetchReceipts()
      .then((receipts) => {
        if (!isStale) setState({ status: 'success', receipts })
      })
      .catch(() => {
        if (!isStale) setState({ status: 'error' })
      })

    return () => {
      isStale = true
    }
  }, [requestId])

  const reload = () => setRequestId((current) => current + 1)

  return { state, reload }
}
