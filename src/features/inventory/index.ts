export { default as InventoryTable } from './components/InventoryTable'
export { default as MovementTable } from './components/MovementTable'
export { default as StockMovementDialog } from './components/StockMovementDialog'
export { default as VariantPicker } from './components/VariantPicker'
export { default as WarehouseFormDialog } from './components/WarehouseFormDialog'
export { default as WarehouseTable } from './components/WarehouseTable'
export {
  useInventories,
  useMovements,
  useReverseMovement,
  useSetWarehouseActive,
  useWarehouseOptions,
  useWarehouses,
} from './hooks'
export { canManageStock, canManageWarehouses, MOVEMENT_TYPE_LABELS } from './labels'
export type { StockAction } from './schemas'
export type { InventoryItem, StockMovement, Warehouse } from './types'
