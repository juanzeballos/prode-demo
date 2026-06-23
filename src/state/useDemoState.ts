import { useReducer } from 'react'
import { demoReducer, initialState } from './demoReducer'

export function useDemoState() {
  const [state, dispatch] = useReducer(demoReducer, initialState)
  return { state, dispatch }
}
